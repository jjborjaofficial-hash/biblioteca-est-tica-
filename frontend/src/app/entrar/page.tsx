import Link from "next/link";
import { LoginForm } from "@/components/login-form";
import { BrandMark } from "@/components/brand-mark";

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const requested = params.next || "/conta";
  const redirectTo = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/conta";
  const query = redirectTo !== "/conta" ? `?next=${encodeURIComponent(redirectTo)}` : "";
  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href={`/registar${query}`}>Criar conta</Link></nav>
    <main><section className="panel" style={{maxWidth:560,margin:"40px auto"}}>
      <span className="price-tag">A tua biblioteca está à espera</span>
      <h1>Bem-vindo de volta.</h1>
      <p>Entra com o teu telefone e palavra-passe para continuares a tua leitura.</p>
      <LoginForm redirectTo={redirectTo} />
      <p>Ainda não tens conta? <Link href={`/registar${query}`}>Criar conta grátis</Link></p>
    </section></main>
  </>;
}
