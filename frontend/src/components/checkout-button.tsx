"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BUNDLE_PRICE_MZN } from "@/lib/product";

type Provider = "EPAY" | "DEBITOPAY";

export function CheckoutButton() {
  const router = useRouter();
  const [provider, setProvider] = useState<Provider>("EPAY");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function startEpay() {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "EPAY" }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Pagamento indisponível.");
      if (d.checkoutUrl) window.location.assign(d.checkoutUrl);
      else setMessage("Pedido criado. Aguarda a confirmação do pagamento.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Erro ao iniciar pagamento.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="checkout-options">
    <h2>Escolhe como queres pagar</h2>
    <p className="small-note">Selecciona uma das duas opções para continuar.</p>
    <div className="payment-method-grid">
      <button type="button" className={provider === "EPAY" ? "payment-method selected" : "payment-method"} onClick={() => setProvider("EPAY")} aria-pressed={provider === "EPAY"}>
        <span className="payment-method-kicker">PAGAMENTOS NACIONAIS</span>
        <strong>M-Pesa ou e-Mola</strong>
        <small>Processamento através da ePay</small>
      </button>
      <button type="button" className={provider === "DEBITOPAY" ? "payment-method selected" : "payment-method"} onClick={() => setProvider("DEBITOPAY")} aria-pressed={provider === "DEBITOPAY"}>
        <span className="payment-method-kicker">PAGAMENTOS NACIONAIS E INTERNACIONAIS</span>
        <strong>Visa ou Mastercard</strong>
        <small>Processamento através da Debito Pay</small>
      </button>
    </div>
    {provider === "DEBITOPAY" ? <button type="button" className="payment-continue" onClick={() => router.push("/checkout/cartao")}>Continuar com Visa/Mastercard · {BUNDLE_PRICE_MZN} MT</button> : <button type="button" className="payment-continue" onClick={startEpay} disabled={busy}>{busy ? "A preparar…" : `Continuar com M-Pesa/e-Mola · ${BUNDLE_PRICE_MZN} MT`}</button>}
    {message && <p className="notice" role="status">{message}</p>}
  </div>;
}
