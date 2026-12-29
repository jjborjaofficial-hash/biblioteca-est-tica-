"use client";

import { useEffect, useState } from "react";

export function PaymentStatusRefresh() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      attempts += 1;
      try {
        const response = await fetch("/api/payments/status", { cache: "no-store" });
        const data = await response.json();
        if (!active) return;
        if (response.ok && data.status === "paid") {
          setMessage("Pagamento confirmado. Os teus livros já estão desbloqueados.");
          window.location.reload();
          return;
        }
        if (response.ok && data.status === "pending" && attempts < 12) {
          setMessage("Estamos a confirmar o pagamento com a ePay…");
          timer = setTimeout(check, 10000);
          return;
        }
        if (response.ok && data.status === "failed") {
          setMessage("O pagamento não foi aprovado. Podes tentar novamente na página de pagamento.");
        } else if (response.ok && data.status === "cancelled") {
          setMessage("Este pagamento foi cancelado. Se necessário, inicia uma nova tentativa.");
        }
      } catch {
        if (active && attempts < 12) timer = setTimeout(check, 10000);
      }
    };
    void check();
    return () => { active = false; clearTimeout(timer); };
  }, []);
  if (!message) return null;
  return <p role="status" aria-live="polite" className="small-note">{message}</p>;
}
