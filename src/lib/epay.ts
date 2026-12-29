import { createHmac, timingSafeEqual } from "node:crypto";

const API_BASE = process.env.EPAY_BASE_URL || "https://checkout.epay.co.mz/api/v1";

type CreatePaymentInput = {
  reference: string;
  amountMzn: number;
  customerName: string;
  appUrl: string;
};

type EpayCreateResponse = {
  id: string;
  status: string;
  payment_url: string;
  external_reference: string;
};

function safeHexEqual(expected: Buffer, suppliedHex: string) {
  if (!/^[a-f0-9]{64}$/i.test(suppliedHex)) return false;
  const supplied = Buffer.from(suppliedHex, "hex");
  return supplied.length === expected.length && timingSafeEqual(expected, supplied);
}

export async function createEpayCheckout(input: CreatePaymentInput) {
  const secret = process.env.EPAY_SECRET_KEY;
  if (!secret) throw new Error("EPAY_NOT_CONFIGURED");
  if (!input.appUrl.startsWith("https://")) throw new Error("APP_URL_MUST_BE_HTTPS");

  const response = await fetch(`${API_BASE}/payments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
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

  const data = await response.json().catch(() => ({})) as Partial<EpayCreateResponse> & { message?: string };
  if (!response.ok || !data.id || !data.payment_url) {
    throw new Error(data.message || `EPAY_HTTP_${response.status}`);
  }
  return { paymentId: data.id, paymentUrl: data.payment_url };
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
