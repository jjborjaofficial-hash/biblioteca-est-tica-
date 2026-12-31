import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyEpaySignature, verifyEpayWebhookSignature } from "@/lib/epay";

export const runtime = "nodejs";

type PaymentPayload = {
  id?: string;
  external_reference?: string;
  status?: string;
  amount?: string | number;
  amount_cents?: number;
  currency?: string;
  paid_at?: string | null;
};

type StoreWebhook = {
  id?: string;
  event?: string;
  data?: PaymentPayload;
};

export async function POST(req: Request) {
  const raw = await req.text();
  const callbackSignature = req.headers.get("x-educavelpay-signature");
  const storeSignature = req.headers.get("x-epay-signature");

  const isDirectCallback = verifyEpaySignature(raw, callbackSignature);
  const isStoreWebhook = !isDirectCallback && verifyEpayWebhookSignature(raw, storeSignature);
  if (!isDirectCallback && !isStoreWebhook) {
    return NextResponse.json({ error: "Assinatura ePay inválida." }, { status: 401 });
  }

  let payment: PaymentPayload;
  let eventKey: string;
  let eventStatus: string;

  try {
    if (isDirectCallback) {
      payment = JSON.parse(raw) as PaymentPayload;
      eventStatus = payment.status?.toLowerCase() || "";
      eventKey = `${payment.id || "missing"}:${eventStatus}`;
    } else {
      const envelope = JSON.parse(raw) as StoreWebhook;
      const headerEvent = req.headers.get("x-epay-event");
      const deliveryId = req.headers.get("x-epay-delivery");
      const event = envelope.event || headerEvent || "";
      if (!deliveryId || !envelope.data || (headerEvent && envelope.event && headerEvent !== envelope.event)) {
        return NextResponse.json({ error: "Evento ePay incompleto." }, { status: 400 });
      }
      eventStatus = event === "payment.paid" ? "paid" : event === "payment.failed" ? "failed" : "";
      if (!eventStatus) return NextResponse.json({ error: "Evento ePay não suportado." }, { status: 400 });
      payment = envelope.data;
      eventKey = deliveryId;
    }
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const status = payment.status?.toLowerCase() || eventStatus;
  if (!payment.id || !payment.external_reference || !status || status !== eventStatus || payment.currency !== "MZN") {
    return NextResponse.json({ error: "Callback incompleto, estado ou moeda inválida." }, { status: 400 });
  }

  const amountCents = typeof payment.amount_cents === "number"
    ? payment.amount_cents
    : Math.round(Number(payment.amount) * 100);
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0) {
    return NextResponse.json({ error: "Montante inválido." }, { status: 400 });
  }

  try {
    await prisma.$transaction(async tx => {
      const order = await tx.order.findUnique({ where: { reference: payment.external_reference! } });
      if (!order) throw new Error("ORDER_NOT_FOUND");
      if (order.provider !== "EPAY") throw new Error("PROVIDER_MISMATCH");
      if (order.providerTransactionId !== payment.id) throw new Error("PAYMENT_ID_MISMATCH");
      if (amountCents !== order.amountMzn * 100) throw new Error("AMOUNT_MISMATCH");

      await tx.paymentEvent.upsert({
        where: { providerEventId: eventKey },
        create: { providerEventId: eventKey, orderId: order.id, payload: JSON.parse(raw) },
        update: {},
      });

      if (status === "paid") {
        await tx.order.updateMany({
          where: { id: order.id, status: { not: "PAID" } },
          data: { status: "PAID", paidAt: payment.paid_at ? new Date(payment.paid_at) : new Date() },
        });

        const books = await tx.book.findMany({
          where: { active: true, isFree: false },
          select: { id: true },
        });
        for (const book of books) {
          await tx.entitlement.upsert({
            where: { userId_bookId: { userId: order.userId, bookId: book.id } },
            create: { userId: order.userId, bookId: book.id },
            update: {},
          });
        }
      } else {
        // Um callback failed atrasado nunca rebaixa uma encomenda já paga.
        await tx.order.updateMany({
          where: { id: order.id, status: "PENDING" },
          data: { status: "FAILED" },
        });
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "WEBHOOK_ERROR";
    const statusCode = message === "ORDER_NOT_FOUND" ? 404 : 400;
    return NextResponse.json({ error: message }, { status: statusCode });
  }

  return NextResponse.json({ received: true });
}
