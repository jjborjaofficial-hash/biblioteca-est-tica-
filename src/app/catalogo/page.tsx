import Link from "next/link";
import { getCatalogue, BUNDLE_PRICE_MZN } from "@/lib/catalogue";
import { currentUser } from "@/lib/auth";
export const dynamic = "force-dynamic";

export default async function CataloguePage() {
  const [books, user] = await Promise.all([getCatalogue(), currentUser()]);
  const paid = books.filter(book => !book.isFree);
  return <><nav><Link href="/">Início</Link><strong>Catálogo</strong>{user && <Link href="/conta">A minha conta</Link>}</nav><main>
    <h1>Catálogo de livros</h1>
    <p>Os dois livros gratuitos podem ser consultados sem comprar o pacote. Os restantes são disponibilizados em conjunto por {BUNDLE_PRICE_MZN} MT, num único pagamento.</p>
    <p><Link href="/pagamento">Adquirir pacote completo — {BUNDLE_PRICE_MZN} MT</Link></p>
    <h2>Livros gratuitos</h2><div className="book-list">{books.filter(b=>b.isFree).map(b=><article className="book" key={b.id}><h3>{b.title}</h3><Link href={`/livro/${b.slug}`}>Abrir</Link></article>)}</div>
    <h2>Pacote completo</h2><p>{paid.length} livros incluídos no pacote.</p><div className="book-list">{paid.map(b=><article className="book" key={b.id}><h3>{b.title}</h3><small>Incluído no pacote de {BUNDLE_PRICE_MZN} MT</small></article>)}</div>
  </main></>;
}
