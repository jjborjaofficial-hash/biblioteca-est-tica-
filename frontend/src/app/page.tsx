import Link from "next/link";
import { getBackendBooks, getBackendUser } from "@/lib/backend-api";
import { BUNDLE_PRICE_MZN } from "@/lib/product";
import { BrandMark } from "@/components/brand-mark";
import { AdcashDisplaySquare } from "@/components/adcash";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [books, user] = await Promise.all([getBackendBooks(), getBackendUser()]);
  const free = books.filter(book => book.isFree).slice(0, 2);
  const paid = books.filter(book => !book.isFree);
  const accessHref = user ? "/conta" : "/entrar?next=/conta";
  return <>
    <nav><BrandMark /><Link href="/catalogo">Catálogo</Link>{user ? <Link href="/conta">A minha biblioteca</Link> : <Link href="/entrar">Entrar</Link>}</nav>
    <main>
      <section className="hero">
        <div>
          <span className="eyebrow">Biblioteca Digital</span>
          <h1>Os teus próximos livros, num só lugar.</h1>
          <p>Começa com dois PDFs gratuitos. Quando quiseres, desbloqueia a colecção completa por um único pagamento.</p>
          <div className="hero-actions">
            <Link className="button" href="/catalogo">Explorar catálogo</Link>
            <Link className="button-secondary" href="/lote">Ver lote completo · {BUNDLE_PRICE_MZN} MT</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="book-stack">
          <span className="featured-cover featured-cover-babilonia"><img src="/images/capas/o-homem-mais-rico-da-babilonia.webp" alt="" /></span>
          <span className="featured-cover featured-cover-pai-rico"><img src="/images/capas/pai-rico-pai-pobre.webp" alt="" /></span>
          <span className="featured-cover featured-cover-pensar"><img src="/images/capas/a-arte-de-pensar-claramente.webp" alt="" /></span>
        </div></div>
      </section>

      <AdcashDisplaySquare />
      <section className="home-free-section">
        <div className="section-heading">
          <div><h2>2 PDFs grátis</h2><p>Escolhe um livro e entra ou cria a tua conta para descarregar.</p></div>
          <span className="pill">{free.length} gratuitos</span>
        </div>
        <div className="book-list">{free.map((book, index) => <article className="book" key={book.id}>
          <div className="book-cover">Livro gratuito · 0{index + 1}</div>
          <h3>{book.title}</h3>
          <p>{book.description || "Disponível gratuitamente na Biblioteca Digital."}</p>
          <div className="book-meta"><span className="pill">Grátis</span><Link href={user ? `/livro/${book.slug}` : `/entrar?next=${encodeURIComponent(`/livro/${book.slug}`)}`}>Descarregar PDF →</Link></div>
        </article>)}</div>
      </section>

      <section className="home-bundle-panel">
        <div><span className="price-tag">Pacote completo</span><h2>Queres os restantes {paid.length} PDFs?</h2>
          <p>Consulta todos os títulos incluídos antes de comprar. Um pagamento de {BUNDLE_PRICE_MZN} MT desbloqueia o lote inteiro.</p>
          <ul><li>{paid.length} PDFs pagos num único pacote</li><li>Até 3 downloads por cada PDF</li><li>Descarregar todos ou escolher um de cada vez na tua conta</li></ul>
        </div>
        <div className="home-bundle-actions"><strong>{BUNDLE_PRICE_MZN} MT</strong><Link className="button" href="/lote">Ver livros incluídos</Link><Link href={user ? "/pagamento" : "/registar?next=%2Fpagamento"}>Adquirir lote completo →</Link></div>
      </section>
      <p className="home-account-hint">{user ? <>Já tens sessão iniciada? <Link href={accessHref}>Abrir a minha biblioteca</Link>.</> : <>Já tens conta? <Link href="/entrar">Iniciar sessão</Link>. Ainda não tens? <Link href="/registar">Criar conta</Link>.</>}</p>
    </main>
    <footer>Biblioteca Digital · Conhecimento para levar contigo.</footer>
  </>;
}