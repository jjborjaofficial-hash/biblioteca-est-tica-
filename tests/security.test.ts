import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import catalogue from "../livros/catalogo.json";
import { createEpayCheckout, verifyEpaySignature, verifyEpayWebhookSignature } from "../src/lib/epay";
import { normalizePhone } from "../src/lib/phone";

test("o catálogo contém exactamente dois livros gratuitos e trinta pagos", () => {
  assert.equal(catalogue.free.length, 2);
  assert.equal(catalogue.paid.length, 30);
  const slugs = [...catalogue.free, ...catalogue.paid].map(book => book.slug);
  assert.equal(new Set(slugs).size, 32);
});

test("normaliza telefone moçambicano local", () => {
  assert.equal(normalizePhone("84 123 4567"), "+258841234567");
});

test("mantém indicativo internacional explícito", () => {
  assert.equal(normalizePhone("+258 84 123 4567"), "+258841234567");
  assert.equal(normalizePhone("00351 912 345 678"), "+351912345678");
});

test("rejeita telefone inválido sem indicativo", () => {
  assert.throws(() => normalizePhone("1234"));
});

test("valida assinatura HMAC-SHA256 do callback ePay", () => {
  const secret = "test-secret-for-unit-tests-only";
  const body = JSON.stringify({ id: "payment-1", status: "paid" });
  process.env.EPAY_SECRET_KEY = secret;
  const signature = createHmac("sha256", secret).update(body).digest("hex");
  assert.equal(verifyEpaySignature(body, signature), true);
  assert.equal(verifyEpaySignature(body, "0".repeat(64)), false);
  delete process.env.EPAY_SECRET_KEY;
});

test("valida assinatura de webhook global com whsec e rejeita replay", () => {
  const secret = "webhook-test-secret-only";
  const body = JSON.stringify({ event: "payment.paid" });
  const timestamp = 1_800_000_000;
  process.env.EPAY_WEBHOOK_SECRET = secret;
  const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
  const header = `t=${timestamp},v1=${signature}`;
  assert.equal(verifyEpayWebhookSignature(body, header, timestamp), true);
  assert.equal(verifyEpayWebhookSignature(body, header, timestamp + 301), false);
  assert.equal(verifyEpayWebhookSignature(body, `t=${timestamp},v1=${"0".repeat(64)}`, timestamp), false);
  delete process.env.EPAY_WEBHOOK_SECRET;
});

test("cria pagamento ePay com valor, referência e callback correctos", async () => {
  const previousFetch = globalThis.fetch;
  const previousSecret = process.env.EPAY_SECRET_KEY;
  const reference = "550e8400-e29b-41d4-a716-446655440000";
  process.env.EPAY_SECRET_KEY = "sk_test_example_only";

  let capturedUrl = "";
  let capturedInit: RequestInit | undefined;

  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedInit = init;
    return new Response(JSON.stringify({
      id: "pay_test_123",
      status: "pending",
      payment_url: "https://checkout.epay.co.mz/pay/pay_test_123",
      external_reference: reference,
    }), { status: 201, headers: { "content-type": "application/json" } });
  };

  try {
    const result = await createEpayCheckout({
      reference,
      amountMzn: 99,
      customerName: "Conta de teste",
      appUrl: "https://biblioteca-estatica.onrender.com",
    });

    assert.equal(capturedUrl, "https://checkout.epay.co.mz/api/v1/payments");
    assert.equal(new Headers(capturedInit?.headers).get("authorization"), "Bearer sk_test_example_only");
    assert.equal(new Headers(capturedInit?.headers).get("idempotency-key"), reference);
    const payload = JSON.parse(String(capturedInit?.body));
    assert.equal(payload.amount, 99);
    assert.equal(payload.currency, "MZN");
    assert.equal(payload.external_reference, reference);
    assert.equal(payload.callback_url, "https://biblioteca-estatica.onrender.com/api/webhooks/epay");
    assert.equal(result.paymentId, "pay_test_123");
    assert.equal(result.paymentUrl, "https://checkout.epay.co.mz/pay/pay_test_123");
  } finally {
    globalThis.fetch = previousFetch;
    if (previousSecret === undefined) delete process.env.EPAY_SECRET_KEY;
    else process.env.EPAY_SECRET_KEY = previousSecret;
  }
});
