import Link from "next/link";
import { RegisterForm } from "@/components/register-form";
import { BrandMark } from "@/components/brand-mark";
import { FREE_SAMPLE_BOOKS } from "@/lib/book-presentation";

type Props = { searchParams: Promise<{ next?: string }> };
export const dynamic = "force-dynamic";

export default async function RegisterPage({ searchParams }: Props) {
  const params = await searchParams;
  const requested = params.next || "/conta";
  const redirectTo = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/conta";
  const query = redirectTo !== "/conta" ? `?next=${encodeURIComponent(redirectTo)}` : "";
  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/lote">Lote completo</Link><Link href={`/entrar${query}`}>Entrar</Link></nav>
    <main><section className="panel auth-page">
      <span className="price-tag">Cria a tua biblioteca</span><h1>Uma conta para os teus livros.</h1>
      <p>Antes de criares a tua conta, experimenta descarregar estes dois PDFs completos. São gratuitos, estão disponíveis imediatamente e não exigem conta nem pagamento.</p>
      <div className="auth-free-books" id="free-downloads">
        {FREE_SAMPLE_BOOKS.map((book,index)=><article className="auth-free-book" key={book.slug}>
          <img className="auth-free-cover" src={book.coverUrl} alt={`Capa de ${book.title}`} />
          <span>PDF GRÁTIS · 0{index+1}</span>
          <strong>{book.title}</strong>
          <a className="auth-free-download" href={book.downloadUrl} download={book.downloadFileName} aria-label={`Descarregar ${book.title} em PDF`}>
            Descarregar PDF <span aria-hidden="true">↓</span>
          </a>
        </article>)}
      </div>
      <p className="auth-free-trust">O download começa directamente ao tocar na seta. Não precisas de iniciar sessão. Depois, se quiseres, continua com a criação da conta.</p>
      <div className="auth-form-wrap"><h2>Criar conta</h2><RegisterForm redirectTo={redirectTo} /><p>Já tens conta? <Link href={`/entrar${query}`}>Iniciar sessão</Link></p></div>
    </section></main>
  </>;
}
