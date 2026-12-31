import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BUNDLE_PRICE_MZN } from "@/lib/catalogue";
import { createEpayCheckout } from "@/lib/epay";
import { createDebitopayCardCheckout } from "@/lib/debitopay";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Inicia sessão para continuar." }, { status: 401 });

  const body = await req.json().catch(() => ({})) as { provider?: string; customerEmail?: string };
  const provider = body.provider === "DEBITOPAY" ? "DEBITOPAY" : "EPAY";
  if (provider === "DEBITOPAY" && (!body.customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.customerEmail))) {
    return NextResponse.json({ error: "Indica um endereço de email válido para o checkout Visa/Mastercard." }, { status: 400 });
  }

  const already = await prisma.entitlement.count({
    where: { userId: user.id, book: { isFree: false } },
  });
  if (already > 0) return NextResponse.json({ error: "O pacote já está associado à tua conta." }, { status: 409 });

  const pendingOrder = await prisma.order.findFirst({
    where: { userId: user.id, amountMzn: BUNDLE_PRICE_MZN, status: "PENDING", provider },
    orderBy: { createdAt: "desc" },
  });
  if (pendingOrder?.paymentUrl && provider === "EPAY") return NextResponse.json({ checkoutUrl: pendingOrder.paymentUrl });

  const order = pendingOrder ?? await prisma.order.create({
    data: { reference: randomUUID(), userId: user.id, amountMzn: BUNDLE_PRICE_MZN, provider },
  });

  try {
    const appUrl = process.env.APP_URL;
    if (!appUrl) throw new Error("APP_URL_NOT_CONFIGURED");
    const payment: { paymentId: string; paymentUrl: string; cardSession?: unknown } = provider === "DEBITOPAY"
      ? await createDebitopayCardCheckout({
          reference: order.reference,
          amountMzn: order.amountMzn,
          customerName: user.name,
          customerEmail: body.customerEmail!,
          returnUrl: `${appUrl.replace(/\/$/, "")}/pagamento?retorno=debitopay`,
          transparent: true,
        })
      : await createEpayCheckout({
          reference: order.reference,
          amountMzn: order.amountMzn,
          customerName: user.name,
          appUrl: appUrl.replace(/\/$/, ""),
        });
    await prisma.order.update({
      where: { id: order.id },
      data: { providerTransactionId: payment.paymentId, paymentUrl: payment.paymentUrl },
    });
    return NextResponse.json({ checkoutUrl: payment.paymentUrl, cardSession: payment.cardSession });
  } catch (error) {
    const code = error instanceof Error ? error.message : "CHECKOUT_UNKNOWN_ERROR";
    console.error("[checkout] Falha ao criar pagamento", { provider, code, orderReference: order.reference });
    const messages: Record<string, string> = {
      APP_URL_NOT_CONFIGURED: "O endereço seguro da plataforma ainda não está configurado.",
      DEBITOPAY_API_KEY_NOT_CONFIGURED: "A chave API da Debito Pay ainda não está configurada no servidor.",
      DEBITOPAY_WALLET_CODE_NOT_CONFIGURED: "Falta configurar o código público de cinco dígitos da carteira Visa/Mastercard.",
      DEBITOPAY_API_KEY_INVALID: "A chave API da Debito Pay tem um formato inválido.",
      DEBITOPAY_WALLET_CODE_INVALID: "O código público da carteira Debito Pay deve ter cinco dígitos.",
      DEBITOPAY_NETWORK_ERROR: "Não foi possível comunicar com a Debito Pay. A referência foi preservada.",
      DEBITOPAY_INVALID_RESPONSE: "A Debito Pay não devolveu os dados de checkout esperados.",
      DEBITOPAY_CHECKOUT_URL_INVALID: "O endereço de checkout devolvido não passou a validação de segurança.",
      DEBITOPAY_RETURN_URL_INVALID: "O endereço de retorno deve usar HTTPS.",
      DEBITOPAY_CARD_SESSION_INVALID: "A Debito Pay não devolveu a sessão segura do formulário de cartão.",
      DEBITOPAY_CARD_SESSION_URL_INVALID: "A Debito Pay devolveu um endereço de sessão inválido.",
    };
    return NextResponse.json({
      error: messages[code] || (code.startsWith("DEBITOPAY_HTTP_")
        ? "A Debito Pay rejeitou o pedido. Confirma a activação da chave e da carteira."
        : "Não foi possível iniciar o pagamento. A referência foi preservada."),
    }, { status: 503 });
  }
}
