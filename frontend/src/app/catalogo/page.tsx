import Link from "next/link";
import { getBackendBooks, getBackendUser } from "@/lib/backend-api";
import { BUNDLE_PRICE_MZN } from "@/lib/product";
import { BrandMark } from "@/components/brand-mark";
export const dynamic = "force-dynamic";

export default async function CataloguePage() {
  const [books, user] = await Promise.all([getBackendBooks(), getBackendUser()]);
  const free = books.filter(book => book.isFree);
  const paid = books.filter(book => !book.isFree);
  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/lote">Lote completo</Link>{user ? <Link href="/conta">A minha biblioteca</Link> : <Link href="/entrar">Entrar</Link>}</nav>
    <main>
      <section className="hero">
        <div><span className="eyebrow">Explora · Aprende · Cresce</span><h1>Escolhe por onde começar.</h1><p>Experimenta os PDFs gratuitos ou consulta os títulos do pacote completo antes de comprar.</p><div className="hero-actions"><Link className="button" href="/lote">Ver os {paid.length} PDFs · {BUNDLE_PRICE_MZN} MT</Link></div></div>
        <div className="hero-art" aria-hidden="true"><div className="book-stack"><span className="featured-cover featured-cover-babilonia"><img src="/images/capas/o-homem-mais-rico-da-babilonia.webp" alt="" /></span><span className="featured-cover featured-cover-pai-rico"><img src="/images/capas/pai-rico-pai-pobre.webp" alt="" /></span><span className="featured-cover featured-cover-pensar"><img src="/images/capas/a-arte-de-pensar-claramente.webp" alt="" /></span></div></div>
      </section>
      <section>
        <div className="section-heading"><div><h2>2 PDFs grátis</h2><p>Entra ou cria uma conta para descarregar sem pagar.</p></div><span className="pill">{free.length} gratuitos</span></div>
        <div className="book-list">{free.map((book,index)=><article className="book" key={book.id}><div className="book-cover-wrap">{book.coverUrl ? <img className="book-cover-image" src={book.coverUrl} alt={`Capa de ${book.title}`} /> : <div className="book-cover">PDF gratuito · 0{index+1}</div>}</div><h3>{book.title}</h3><p>{book.description || "Disponível gratuitamente na tua conta."}</p><div className="book-meta"><span className="pill">Grátis</span><Link href={user ? `/livro/${book.slug}` : `/entrar?next=${encodeURIComponent(`/livro/${book.slug}`)}`}>Descarregar →</Link></div></article>)}</div>
      </section>
      <section className="home-bundle-panel">
        <div><span className="price-tag">Lote completo</span><h2>Todos os outros {paid.length} PDFs.</h2><p>Um pagamento único de {BUNDLE_PRICE_MZN} MT desbloqueia o pacote. Cada PDF tem o seu próprio limite de 3 downloads.</p></div>
        <div className="home-bundle-actions"><strong>{BUNDLE_PRICE_MZN} MT</strong><Link className="button" href="/lote">Ver lista dos livros</Link><Link href={user ? "/pagamento" : "/registar?next=%2Fpagamento"}>Adquirir lote →</Link></div>
      </section>
    </main>
    <footer>Biblioteca Digital · O pacote completo custa {BUNDLE_PRICE_MZN} MT.</footer>
  </>;
}