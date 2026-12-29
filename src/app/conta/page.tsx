import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BrandMark } from "@/components/brand-mark";
import { PaymentStatusRefresh } from "@/components/payment-status-refresh";
export const dynamic = "force-dynamic";
export default async function AccountPage() {
  const user=await currentUser(); if(!user) redirect("/entrar");
  const [entitlements,orders,free]=await Promise.all([
    prisma.entitlement.findMany({where:{userId:user.id},include:{book:true},orderBy:{book:{sortOrder:"asc"}}}),
    prisma.order.findMany({where:{userId:user.id},orderBy:{createdAt:"desc"},take:5}),
    prisma.book.findMany({where:{isFree:true,active:true},orderBy:{sortOrder:"asc"}})
  ]);
  const paidBooks=entitlements.filter(item=>!item.book.isFree);
  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link><form action="/api/auth/logout" method="post"><button>Terminar sessão</button></form></nav>
    <main>
      <section className="panel">
        <span className="eyebrow" style={{background:"#efedff",color:"#5146e5"}}>Área pessoal</span>
        <h1>A tua biblioteca</h1><p>Bem-vindo(a), {user.name}. Aqui encontras os teus livros e o histórico de pagamentos.</p>
      </section>
      <section><div className="section-heading"><div><h2>Os teus livros gratuitos</h2><p>Disponíveis na tua conta.</p></div></div>
        <div className="book-list">{free.map((book,index)=><article className="book" key={book.id}><div className="book-cover">Leitura livre · 0{index+1}</div><h3>{book.title}</h3><Link href={`/livro/${book.slug}`}>Abrir livro →</Link></article>)}</div>
      </section>
      <section><div className="section-heading"><div><h2>Pacote completo</h2><p>{paidBooks.length ? `${paidBooks.length} livros desbloqueados` : "Ainda não adquiriste o conjunto de 30 livros."}</p></div></div>
        {paidBooks.length ? <div className="book-list">{paidBooks.map((item,index)=><article className="book" key={item.id}><div className="book-cover">Colecção · {String(index+1).padStart(2,"0")}</div><h3>{item.book.title}</h3><Link href={`/livro/${item.book.slug}`}>Ver downloads →</Link></article>)}</div> : <div className="panel"><p>Um pagamento de 99 MT desbloqueia os 30 PDFs. Cada livro tem até 3 downloads individuais.</p><Link className="button" href="/pagamento">Desbloquear os 30 livros · 99 MT</Link></div>}
      </section>
      <section className="panel"><h2>Histórico de pagamentos</h2>{orders.some(order=>order.status==="PENDING" && order.providerTransactionId) ? <PaymentStatusRefresh /> : null}{orders.length ? <ul>{orders.map(order=><li key={order.id}>{order.reference} — {order.status==="PAID"?"Pago":order.status==="PENDING"?"Pendente":order.status}</li>)}</ul> : <p>Ainda não existem pagamentos registados.</p>}</section>
    </main>
    <footer>Biblioteca Digital · A tua leitura acompanha-te.</footer>
  </>;
}