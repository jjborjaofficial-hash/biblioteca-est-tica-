import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { CheckoutButton } from "@/components/checkout-button";
import { BUNDLE_PRICE_MZN } from "@/lib/catalogue";
export const dynamic = "force-dynamic";
export default async function PaymentPage() {
  const user = await currentUser();
  if (!user) redirect("/entrar?next=/pagamento");
  return <>
    <nav><strong>📚 Biblioteca Digital</strong><Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link><Link href="/conta">A minha conta</Link></nav>
    <main>
      <section className="panel">
        <span className="price-tag">Pacote digital completo</span>
        <h1>Desbloqueia os 30 livros.</h1>
        <p>Este pagamento é pelo conjunto completo. Não existe cobrança individual por PDF.</p>
        <div className="price-card" style={{maxWidth:420, margin:"24px 0"}}>
          <div className="price">{BUNDLE_PRICE_MZN} MT</div>
          <p><strong>Pagamento único · 30 PDFs</strong></p>
          <p>Após a confirmação segura da ePay, os 30 livros serão desbloqueados na tua conta.</p>
          <p className="small-note">Cada livro permite até 3 downloads. O limite é independente para cada PDF.</p>
          <CheckoutButton />
        </div>
        <p><Link href="/catalogo">← Voltar ao catálogo</Link></p>
      </section>
    </main>
  </>;
}
