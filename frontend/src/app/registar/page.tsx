import Link from "next/link";
import { RegisterForm } from "@/components/register-form";
import { BrandMark } from "@/components/brand-mark";
import { getBackendBooks } from "@/lib/backend-api";

type Props = { searchParams: Promise<{ next?: string }> };
export const dynamic = "force-dynamic";

export default async function RegisterPage({ searchParams }: Props) {
  const params = await searchParams;
  const requested = params.next || "/conta";
  const redirectTo = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/conta";
  const query = redirectTo !== "/conta" ? `?next=${encodeURIComponent(redirectTo)}` : "";
  const freeBooks = (await getBackendBooks()).filter(book => book.isFree).slice(0, 2);
  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/lote">Lote completo</Link><Link href={`/entrar${query}`}>Entrar</Link></nav>
    <main><section className="panel auth-page">
      <span className="price-tag">Cria a tua biblioteca</span><h1>Uma conta para os teus livros.</h1>
      <p>Os dois PDFs gratuitos ficam disponíveis na tua conta. Também podes adquirir o lote completo de 30 PDFs depois de entrar.</p>
      <div className="auth-free-books">{freeBooks.map((book,index)=><Link className="auth-free-book" href={`/livro/${book.slug}`} key={book.id}><span>PDF GRÁTIS · 0{index+1}</span><strong>{book.title}</strong><small>Ver livro →</small></Link>)}</div>
      <div className="auth-form-wrap"><h2>Criar conta</h2><RegisterForm redirectTo={redirectTo} /><p>Já tens conta? <Link href={`/entrar${query}`}>Iniciar sessão</Link></p></div>
    </section></main>
  </>;
}