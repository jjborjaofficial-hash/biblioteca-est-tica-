import Link from "next/link";
import { RegisterForm } from "@/components/register-form";
export default function RegisterPage() {
  return <>
    <nav><strong>📚 Biblioteca Digital</strong><Link href="/">Início</Link><Link href="/entrar">Entrar</Link></nav>
    <main><section className="panel" style={{maxWidth:620,margin:"40px auto"}}>
      <span className="price-tag">Começa a tua biblioteca</span>
      <h1>Cria a tua conta.</h1>
      <p>Regista os teus dados para guardar os teus livros e aceder à tua conta em diferentes dispositivos.</p>
      <RegisterForm />
      <p>Já tens conta? <Link href="/entrar">Entrar</Link></p>
    </section></main>
  </>;
}
