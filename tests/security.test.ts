import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { normalizePhone } from "../src/lib/phone";
import { verifyEpaySignature } from "../src/lib/epay";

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
