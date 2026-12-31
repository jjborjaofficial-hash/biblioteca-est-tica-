import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type EpayPayment = {
  id?: string;
  status?: string;
  amount?: string | number;
  currency?: string;
  external_reference?: string;
  paid_at?: string | null;
  payment?: EpayPayment;
  data?: EpayPayment;
};

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Inicia sessão para consultar o pagamento." }, { status: 401 });

  const order = await prisma.order.findFirst({
    where: { userId: user.id, provider: "EPAY", status: { in: ["PENDING", "PAID"] }, providerTransactionId: { not: null } },
    orderBy: { createdAt: "desc" },
  });
  if (!order) return NextResponse.json({ status: "none" });
  if (order.status === "PAID") return NextResponse.json({ status: "paid" });

  const secret = process.env.EPAY_SECRET_KEY;
  if (!secret || !/^sk_(test|live)_[A-Za-z0-9_-]{12,}$/.test(secret)) {
    return NextResponse.json({ error: "A consulta de pagamentos não está configurada." }, { status: 503 });
  }

  const base = (process.env.EPAY_BASE_URL || "https://checkout.epay.co.mz/api/v1").replace(/\/+$/, "");
  let baseUrl: URL;
  try {
    baseUrl = new URL(base);
  } catch {
    return NextResponse.json({ error: "Configuração ePay inválida." }, { status: 503 });
  }
  if (baseUrl.protocol !== "https:" || baseUrl.hostname !== "checkout.epay.co.mz" || baseUrl.pathname !== "/api/v1" || baseUrl.search || baseUrl.hash) {
    return NextResponse.json({ error: "Configuração ePay inválida." }, { status: 503 });
  }

  let response: Response;
  try {
    response = await fetch(`${base}/payments/${encodeURIComponent(order.providerTransactionId!)}`, {
      headers: { Authorization: `Bearer ${secret}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return NextResponse.json({ error: "Não foi possível consultar a ePay neste momento." }, { status: 502 });
  }
  const payload = await response.json().catch(() => ({})) as EpayPayment;
  const payment = payload.payment || payload.data || payload;
  if (!response.ok || payment.id !== order.providerTransactionId ||
      payment.external_reference !== order.reference || payment.currency !== "MZN" ||
      Number(payment.amount) !== order.amountMzn) {
    return NextResponse.json({ error: "A resposta da ePay não corresponde a esta encomenda." }, { status: 502 });
  }

  const status = payment.status?.toLowerCase();
  if (!status || !["pending", "paid", "failed", "cancelled"].includes(status)) {
    return NextResponse.json({ error: "Estado de pagamento não reconhecido." }, { status: 502 });
  }

  if (status === "pending") return NextResponse.json({ status: "pending" });

  await prisma.$transaction(async tx => {
    const current = await tx.order.findUnique({ where: { id: order.id } });
    if (!current) throw new Error("ORDER_NOT_FOUND");
    const eventKey = `reconcile:${payment.id}:${status}`;
    await tx.paymentEvent.upsert({
      where: { providerEventId: eventKey },
      create: { providerEventId: eventKey, orderId: order.id, payload: payload as object },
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
      await tx.order.updateMany({
        where: { id: order.id, status: "PENDING" },
        data: { status: status === "failed" ? "FAILED" : "CANCELLED" },
      });
    }
  });

  return NextResponse.json({ status });
}
