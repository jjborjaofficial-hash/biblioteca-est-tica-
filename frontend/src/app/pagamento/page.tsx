import Link from "next/link";
import { redirect } from "next/navigation";
import { getBackendBooks, getBackendUser } from "@/lib/backend-api";
import { CheckoutButton } from "@/components/checkout-button";
import { BUNDLE_PRICE_MZN } from "@/lib/product";
import { BrandMark } from "@/components/brand-mark";
export const dynamic = "force-dynamic";
export default async function PaymentPage() {
  const [user, books] = await Promise.all([getBackendUser(), getBackendBooks()]);
  const paidBooks = books.filter(book => !book.isFree);
  if (!user) redirect("/entrar?next=/pagamento");
  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link><Link href="/conta">A minha conta</Link></nav>
    <main>
      <section className="panel">
        <span className="price-tag">Pacote digital completo</span>
        <h1>Desbloqueia os {paidBooks.length} livros.</h1>
        <p>Este pagamento desbloqueia os PDFs pagos que estão actualmente disponíveis no catálogo. Não existe cobrança individual por PDF.</p>
        <div className="price-card" style={{maxWidth:420, margin:"24px 0"}}>
          <div className="price">{BUNDLE_PRICE_MZN} MT</div>
          <p><strong>Pagamento único · {paidBooks.length} PDFs</strong></p>
          <p>Após a confirmação segura do pagamento, os livros pagos activos serão desbloqueados na tua conta.</p>
          <p className="small-note">Cada livro permite até 3 downloads. O limite é independente para cada PDF.</p>
          <CheckoutButton />
        </div>
        <div className="payment-flow" aria-label="Etapas do pagamento">
          <h2>O teu pagamento, passo a passo</h2>
          <p className="payment-flow-intro">Um processo simples, acompanhado e protegido.</p>
          <div className="flow-track">
            <div className="flow-line" aria-hidden="true"/>
            <div className="flow-step"><span className="flow-node"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/></svg></span><span>Pedido criado</span></div>
            <div className="flow-step"><span className="flow-node"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></svg></span><span>Checkout seguro</span></div>
            <div className="flow-step"><span className="flow-node"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg></span><span>Confirmação segura</span></div>
            <div className="flow-step"><span className="flow-node"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 5.5c3-1 5.7-.5 8 1.5v13c-2.3-2-5-2.5-8-1.5v-13Zm16 0c-3-1-5.7-.5-8 1.5v13c2.3-2 5-2.5 8-1.5v-13Z"/></svg></span><span>Livros desbloqueados</span></div>
          </div>
          <div className="transaction-note"><span className="transaction-dot" aria-hidden="true"/><span>O acesso só é activado depois da confirmação autenticada do pagamento.</span></div>
        </div>
        <p><Link href="/catalogo">← Voltar ao catálogo</Link></p>
      </section>
    </main>
  </>;
}