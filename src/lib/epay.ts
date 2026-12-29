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

/** Callback directo de pagamento: HMAC-SHA256 do corpo bruto com a chave sk_ da loja. */
export function verifyEpaySignature(rawBody: string, signature: string | null) {
  const secret = process.env.EPAY_SECRET_KEY;
  if (!secret || !signature || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  const supplied = Buffer.from(signature, "hex");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}
