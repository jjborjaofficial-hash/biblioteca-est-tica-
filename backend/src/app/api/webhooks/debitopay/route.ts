import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { debitopayMerchantId, verifyDebitopayWebhook } from "@/lib/debitopay";

export const runtime = "nodejs";

type DebitopayEvent = {
  event?: string;
  timestamp?: string;
  data?: {
    payment_id?: string;
    merchant_id?: string;
    wallet_code?: string;
    amount?: number | string;
    currency?: string;
    reference?: string;
    source_id?: string;
    paid_at?: string;
  };
};

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyDebitopayWebhook(
    raw,
    req.headers.get("x-debitopay-signature"),
    req.headers.get("x-debitopay-timestamp"),
  )) {
    return NextResponse.json({ error: "Assinatura Debito Pay inválida ou expirada." }, { status: 401 });
  }

  let payload: DebitopayEvent;
  try {
    payload = JSON.parse(raw) as DebitopayEvent;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const event = payload.event;
  if (event === "payout.completed" || event === "payout.failed") {
    return NextResponse.json({ received: true, ignored: "payout_event_not_used_by_bookstore" });
  }
  if (!["payment.completed", "payment.failed", "payment.refunded"].includes(event || "")) {
    return NextResponse.json({ error: "Evento não suportado." }, { status: 400 });
  }

  const payment = payload.data;
  if (!payment?.payment_id || payment.merchant_id !== debitopayMerchantId ||
      payment.currency !== "MZN" || payment.wallet_code !== process.env.DEBITOPAY_WALLET_CODE) {
    return NextResponse.json({ error: "Dados de pagamento incompletos ou carteira incorrecta." }, { status: 400 });
  }
  const amount = Number(payment.amount);
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return NextResponse.json({ error: "Montante inválido." }, { status: 400 });
  }

  try {
    await prisma.$transaction(async tx => {
      // Debito Pay's "reference" may be the gateway reference; payment_id is
      // the stable identifier returned at checkout and stored on our order.
      const order = await tx.order.findUnique({ where: { providerTransactionId: payment.payment_id! } });
      if (!order) throw new Error("ORDER_NOT_FOUND");
      if (order.provider !== "DEBITOPAY") throw new Error("PROVIDER_MISMATCH");
      if (payment.source_id && payment.source_id !== order.reference) throw new Error("ORDER_REFERENCE_MISMATCH");
      if (amount !== order.amountMzn) throw new Error("AMOUNT_MISMATCH");

      const eventKey = `debitopay:${payment.payment_id}:${event}`;
      await tx.paymentEvent.upsert({
        where: { providerEventId: eventKey },
        create: { providerEventId: eventKey, orderId: order.id, payload: JSON.parse(raw) },
        update: {},
      });

      if (event === "payment.completed") {
        await tx.order.updateMany({
          where: { id: order.id, status: { in: ["PENDING", "FAILED"] } },
          data: { status: "PAID", paidAt: payment.paid_at ? new Date(payment.paid_at) : new Date() },
        });
        const current = await tx.order.findUnique({ where: { id: order.id }, select: { status: true } });
        if (current?.status === "PAID") {
          const books = await tx.book.findMany({ where: { active: true, isFree: false }, select: { id: true } });
          for (const book of books) {
            await tx.entitlement.upsert({
              where: { userId_bookId: { userId: order.userId, bookId: book.id } },
              create: { userId: order.userId, bookId: book.id },
              update: {},
            });
          }
        }
      } else if (event === "payment.failed") {
        await tx.order.updateMany({
          where: { id: order.id, status: "PENDING" },
          data: { status: "FAILED" },
        });
      } else {
        await tx.order.updateMany({
          where: { id: order.id, status: { in: ["PENDING", "FAILED", "PAID"] } },
          data: { status: "REFUNDED" },
        });
        const otherPaidOrders = await tx.order.count({
          where: { userId: order.userId, id: { not: order.id }, status: "PAID" },
        });
        if (otherPaidOrders === 0) {
          await tx.entitlement.deleteMany({ where: { userId: order.userId, book: { isFree: false } } });
        }
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "WEBHOOK_ERROR";
    const statusCode = message === "ORDER_NOT_FOUND" ? 404 : 400;
    return NextResponse.json({ error: message }, { status: statusCode });
  }

  return NextResponse.json({ received: true });
}
