import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BUNDLE_PRICE_MZN } from "@/lib/catalogue";
import { createEpayCheckout } from "@/lib/epay";

export const runtime = "nodejs";

export async function POST() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Inicia sessão para continuar." }, { status: 401 });

  const already = await prisma.entitlement.count({
    where: { userId: user.id, book: { isFree: false } },
  });
  if (already > 0) return NextResponse.json({ error: "O pacote já está associado à tua conta." }, { status: 409 });

  // Reutiliza sempre a encomenda pendente mais recente. A referência funciona
  // como Idempotency-Key na ePay, inclusive quando a rede falha após a criação.
  const pendingOrder = await prisma.order.findFirst({
    where: { userId: user.id, amountMzn: BUNDLE_PRICE_MZN, status: "PENDING" },
    orderBy: { createdAt: "desc" },
  });

  if (pendingOrder?.paymentUrl) {
    return NextResponse.json({ checkoutUrl: pendingOrder.paymentUrl });
  }

  const order = pendingOrder ?? await prisma.order.create({
    data: { reference: randomUUID(), userId: user.id, amountMzn: BUNDLE_PRICE_MZN },
  });

  try {
    const appUrl = process.env.APP_URL;
    if (!appUrl) throw new Error("APP_URL_NOT_CONFIGURED");
    const payment = await createEpayCheckout({
      reference: order.reference,
      amountMzn: order.amountMzn,
      customerName: user.name,
            appUrl: appUrl.replace(/\/$/, ""),
    });
    await prisma.order.update({
      where: { id: order.id },
      data: { providerTransactionId: payment.paymentId, paymentUrl: payment.paymentUrl },
    });
    return NextResponse.json({ checkoutUrl: payment.paymentUrl });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível iniciar o pagamento.";
    const safeMessage = message === "EPAY_NOT_CONFIGURED"
      ? "A chave secreta de produção/teste da ePay não está configurada correctamente no servidor."
      : message === "APP_URL_NOT_CONFIGURED" || message === "APP_URL_MUST_BE_HTTPS"
        ? "O endereço seguro da plataforma ainda não está configurado."
        : message === "EPAY_BASE_URL_INVALID"
          ? "O endereço da API ePay está incorrecto na configuração do servidor."
          : "A ePay não conseguiu criar o pagamento. A referência foi preservada para permitir uma tentativa segura.";
    return NextResponse.json({ error: safeMessage }, { status: 503 });
  }
}
