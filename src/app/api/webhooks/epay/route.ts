import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyEpaySignature } from "@/lib/epay";

export const runtime = "nodejs";

type EpayCallback = {
  id?: string;
  external_reference?: string;
  status?: string;
  amount?: string;
  currency?: string;
  paid_at?: string | null;
};

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyEpaySignature(raw, req.headers.get("x-educavelpay-signature"))) {
    return NextResponse.json({ error: "Assinatura ePay inválida." }, { status: 401 });
  }

  let body: EpayCallback;
  try {
    body = JSON.parse(raw) as EpayCallback;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const status = body.status?.toLowerCase();
  if (!body.id || !body.external_reference || !status || !body.amount || body.currency !== "MZN") {
    return NextResponse.json({ error: "Callback incompleto ou moeda inválida." }, { status: 400 });
  }
  if (status !== "paid" && status !== "failed") {
    return NextResponse.json({ error: "Estado de pagamento não suportado." }, { status: 400 });
  }

  const amountCents = Math.round(Number(body.amount) * 100);
  if (!Number.isFinite(amountCents)) {
    return NextResponse.json({ error: "Montante inválido." }, { status: 400 });
  }

  try {
    await prisma.$transaction(async tx => {
      const order = await tx.order.findUnique({ where: { reference: body.external_reference! } });
      if (!order) throw new Error("ORDER_NOT_FOUND");
      if (order.providerTransactionId !== body.id) throw new Error("PAYMENT_ID_MISMATCH");
      if (amountCents !== order.amountMzn * 100) throw new Error("AMOUNT_MISMATCH");

      const eventKey = `${body.id}:${status}`;
      const exists = await tx.paymentEvent.findUnique({ where: { providerEventId: eventKey } });
      if (exists) return;

      await tx.paymentEvent.create({
        data: { providerEventId: eventKey, orderId: order.id, payload: JSON.parse(raw) },
      });

      if (status === "paid") {
        await tx.order.updateMany({
          where: { id: order.id, status: { not: "PAID" } },
          data: { status: "PAID", paidAt: body.paid_at ? new Date(body.paid_at) : new Date() },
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
