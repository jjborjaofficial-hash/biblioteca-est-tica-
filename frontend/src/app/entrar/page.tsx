import Link from "next/link";
import { LoginForm } from "@/components/login-form";
import { BrandMark } from "@/components/brand-mark";
import { getBackendBooks } from "@/lib/backend-api";

type Props = { searchParams: Promise<{ next?: string }> };

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const requested = params.next || "/conta";
  const redirectTo = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/conta";
  const query = redirectTo !== "/conta" ? `?next=${encodeURIComponent(redirectTo)}` : "";
  const freeBooks = (await getBackendBooks()).filter(book => book.isFree).slice(0, 2);
  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/lote">Lote completo</Link><Link href={`/registar${query}`}>Criar conta</Link></nav>
    <main>
      <section className="panel auth-page">
        <span className="price-tag">Acesso à Biblioteca Digital</span>
        <h1>Entra para continuar.</h1>
        <p>Os dois PDFs gratuitos estão disponíveis na tua conta. Entra ou cria uma conta para os descarregar.</p>
        <div className="auth-free-books">
          {freeBooks.map((book, index) => <Link className="auth-free-book" href={`/livro/${book.slug}`} key={book.id}><span>PDF GRÁTIS · 0{index + 1}</span><strong>{book.title}</strong><small>Abrir e descarregar →</small></Link>)}
        </div>
        <div className="auth-form-wrap"><h2>Iniciar sessão</h2><LoginForm redirectTo={redirectTo} /><p>Ainda não tens conta? <Link href={`/registar${query}`}>Criar conta grátis</Link></p></div>
      </section>
    </main>
  </>;
}