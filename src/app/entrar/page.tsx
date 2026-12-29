import Link from "next/link";
import { LoginForm } from "@/components/login-form";
import { BrandMark } from "@/components/brand-mark";
export default function LoginPage() {
  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/registar">Criar conta</Link></nav>
    <main><section className="panel" style={{maxWidth:560,margin:"40px auto"}}>
      <span className="price-tag">A tua biblioteca está à espera</span>
      <h1>Bem-vindo de volta.</h1>
      <p>Entra com o teu telefone e palavra-passe para continuares a tua leitura.</p>
      <LoginForm />
      <p>Ainda não tens conta? <Link href="/registar">Criar conta grátis</Link></p>
    </section></main>
  </>;
}