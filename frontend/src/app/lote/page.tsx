import Link from "next/link";
import { getBackendBooks, getBackendUser } from "@/lib/backend-api";
import { BUNDLE_PRICE_MZN } from "@/lib/product";
import { BrandMark } from "@/components/brand-mark";

export const dynamic = "force-dynamic";

export default async function BundlePage() {
  const [books, user] = await Promise.all([getBackendBooks(), getBackendUser()]);
  const paid = books.filter(book => !book.isFree);
  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link>{user ? <Link href="/conta">A minha biblioteca</Link> : <Link href="/entrar">Entrar</Link>}</nav>
    <main>
      <section className="panel bundle-detail">
        <span className="price-tag">Um pacote · um pagamento</span>
        <h1>Os {paid.length} PDFs incluídos no lote</h1>
        <p>Consulta a lista completa antes de adquirir. O pagamento único desbloqueia todos os PDFs pagos disponíveis na plataforma.</p>
        <div className="bundle-detail-summary"><strong>{BUNDLE_PRICE_MZN} MT</strong><span>Pagamento único · até 3 downloads por cada PDF</span></div>
        <div className="bundle-book-list">{paid.map((book, index) => <Link className="bundle-book-row" href={user ? `/livro/${book.slug}` : `/entrar?next=${encodeURIComponent(`/livro/${book.slug}`)}`} key={book.id}><span className="bundle-book-number">{String(index + 1).padStart(2, "0")}</span>{book.coverUrl ? <img className="bundle-book-cover" src={book.coverUrl} alt={`Capa de ${book.title}`} /> : <span className="bundle-book-cover-placeholder" aria-hidden="true">PDF</span>}<span><strong>{book.title}</strong><small>{book.description || "Incluído no pacote completo."}</small></span><span aria-hidden="true">→</span></Link>)}</div>
        <div className="bundle-detail-cta"><Link className="button" href={user ? "/pagamento" : "/registar?next=%2Fpagamento"}>Adquirir lote por {BUNDLE_PRICE_MZN} MT</Link><Link href="/catalogo">Voltar ao catálogo</Link></div>
      </section>
    </main>
    <footer>Biblioteca Digital · O teu lote completo.</footer>
  </>;
}
