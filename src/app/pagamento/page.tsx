import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { CheckoutButton } from "@/components/checkout-button";
export const dynamic = "force-dynamic";
export default async function PaymentPage() { const user=await currentUser(); if(!user) redirect("/entrar?next=/pagamento"); return <><nav><Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link><Link href="/conta">A minha conta</Link></nav><main><h1>Pacote completo</h1><p>Pagamento único de 99 MT. O acesso será concedido apenas depois da confirmação segura da ePay.</p><CheckoutButton /></main></>; }
