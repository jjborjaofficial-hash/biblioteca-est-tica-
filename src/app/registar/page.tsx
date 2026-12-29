import Link from "next/link";
import { RegisterForm } from "@/components/register-form";
import { BrandMark } from "@/components/brand-mark";

type Props = { searchParams: Promise<{ next?: string }> };

export default async function RegisterPage({ searchParams }: Props) {
  const params = await searchParams;
  const requested = params.next || "/conta";
  const redirectTo = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/conta";
  const query = redirectTo !== "/conta" ? `?next=${encodeURIComponent(redirectTo)}` : "";
  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href={`/entrar${query}`}>Entrar</Link></nav>
    <main><section className="panel" style={{maxWidth:620,margin:"40px auto"}}>
      <span className="price-tag">Começa a tua biblioteca</span>
      <h1>Cria a tua conta.</h1>
      <p>Regista os teus dados para guardar os teus livros e aceder à tua conta em diferentes dispositivos.</p>
      <RegisterForm redirectTo={redirectTo} />
      <p>Já tens conta? <Link href={`/entrar${query}`}>Entrar</Link></p>
    </section></main>
  </>;
}
