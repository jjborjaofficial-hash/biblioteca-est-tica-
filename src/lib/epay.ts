/**
 * A ePay ainda não foi ligada porque o contrato oficial da API (endpoint,
 * autenticação, payload e assinatura do webhook) não foi fornecido/verificado.
 * Esta função falha de forma segura: nunca cria um pagamento fictício.
 */
export async function createEpayCheckout(_input: { reference: string; amountMzn: number; customerPhone: string }) {
  if (!process.env.EPAY_API_URL || !process.env.EPAY_API_KEY) {
    throw new Error("EPAY_NOT_CONFIGURED");
  }
  throw new Error("EPAY_CONTRACT_NOT_VERIFIED");
}

export function verifyEpaySignature(rawBody: string, signature: string | null) {
  const secret = process.env.EPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const crypto = require("node:crypto") as typeof import("node:crypto");
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const supplied = signature.replace(/^sha256=/i, "");
  return supplied.length === expected.length && crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
}
