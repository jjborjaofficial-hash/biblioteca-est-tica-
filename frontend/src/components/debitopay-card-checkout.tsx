"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type CardSession = {
  sessionId: string;
  orderId: string;
  sessionJsUrl: string;
  merchantId: string;
  amount: number;
  currency: string;
  payUrl: string;
  expiresInMinutes: number;
};
type GatewayResult = {
  success?: boolean;
  error?: string;
  transaction_id?: string;
  requires_3ds?: boolean;
  redirect_html?: string;
  acs_url?: string;
};
declare global {
  interface Window {
    PaymentSession?: {
      configure: (config: Record<string, unknown>) => void;
      updateSessionFromForm: (type: string) => void;
    };
  }
}

export function DebitopayCardCheckout({ customerName }: { customerName: string }) {
  const [email, setEmail] = useState("");
  const [cardholder, setCardholder] = useState(customerName);
  const [session, setSession] = useState<CardSession | null>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [challenge, setChallenge] = useState<{ html?: string; url?: string } | null>(null);
  const [paid, setPaid] = useState(false);
  const scriptRef = useRef<HTMLScriptElement | null>(null);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function prepare(event: FormEvent) {
    event.preventDefault();
    if (!emailValid || !cardholder.trim()) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "DEBITOPAY", customerEmail: email.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível preparar o pagamento.");
      if (!data.cardSession) {
        if (data.checkoutUrl) {
          window.location.assign(data.checkoutUrl);
          return;
        }
        throw new Error("A Debito Pay não devolveu os campos seguros do cartão.");
      }
      setSession(data.cardSession as CardSession);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Falha ao preparar o pagamento.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    const script = document.createElement("script");
    script.src = session.sessionJsUrl;
    script.async = true;
    script.onload = () => {
      if (cancelled || !window.PaymentSession) {
        setMessage("Não foi possível carregar o formulário seguro da Debito Pay.");
        return;
      }
      try {
        window.PaymentSession.configure({
          session: session.sessionId,
          fields: {
            card: {
              number: "#card-number",
              securityCode: "#security-code",
              expiryMonth: "#expiry-month",
              expiryYear: "#expiry-year",
              nameOnCard: "#cardholder-name",
            },
          },
          frameEmbeddingMitigation: ["javascript"],
          callbacks: {
            formSessionUpdate: async (result: { status?: string; errors?: unknown }) => {
              if (result.status !== "ok") {
                setMessage("Verifica os dados do cartão e tenta novamente.");
                setBusy(false);
                return;
              }
              await processCard();
            },
          },
        });
        setReady(true);
      } catch {
        setMessage("Não foi possível inicializar o formulário seguro.");
      }
    };
    script.onerror = () => setMessage("Não foi possível carregar os campos do cartão.");
    scriptRef.current = script;
    document.body.appendChild(script);
    return () => {
      cancelled = true;
      script.remove();
      scriptRef.current = null;
    };
    // processCard reads the current session from this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  async function gatewayCall(body: Record<string, unknown>): Promise<GatewayResult> {
    if (!session) throw new Error("A sessão do cartão expirou. Prepara um novo pagamento.");
    const base = {
      session_id: session.sessionId,
      order_id: session.orderId,
      amount: session.amount,
      currency: session.currency,
      merchant_id: session.merchantId,
    };
    const response = await fetch(session.payUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...base, ...body }),
    });
    const data = await response.json() as GatewayResult;
    if (!response.ok || data.success === false) throw new Error(data.error || "A Debito Pay não aceitou esta etapa.");
    return data;
  }

  async function processCard() {
    if (!session) return;
    setBusy(true);
    setMessage("A validar o cartão e a autenticação bancária…");
    try {
      const init = await gatewayCall({ action: "init_3ds" });
      if (!init.transaction_id) throw new Error("A Debito Pay não devolveu a referência de autenticação.");
      const auth = await gatewayCall({
        action: "authenticate_3ds",
        transaction_id: init.transaction_id,
        browser_details: {
          language: navigator.language,
          userAgent: navigator.userAgent,
          screenWidth: screen.width,
          screenHeight: screen.height,
          colorDepth: screen.colorDepth,
          timeZone: new Date().getTimezoneOffset(),
          javaEnabled: false,
        },
      });
      if (auth.requires_3ds) {
        if (auth.redirect_html) setChallenge({ html: auth.redirect_html });
        else if (auth.acs_url && new URL(auth.acs_url).protocol === "https:") setChallenge({ url: auth.acs_url });
        else throw new Error("A autenticação 3D Secure devolveu um desafio inválido.");
        setMessage("Conclui a verificação de segurança do teu banco. Estamos a confirmar o pagamento.");
        void confirmStatus();
        return;
      }
      const result = await gatewayCall({ action: "pay", transaction_id: init.transaction_id });
      if (!result.success) throw new Error(result.error || "O banco não confirmou a operação.");
      setMessage("Pedido de pagamento enviado. A aguardar confirmação segura…");
      void confirmStatus();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível concluir o pagamento.");
      setBusy(false);
    }
  }

  async function confirmStatus() {
    for (let attempt = 0; attempt < 36; attempt++) {
      await new Promise(resolve => window.setTimeout(resolve, 5000));
      try {
        const response = await fetch("/api/payments/status", { cache: "no-store" });
        const data = await response.json();
        if (data.status === "paid") {
          setPaid(true);
          setMessage("Pagamento confirmado. Os livros já estão desbloqueados na tua conta.");
          setBusy(false);
          return;
        }
        if (data.status === "failed" || data.status === "expired" || data.status === "cancelled") {
          setMessage("O pagamento não foi concluído. Podes voltar a tentar.");
          setBusy(false);
          return;
        }
      } catch { /* Retry status reconciliation without trusting browser state. */ }
    }
    setMessage("A confirmação ainda está pendente. Consulta a tua conta dentro de instantes.");
    setBusy(false);
  }

  function submitCard() {
    if (!ready || busy || !window.PaymentSession) return;
    setBusy(true);
    setMessage("A validar os dados do cartão…");
    window.PaymentSession.updateSessionFromForm("card");
  }

  return <div className="card-checkout">
    {paid ? <div className="notice" role="status">{message}<p><a href="/conta">Ir para a minha biblioteca →</a></p></div> : <>
      {!session ? <form onSubmit={prepare}>
        <label htmlFor="buyer-name">Nome do comprador</label>
        <input id="buyer-name" value={cardholder} onChange={event => setCardholder(event.target.value)} autoComplete="name" required />
        <label htmlFor="buyer-email">Email para o recibo e confirmação</label>
        <input id="buyer-email" type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" placeholder="teu@email.com" required />
        <button type="submit" disabled={busy || !emailValid || !cardholder.trim()}>{busy ? "A preparar…" : "Continuar para os dados do cartão"}</button>
      </form> : <>
        <div className="card-session-summary"><span>Pacote completo · pagamento único</span><strong>99 MT</strong><small>Os dados do cartão são recolhidos directamente pelos campos seguros do processador.</small></div>
        <div className="card-fields" aria-label="Dados do cartão">
          <label htmlFor="cardholder-name">Nome impresso no cartão</label>
          <input id="cardholder-name" readOnly value={cardholder} autoComplete="cc-name" />
          <label htmlFor="card-number">Número do cartão</label>
          <input id="card-number" readOnly autoComplete="cc-number" placeholder=" " />
          <div className="card-fields-row">
            <div><label htmlFor="expiry-month">Mês de validade</label><input id="expiry-month" readOnly autoComplete="cc-exp-month" placeholder="MM" /></div>
            <div><label htmlFor="expiry-year">Ano de validade</label><input id="expiry-year" readOnly autoComplete="cc-exp-year" placeholder="AAAA" /></div>
            <div><label htmlFor="security-code">CVV</label><input id="security-code" readOnly autoComplete="cc-csc" placeholder=" " /></div>
          </div>
        </div>
        <button type="button" onClick={submitCard} disabled={!ready || busy}>{busy ? "A processar…" : "Pagar 99 MT com Visa/Mastercard"}</button>
        <p className="small-note">A autenticação 3D Secure pode ser solicitada pelo teu banco. Nunca partilhamos os dados do cartão com a Biblioteca Digital.</p>
      </>}
      {challenge && <div className="three-ds-panel"><h3>Verificação do banco</h3><p>Conclui a autenticação para autorizar o pagamento.</p><iframe title="Autenticação 3D Secure" src={challenge.url} srcDoc={challenge.html} sandbox="allow-forms allow-scripts allow-popups allow-top-navigation-by-user-activation" referrerPolicy="no-referrer" /></div>}
      {message && <p className="notice" role="status">{message}</p>}
    </>}
  </div>;
}
