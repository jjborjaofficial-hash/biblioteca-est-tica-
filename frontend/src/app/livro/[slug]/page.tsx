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

  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link>{user && <Link href="/conta">A minha conta</Link>}</nav>
    <main>
      <section className="panel">
        <span className={book.isFree ? "pill" : "pill locked"}>{book.isFree ? "Livro gratuito" : "Parte do pacote de 30 livros"}</span>
        <h1>{book.title}</h1>
        <p>{book.description || "Um título da Biblioteca Digital, pronto para fazer parte da tua próxima leitura."}</p>
        {!user && <p>Para consultar ou descarregar, <Link href="/entrar">entra</Link> ou <Link href="/registar">cria uma conta</Link>.</p>}
        {user && allowed && <>
          <p>Este livro está disponível na tua conta.</p>
          {book.hasFile ? <>
            <div className="notice">Já utilizaste {used} de 3 downloads deste PDF. Restam {remaining}.</div>
            {remaining > 0 ? <a className="button" href={`/api/downloads/${book.slug}`}>Descarregar PDF ↓</a> : <p>Atingiste o limite de 3 downloads deste livro.</p>}
          </> : <p>O PDF deste livro ainda não foi disponibilizado.</p>}
        </>}
        {user && !allowed && <div className="notice"><strong>Este título está incluído no pacote completo.</strong><p>Um único pagamento de 99 MT desbloqueia os 30 livros. Não precisas de comprar este PDF separadamente.</p><Link className="button" href="/pagamento">Desbloquear os 30 livros · 99 MT</Link></div>}
        <p style={{marginTop:24}}><Link href="/catalogo">← Voltar ao catálogo</Link></p>
      </section>
    </main>
  </>;
}
