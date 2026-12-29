import Link from "next/link";
import { getCatalogue, BUNDLE_PRICE_MZN } from "@/lib/catalogue";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [books, user] = await Promise.all([getCatalogue(), currentUser()]);
  const free = books.filter(book => book.isFree);
  return <>
    <nav><strong>Biblioteca Digital</strong><Link href="/catalogo">Catálogo</Link>{user ? <Link href="/conta">A minha conta</Link> : <><Link href="/entrar">Entrar</Link><Link href="/registar">Criar conta</Link></>}</nav>
    <main>
      <section>
        <h1>Uma biblioteca digital, acessível onde estiveres.</h1>
        <p>Consulta gratuitamente dois livros e, se quiseres a colecção completa, adquire o pacote de livros por pagamento único.</p>
        <p><strong>Pacote completo: {BUNDLE_PRICE_MZN} MT</strong></p>
        <p><Link href="/catalogo">Ver catálogo e condições</Link></p>
      </section>
      <section><h2>Livros gratuitos</h2><div className="book-list">{free.map(book => <article className="book" key={book.id}><h3>{book.title}</h3><p>{book.description || "Acesso gratuito após criar conta."}</p><Link href={`/livro/${book.slug}`}>Consultar livro</Link></article>)}</div></section>
      <section><h2>Como funciona</h2><ol><li>Cria uma conta com nome, telefone e palavra-passe.</li><li>Consulta os dois livros gratuitos ou escolhe o pacote completo.</li><li>Depois da confirmação do pagamento, acede aos livros pagos.</li><li>Cada livro permite até três downloads por conta.</li></ol></section>
    </main>
  </>;
}
