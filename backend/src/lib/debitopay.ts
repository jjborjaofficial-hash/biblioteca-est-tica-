import { createHmac, timingSafeEqual } from "node:crypto";

const API_BASE = "https://api.debitopay.com/functions/v1";
const MERCHANT_ID = "3a0b5e5e-7c46-4779-b716-b530fb8497e5";

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name}_NOT_CONFIGURED`);
  return value;
}

export async function createDebitopayCardCheckout(input: {
  reference: string;
  amountMzn: number;
  customerName: string;
  customerEmail: string;
  returnUrl: string;
  transparent?: boolean;
}) {
  const apiKey = required("DEBITOPAY_API_KEY");
  const walletCode = required("DEBITOPAY_WALLET_CODE");
  if (!/^sk_(live|sandbox)_[A-Za-z0-9_-]{12,}$/.test(apiKey)) {
    throw new Error("DEBITOPAY_API_KEY_INVALID");
  }
  if (!/^\d{5}$/.test(walletCode)) throw new Error("DEBITOPAY_WALLET_CODE_INVALID");
  if (!input.returnUrl.startsWith("https://")) throw new Error("DEBITOPAY_RETURN_URL_INVALID");

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/payment-orchestrator`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Idempotency-Key": input.reference,
      },
      body: JSON.stringify({
        action: "process",
        payment_method: "visa_mastercard",
        merchant_id: MERCHANT_ID,
        wallet_code: walletCode,
        amount: input.amountMzn,
        currency: "MZN",
        source: "gateway",
        source_id: input.reference,
        customer_name: input.customerName,
        customer_email: input.customerEmail,
        return_url: input.returnUrl,
        ...(input.transparent ? { checkout_mode: "transparent" } : {}),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new Error("DEBITOPAY_NETWORK_ERROR");
  }

  const payload = await response.json().catch(() => ({})) as {
    success?: boolean;
    error?: string;
    payment_id?: string;
    checkout_url?: string;
    status?: string;
    checkout_mode?: string;
    card_session?: {
      session_id?: string;
      order_id?: string;
      session_js_url?: string;
      merchant_id?: string;
      amount?: number;
      currency?: string;
      pay_url?: string;
      expires_in_minutes?: number;
    };
  };
  if (!response.ok || payload.success === false) {
    console.error("[DebitoPay] Checkout rejected", { status: response.status, code: payload.error });
    throw new Error(`DEBITOPAY_HTTP_${response.status}`);
  }
  if (!payload.payment_id || !payload.checkout_url) throw new Error("DEBITOPAY_INVALID_RESPONSE");

  const checkout = new URL(payload.checkout_url);
  if (checkout.protocol !== "https:" || !["debitopay.com", "www.debitopay.com"].includes(checkout.hostname) ||
      checkout.username || checkout.password) {
    throw new Error("DEBITOPAY_CHECKOUT_URL_INVALID");
  }
  let cardSession: {
    sessionId: string; orderId: string; sessionJsUrl: string; merchantId: string;
    amount: number; currency: string; payUrl: string; expiresInMinutes: number;
  } | undefined;
  if (input.transparent) {
    const s = payload.card_session;
    if (payload.checkout_mode !== "transparent" || !s?.session_id || !s.order_id ||
        !s.session_js_url || !s.merchant_id || !s.pay_url ||
        Number(s.amount) !== input.amountMzn || s.currency !== "MZN") {
      throw new Error("DEBITOPAY_CARD_SESSION_INVALID");
    }
    let scriptUrl: URL;
    let payUrl: URL;
    try {
      scriptUrl = new URL(s.session_js_url);
      payUrl = new URL(s.pay_url);
    } catch {
      console.error("[DebitoPay] Invalid card session URL syntax");
      throw new Error("DEBITOPAY_CARD_SESSION_URL_INVALID");
    }
    // Debito Pay routes transparent card sessions through the merchant's acquiring gateway (Mastercard).
    // Keep this allowlist exact; never accept arbitrary provider-supplied script hosts.
    const scriptHostAllowed = scriptUrl.hostname === "debitopay.com" ||
      scriptUrl.hostname.endsWith(".debitopay.com") ||
      scriptUrl.hostname === "millenniumbim.gateway.mastercard.com";
    const payHostAllowed = payUrl.hostname === "api.debitopay.com";
    const secureUrls = scriptUrl.protocol === "https:" && payUrl.protocol === "https:" &&
      !scriptUrl.username && !scriptUrl.password && !payUrl.username && !payUrl.password;
    if (!secureUrls || !scriptHostAllowed || !payHostAllowed) {
      console.error("[DebitoPay] Card session URL rejected", {
        scriptProtocol: scriptUrl.protocol,
        scriptHost: scriptUrl.hostname,
        payProtocol: payUrl.protocol,
        payHost: payUrl.hostname,
        scriptHostAllowed,
        payHostAllowed,
        secureUrls,
      });
      throw new Error("DEBITOPAY_CARD_SESSION_URL_INVALID");
    }
    cardSession = {
      sessionId: s.session_id, orderId: s.order_id, sessionJsUrl: scriptUrl.toString(),
      merchantId: s.merchant_id, amount: Number(s.amount), currency: s.currency,
      payUrl: payUrl.toString(), expiresInMinutes: Number(s.expires_in_minutes || 55),
    };
  }
  return { paymentId: payload.payment_id, paymentUrl: checkout.toString(), cardSession };
}

export function verifyDebitopayWebhook(
  rawBody: string,
  signature: string | null,
  timestampHeader: string | null,
  nowSeconds = Math.floor(Date.now() / 1000),
) {
  const secret = process.env.DEBITOPAY_WEBHOOK_SECRET;
  if (!secret || !signature || !timestampHeader || !/^whsec_[A-Za-z0-9_-]{16,}$/.test(secret)) return false;
  const timestamp = Number(timestampHeader);
  if (!Number.isInteger(timestamp) || Math.abs(nowSeconds - timestamp) > 300) return false;
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(`${timestampHeader}.${rawBody}`).digest();
  const supplied = Buffer.from(signature, "hex");
  return supplied.length === expected.length && timingSafeEqual(expected, supplied);
}

export const debitopayMerchantId = MERCHANT_ID;

export async function checkDebitopayPayment(paymentId: string) {
  const apiKey = required("DEBITOPAY_API_KEY");
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/payment-orchestrator`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ action: "check-status", payment_id: paymentId }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new Error("DEBITOPAY_NETWORK_ERROR");
  }
  const payload = await response.json().catch(() => ({})) as {
    success?: boolean;
    error?: string;
    payment?: { id?: string; status?: string; amount?: number | string; currency?: string; paid_at?: string };
  };
  if (!response.ok || payload.success === false || !payload.payment) {
    throw new Error(`DEBITOPAY_STATUS_HTTP_${response.status}`);
  }
  return payload.payment;
}
