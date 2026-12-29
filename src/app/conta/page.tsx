import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export default async function AccountPage() {
  const user=await currentUser(); if(!user) redirect("/entrar");
  const [entitlements,orders]=await Promise.all([
    prisma.entitlement.findMany({where:{userId:user.id},include:{book:true},orderBy:{book:{sortOrder:"asc"}}}),
    prisma.order.findMany({where:{userId:user.id},orderBy:{createdAt:"desc"},take:5})
  ]);
  const free=await prisma.book.findMany({where:{isFree:true,active:true},orderBy:{sortOrder:"asc"}});
  return <><nav><Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link><form action="/api/auth/logout" method="post"><button>Terminar sessão</button></form></nav><main><h1>A minha conta</h1><p>{user.name} · {user.phone}</p><h2>Livros gratuitos</h2><ul>{free.map(b=><li key={b.id}><Link href={`/livro/${b.slug}`}>{b.title}</Link></li>)}</ul><h2>Livros adquiridos</h2>{entitlements.length? <ul>{entitlements.map(e=><li key={e.id}><Link href={`/livro/${e.book.slug}`}>{e.book.title}</Link></li>)}</ul>:<p>Ainda não tens o pacote completo. <Link href="/pagamento">Adquirir por 99 MT</Link>.</p>}<h2>Pagamentos</h2>{orders.length?<ul>{orders.map(o=><li key={o.id}>{o.reference} — {o.status==="PAID"?"Pago":o.status==="PENDING"?"Pendente":o.status}</li>)}</ul>:<p>Sem pagamentos registados.</p>}</main></>;
}
