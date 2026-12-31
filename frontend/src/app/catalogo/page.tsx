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
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link>{user ? <Link href="/conta">A minha conta</Link> : <Link href="/entrar">Entrar</Link>}</nav>
    <main>
      <section className="hero">
        <div><span className="eyebrow">Explora · Aprende · Cresce</span><h1>O teu próximo livro está aqui.</h1><p>Consulta os títulos disponíveis e escolhe como queres começar a tua biblioteca.</p><div className="hero-actions"><Link className="button" href={user ? "/pagamento" : "/registar"}>Desbloquear 30 livros · {BUNDLE_PRICE_MZN} MT</Link></div></div>
        <div className="hero-art" aria-hidden="true"><div className="book-stack"><span className="featured-cover featured-cover-babilonia"><img src="/images/capas/o-homem-mais-rico-da-babilonia.webp" alt="Capa de O Homem Mais Rico da Babilónia" /></span><span className="featured-cover featured-cover-pai-rico"><img src="/images/capas/pai-rico-pai-pobre.webp" alt="Capa de Pai Rico, Pai Pobre" /></span><span className="featured-cover featured-cover-pensar"><img src="/images/capas/a-arte-de-pensar-claramente.webp" alt="Capa de A Arte de Pensar Claramente" /></span></div></div>
      </section>
      <section>
        <div className="section-heading"><div><h2>Livros gratuitos</h2><p>Disponíveis sem comprar o pacote.</p></div><span className="pill">{free.length} livros</span></div>
        <div className="book-list">{free.map((book, index)=><article className="book" key={book.id}><div className="book-cover">Leitura livre · 0{index+1}</div><h3>{book.title}</h3><p>{book.description || "Acesso gratuito através da tua conta."}</p><div className="book-meta"><span className="pill">Gratuito</span><Link href={`/livro/${book.slug}`}>Abrir →</Link></div></article>)}</div>
      </section>
      <section>
        <div className="section-heading"><div><h2>Os 30 livros do pacote</h2><p>Não pagas por livro. Um único pagamento desbloqueia a colecção inteira.</p></div><span className="price-tag">{BUNDLE_PRICE_MZN} MT · pacote completo</span></div>
        <div className="panel" style={{marginBottom:22}}><h3>Uma compra. Trinta livros.</h3><p>Depois da confirmação do pagamento, todos estes títulos ficam disponíveis na tua conta. Cada PDF pode ser descarregado até 3 vezes, com contador próprio.</p><Link className="button" href={user ? "/pagamento" : "/registar"}>Adquirir pacote completo por {BUNDLE_PRICE_MZN} MT</Link></div>
        <div className="book-list">{paid.map((book, index)=><article className="book" key={book.id}><div className="book-cover">Colecção · {String(index+1).padStart(2,"0")}</div><h3>{book.title}</h3><p>{book.description || "Incluído no pacote completo de 30 livros."}</p><div className="book-meta"><span className="pill locked">Incluído no pacote</span><small>Desbloqueia com a colecção</small></div></article>)}</div>
      </section>
    </main>
    <footer>Biblioteca Digital · O pacote completo custa {BUNDLE_PRICE_MZN} MT.</footer>
  </>;
}