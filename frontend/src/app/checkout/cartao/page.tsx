import Link from "next/link";
import { redirect } from "next/navigation";
import { getBackendUser } from "@/lib/backend-api";
import { BUNDLE_PRICE_MZN } from "@/lib/product";
import { BrandMark } from "@/components/brand-mark";
import { DebitopayCardCheckout } from "@/components/debitopay-card-checkout";

export const dynamic = "force-dynamic";

export default async function CardCheckoutPage() {
  const user = await getBackendUser();
  if (!user) redirect("/entrar?next=/checkout/cartao");
  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/pagamento">Voltar aos pagamentos</Link><Link href="/conta">A minha conta</Link></nav>
    <main>
      <section className="panel card-checkout-page">
        <span className="price-tag">Checkout seguro · Debito Pay</span>
        <h1>Pagamento por cartão</h1>
        <p>Preenche os teus dados e introduz os dados Visa ou Mastercard nos campos seguros fornecidos pelo processador de pagamentos.</p>
        <div className="card-checkout-layout">
          <div className="card-checkout-product">
            <h2>Pacote completo da Biblioteca Digital</h2>
            <p>Um pagamento desbloqueia todos os PDFs pagos disponíveis no catálogo.</p>
            <ul><li>Pagamento único de {BUNDLE_PRICE_MZN} MT</li><li>Até 3 downloads por cada PDF</li><li>Desbloqueio após confirmação bancária</li></ul>
            <div className="card-checkout-total"><span>Total a pagar</span><strong>{BUNDLE_PRICE_MZN} MT</strong></div>
          </div>
          <div className="card-checkout-form">
            <h2>Dados do comprador e do cartão</h2>
            <DebitopayCardCheckout customerName={user.name} />
          </div>
        </div>
        <p className="small-note">A Biblioteca Digital não recebe nem armazena o número do cartão ou o CVV. A confirmação final é feita pela Debito Pay e validada pelo servidor.</p>
        <p><Link href="/pagamento">← Escolher outro método de pagamento</Link></p>
      </section>
    </main>
    <footer>Biblioteca Digital · Pagamento processado pela Debito Pay.</footer>
  </>;
}
