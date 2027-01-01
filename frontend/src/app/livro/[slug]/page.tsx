import Link from "next/link";
import { notFound } from "next/navigation";
import { getBackendBook } from "@/lib/backend-api";
import { BrandMark } from "@/components/brand-mark";

export const dynamic = "force-dynamic";

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getBackendBook(slug);
  if (!data) notFound();
  const { book, user, allowed, downloadsUsed: used, downloadsRemaining: remaining } = data;
  const loginHref = `/entrar?next=${encodeURIComponent(`/livro/${book.slug}`)}`;
  const registerHref = `/registar?next=${encodeURIComponent(`/livro/${book.slug}`)}`;

  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link>{user && <Link href="/conta">A minha conta</Link>}</nav>
    <main>
      <section className="panel">
        <span className={book.isFree ? "pill" : "pill locked"}>{book.isFree ? "Livro gratuito" : "Parte do pacote completo"}</span>
        {book.coverUrl && <img className="book-detail-cover" src={book.coverUrl} alt={`Capa de ${book.title}`} />}<h1>{book.title}</h1>
        <p>{book.description || "Um título da Biblioteca Digital, pronto para fazer parte da tua próxima leitura."}</p>
        {!user && (book.isFree && book.downloadUrl
          ? <div className="notice"><strong>Este PDF é gratuito.</strong><p>Não precisas de criar conta nem efectuar pagamento.</p><a className="button" href={book.downloadUrl} download>Descarregar PDF ↓</a></div>
          : <div className="notice"><strong>Este PDF está disponível através da tua conta.</strong><p><Link href={loginHref}>Iniciar sessão</Link> ou <Link href={registerHref}>criar conta</Link> para continuar.</p></div>)}
        {user && allowed && <>
          <p>Este livro está disponível na tua conta.</p>
          {book.isFree ? book.downloadUrl
            ? <a className="button" href={book.downloadUrl} download>Descarregar PDF ↓</a>
            : <p>O link de download deste PDF gratuito ainda não está configurado.</p>
            : book.hasFile ? <>
              <div className="notice">Já utilizaste {used} de 3 downloads deste PDF. Restam {remaining}.</div>
              {remaining > 0 ? <a className="button" href={`/api/downloads/${encodeURIComponent(book.slug)}`}>Descarregar PDF ↓</a> : <p>Atingiste o limite de 3 downloads deste livro.</p>}
            </> : <p>O PDF deste livro ainda não foi disponibilizado.</p>}
        </>}
        {user && !allowed && <div className="notice"><strong>Este título está incluído no pacote completo.</strong><p>Um único pagamento de 99 MT desbloqueia os PDFs pagos.</p><Link className="button" href="/pagamento">Adquirir o lote completo · 99 MT</Link></div>}
        <p style={{marginTop:24}}><Link href="/catalogo">← Voltar ao catálogo</Link></p>
      </section>
    </main>
  </>;
}
