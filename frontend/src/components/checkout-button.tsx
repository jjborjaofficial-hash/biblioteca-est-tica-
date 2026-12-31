"use client";
import { useState } from "react";

type Provider = "EPAY" | "DEBITOPAY";

export function CheckoutButton() {
  const [provider, setProvider] = useState<Provider>("EPAY");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function start() {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, customerEmail: email.trim() }),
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
    {provider === "DEBITOPAY" && <label className="checkout-email">
      Email para o checkout do cartão
      <input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="teu@email.com" />
    </label>}
    <button onClick={start} disabled={busy || (provider === "DEBITOPAY" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))}>
      {busy ? "A preparar…" : provider === "EPAY" ? "Continuar com ePay — 99 MT" : "Continuar com Visa/Mastercard — 99 MT"}
    </button>
    {message && <p className="notice" role="status">{message}</p>}
  </div>;
}
