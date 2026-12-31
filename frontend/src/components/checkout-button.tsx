"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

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
    <p><strong>Escolhe como pretendes pagar:</strong></p>
    <div role="group" aria-label="Método de pagamento" className="hero-actions">
      <button type="button" className={provider === "EPAY" ? "" : "button-secondary"} onClick={() => setProvider("EPAY")} aria-pressed={provider === "EPAY"}>M-Pesa / ePay</button>
      <button type="button" className={provider === "DEBITOPAY" ? "" : "button-secondary"} onClick={() => setProvider("DEBITOPAY")} aria-pressed={provider === "DEBITOPAY"}>Visa / Mastercard</button>
    </div>
    {provider === "DEBITOPAY" ? <>
      <p className="small-note">Preenche os teus dados e os dados do cartão numa página segura da Biblioteca Digital.</p>
      <button type="button" onClick={() => router.push("/checkout/cartao")}>Preencher dados e pagar com cartão — 99 MT</button>
    </> : <button type="button" onClick={startEpay} disabled={busy}>
      {busy ? "A preparar…" : "Continuar com ePay — 99 MT"}
    </button>}
    {message && <p className="notice" role="status">{message}</p>}
  </div>;
}
