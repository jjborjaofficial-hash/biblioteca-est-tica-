import { createHmac, timingSafeEqual } from "node:crypto";

const DEFAULT_API_BASE = "https://checkout.epay.co.mz/api/v1";

type CreatePaymentInput = {
  reference: string;
  amountMzn: number;
  customerName: string;
  appUrl: string;
};

type EpayCreateResponse = {
  id?: string;
  status?: string;
  payment_url?: string;
  external_reference?: string;
  amount?: string | number;
  currency?: string;
  payment?: EpayCreateResponse;
  data?: EpayCreateResponse;
  message?: string;
};

function safeHexEqual(expected: Buffer, suppliedHex: string) {
  if (!/^[a-f0-9]{64}$/i.test(suppliedHex)) return false;
  const supplied = Buffer.from(suppliedHex, "hex");
  return supplied.length === expected.length && timingSafeEqual(expected, supplied);
}

function apiBaseUrl() {
  const configured = (process.env.EPAY_BASE_URL || DEFAULT_API_BASE).replace(/\/+$/, "");
  const url = new URL(configured);
  if (url.protocol !== "https:" || url.hostname !== "checkout.epay.co.mz" ||
      url.pathname !== "/api/v1" || url.search || url.hash || url.username || url.password) {
    throw new Error("EPAY_BASE_URL_INVALID");
  }
  return configured;
}

export async function createEpayCheckout(input: CreatePaymentInput) {
  const secret = process.env.EPAY_SECRET_KEY;
  if (!secret || !/^sk_(test|live)_[A-Za-z0-9_-]{12,}$/.test(secret)) {
    throw new Error("EPAY_NOT_CONFIGURED");
  }
  if (!input.appUrl.startsWith("https://")) throw new Error("APP_URL_MUST_BE_HTTPS");

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}/payments`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        Accept: "application/json",
        "Content-Type": "application/json",
        "Idempotency-Key": input.reference,
      },
      body: JSON.stringify({
        amount: input.amountMzn,
        currency: "MZN",
        description: "Pacote completo de livros digitais",
        external_reference: input.reference,
        customer_name: input.customerName,
        return_url: `${input.appUrl}/conta`,
        cancel_url: `${input.appUrl}/pagamento`,
        callback_url: `${input.appUrl}/api/webhooks/epay`,
        product_url: `${input.appUrl}/catalogo`,
        metadata: { product: "biblioteca-pacote-completo" },
      }),
      cache: "no-store",
    });
  } catch {
    throw new Error("EPAY_NETWORK_ERROR");
  }

  const payload = await response.json().catch(() => ({})) as EpayCreateResponse;
  const data = payload.payment || payload.data || payload;
  if (!response.ok) {
    const requestId = response.headers.get("x-request-id") || undefined;
    console.error("[ePay] Pedido de checkout rejeitado", {
      status: response.status,
      requestId,
      providerMessage: typeof data.message === "string" ? data.message.slice(0, 300) : undefined,
    });
    throw new Error(`EPAY_HTTP_${response.status}`);
  }
  if (!data.id || !data.payment_url) throw new Error("EPAY_INVALID_RESPONSE");
  if (data.external_reference && data.external_reference !== input.reference) {
    throw new Error("EPAY_REFERENCE_MISMATCH");
  }
  if (data.currency && data.currency !== "MZN") throw new Error("EPAY_CURRENCY_MISMATCH");
  if (data.amount !== undefined && Number(data.amount) !== input.amountMzn) {
    throw new Error("EPAY_AMOUNT_MISMATCH");
  }
  const checkoutUrl = new URL(data.payment_url);
  if (checkoutUrl.protocol !== "https:" || checkoutUrl.hostname !== "checkout.epay.co.mz" ||
      checkoutUrl.username || checkoutUrl.password) {
    throw new Error("EPAY_CHECKOUT_URL_INVALID");
  }
  return { paymentId: String(data.id), paymentUrl: checkoutUrl.toString() };
}

/** Callback directo por pagamento: HMAC-SHA256 do corpo bruto com a chave sk_ da loja. */
export function verifyEpaySignature(rawBody: string, signature: string | null) {
  const secret = process.env.EPAY_SECRET_KEY;
  if (!secret || !signature) return false;
  return safeHexEqual(createHmac("sha256", secret).update(rawBody).digest(), signature);
}

/**
 * Webhook global da loja: HMAC-SHA256 de "<timestamp>.<corpo>" com whsec_.
 * Rejeita assinaturas fora da janela de cinco minutos para evitar replay.
 */
export function verifyEpayWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  nowSeconds = Math.floor(Date.now() / 1000),
) {
  const secret = process.env.EPAY_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) return false;

  const fields = Object.fromEntries(
    signatureHeader.split(",").map(part => {
      const index = part.indexOf("=");
      return index < 0 ? [part.trim(), ""] : [part.slice(0, index).trim(), part.slice(index + 1).trim()];
    }),
  );
  const timestamp = Number(fields.t);
  if (!Number.isInteger(timestamp) || Math.abs(nowSeconds - timestamp) > 300) return false;
  if (!fields.v1) return false;

  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest();
  return safeHexEqual(expected, fields.v1);
}
