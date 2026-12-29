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
    const message = error instanceof Error ? error.message : "CHECKOUT_UNKNOWN_ERROR";
    console.error("[checkout] Falha ao criar pagamento", { code: message, orderReference: order.reference });
    const messages: Record<string, string> = {
      EPAY_NOT_CONFIGURED: "A chave secreta da ePay não está configurada correctamente no servidor.",
      APP_URL_NOT_CONFIGURED: "O endereço seguro da plataforma ainda não está configurado.",
      APP_URL_MUST_BE_HTTPS: "O endereço da plataforma tem de usar HTTPS.",
      EPAY_BASE_URL_INVALID: "O endereço da API ePay está incorrecto na configuração.",
      EPAY_NETWORK_ERROR: "O servidor não conseguiu comunicar com a ePay. A referência foi preservada.",
      EPAY_HTTP_401: "A ePay rejeitou a autenticação. É necessário confirmar a chave secreta da API.",
      EPAY_HTTP_403: "A ePay recusou o pedido por autorização da loja/conta. Confirma a activação do ambiente de produção.",
      EPAY_HTTP_409: "A ePay detectou um conflito com esta referência. A referência foi preservada para reconciliação.",
      EPAY_HTTP_422: "A ePay rejeitou os dados enviados no pedido. É necessário verificar os campos exigidos pela API.",
      EPAY_INVALID_RESPONSE: "A ePay respondeu, mas não devolveu o identificador e o endereço do checkout esperados.",
      EPAY_REFERENCE_MISMATCH: "A referência devolvida pela ePay não corresponde à encomenda.",
      EPAY_CURRENCY_MISMATCH: "A ePay devolveu uma moeda diferente de MZN.",
      EPAY_AMOUNT_MISMATCH: "A ePay devolveu um montante diferente de 99 MT.",
      EPAY_CHECKOUT_URL_INVALID: "A ePay devolveu um endereço de checkout que não passou a validação de segurança.",
    };
    return NextResponse.json({
      error: messages[message] || "Não foi possível concluir o pedido à ePay. A referência foi preservada.",
      code: message.startsWith("EPAY_HTTP_") ? message : undefined,
    }, { status: 503 });
  }
}
