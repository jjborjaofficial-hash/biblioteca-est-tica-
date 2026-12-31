import Link from "next/link";
import { getBackendBooks, getBackendUser } from "@/lib/backend-api";
import { BUNDLE_PRICE_MZN } from "@/lib/product";
import { BrandMark } from "@/components/brand-mark";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [books, user] = await Promise.all([getBackendBooks(), getBackendUser()]);
  const free = books.filter(book => book.isFree);
  const paid = books.filter(book => !book.isFree);
  return <>
    <nav>
      <BrandMark />
      <Link href="/catalogo">Explorar catálogo</Link>
      {user ? <Link href="/conta">A minha conta</Link> : <><Link href="/entrar">Entrar</Link><Link href="/registar">Criar conta</Link></>}
    </nav>
    <main>
      <section className="hero">
        <div>
          <span className="eyebrow">Conhecimento ao teu alcance</span>
          <h1>Abre um livro. Descobre um mundo novo.</h1>
          <p>Encontra ideias, aprende ao teu ritmo e leva a tua biblioteca contigo. Começa com livros gratuitos ou desbloqueia a colecção completa num único pagamento.</p>
          <div className="hero-actions">
            <Link className="button" href="/catalogo">Explorar os livros <span aria-hidden="true">→</span></Link>
            {!user && <Link className="button-secondary" href="/registar">Criar conta grátis</Link>}
          </div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="book-stack">
          <span className="featured-cover featured-cover-babilonia"><img src="/images/capas/o-homem-mais-rico-da-babilonia.webp" alt="" /></span>
          <span className="featured-cover featured-cover-pai-rico"><img src="/images/capas/pai-rico-pai-pobre.webp" alt="" /></span>
          <span className="featured-cover featured-cover-pensar"><img src="/images/capas/a-arte-de-pensar-claramente.webp" alt="" /></span>
          <span className="featured-cover featured-cover-leis"><img src="/images/capas/as-48-leis-do-poder.webp" alt="" /></span>
          <span className="featured-cover featured-cover-habitos"><img src="/images/capas/habitos-atomicos.webp" alt="" /></span>
          <span className="featured-cover featured-cover-diabo"><img src="/images/capas/mais-esperto-que-o-diabo.webp" alt="" /></span>
          <span className="featured-cover featured-cover-persuasao"><img src="/images/capas/as-armas-da-persuasao.webp" alt="" /></span>
        </div></div>
      </section>
      <div className="stats-row">
        <div className="stat"><strong>{free.length}</strong><span>livros gratuitos</span></div>
        <div className="stat"><strong>{paid.length}</strong><span>livros no pacote completo</span></div>
        <div className="stat"><strong>3×</strong><span>downloads por cada PDF</span></div>
      </div>
      <section>
        <div className="section-heading"><div><h2>Começa sem pagar</h2><p>Cria a tua conta e explora os livros gratuitos.</p></div><Link href="/catalogo">Ver catálogo completo →</Link></div>
        <div className="book-list">{free.slice(0, 2).map((book, index) => <article className="book" key={book.id}>
          <div className="book-cover">Leitura livre · 0{index + 1}</div>
          <h3>{book.title}</h3><p>{book.description || "Um livro disponível gratuitamente na tua biblioteca."}</p>
          <div className="book-meta"><span className="pill">Gratuito</span><Link href={`/livro/${book.slug}`}>Abrir livro →</Link></div>
        </article>)}</div>
      </section>
      <section className="panel">
        <div className="section-heading"><div><span className="price-tag">Uma compra · {paid.length} livros</span><h2>Desbloqueia a colecção completa</h2><p>Um único pagamento dá-te acesso a todos os {paid.length} PDFs pagos disponíveis.</p></div></div>
        <div className="feature-grid">
          <div className="feature"><div className="feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 5.5c3.5-1.2 6.5-.6 9 1.5v13c-2.5-2.1-5.5-2.7-9-1.5v-13Zm18 0c-3.5-1.2-6.5-.6-9 1.5v13c2.5-2.1 5.5-2.7 9-1.5v-13Z"/></svg></div><h3>{paid.length} livros incluídos</h3><p>Escolhe livremente qualquer livro do catálogo pago.</p></div>
          <div className="feature"><div className="feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 19h16"/></svg></div><h3>3 downloads por PDF</h3><p>Cada livro tem o seu próprio limite, independente dos restantes.</p></div>
          <div className="feature"><div className="feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></svg></div><h3>Acesso na tua conta</h3><p>Entra novamente a partir de outros dispositivos e consulta a tua colecção.</p></div>
        </div>
        <div className="hero-actions" style={{marginTop:24}}>
          <Link className="button" href={user ? "/pagamento" : "/registar"}>Adquirir a colecção por {BUNDLE_PRICE_MZN} MT</Link>
          <Link href="/catalogo">Ver os títulos incluídos</Link>
        </div>
      </section>
      <section>
        <h2>Como funciona</h2>
        <div className="feature-grid">
          <div className="feature"><div className="feature-icon">01</div><h3>Cria a tua conta</h3><p>Regista o teu nome, telefone e palavra-passe.</p></div>
          <div className="feature"><div className="feature-icon">02</div><h3>Escolhe a colecção</h3><p>Experimenta os livros gratuitos ou compra a colecção completa.</p></div>
          <div className="feature"><div className="feature-icon">03</div><h3>Lê e descarrega</h3><p>Após a confirmação do pagamento, os livros pagos activos ficam desbloqueados.</p></div>
        </div>
      </section>
    </main>
    <footer>Biblioteca Digital · Conhecimento para levar contigo.</footer>
  </>;
}