import Link from "next/link";
import { redirect } from "next/navigation";
import { getBackendAccount } from "@/lib/backend-api";
import { BrandMark } from "@/components/brand-mark";
import { PaymentStatusRefresh } from "@/components/payment-status-refresh";

export const dynamic = "force-dynamic";

function DownloadAction({ slug, title, hasFile, remaining }: { slug: string; title: string; hasFile: boolean; remaining?: number }) {
  if (!hasFile) return <span className="download-unavailable" aria-label="PDF ainda não disponível">Indisponível</span>;
  if (remaining === 0) return <span className="download-exhausted" aria-label="Limite de downloads atingido">Limite atingido</span>;
  return <a className="download-action" href={`/api/downloads/${encodeURIComponent(slug)}`} aria-label={`Descarregar ${title}`} title="Descarregar PDF">
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.75v11.5m0 0 4.25-4.25M12 15.25l-4.25-4.25M4.75 17.25v2A1.5 1.5 0 0 0 6.25 20.75h11.5a1.5 1.5 0 0 0 1.5-1.5v-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
  </a>;
}

export default async function AccountPage() {
  const account = await getBackendAccount();
  if (!account) redirect("/entrar");
  const { user, entitlements, orders, freeBooks: free, downloads } = account;
  const paidBooks = entitlements.filter(item => !item.book.isFree);
  const usedByBook = new Map(downloads.map(item => [item.bookId, item.count]));

  return <>
    <nav><BrandMark /><Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link><form action="/api/auth/logout" method="post"><button>Terminar sessão</button></form></nav>
    <main>
      <section className="panel"><span className="eyebrow" style={{ background: "#efedff", color: "#5146e5" }}>Área pessoal</span><h1>A tua biblioteca</h1><p>Bem-vindo(a), {user.name}. Aqui encontras os teus livros e o histórico de pagamentos.</p></section>
      <section>
        <div className="section-heading"><div><h2>Os teus livros gratuitos</h2><p>Disponíveis na tua conta.</p></div></div>
        {free.length ? <div className="account-book-list">{free.map(book => <article className="account-book-row" key={book.id}>
          <div className="account-book-info"><span className="account-book-type">GRATUITO</span><h3>{book.title}</h3></div>
          <a className="download-action" href={book.downloadUrl || "/registar#free-downloads"} download={book.downloadUrl ? true : undefined} aria-label={`Descarregar ${book.title}`} title="Descarregar PDF"><span aria-hidden="true">↓</span></a>
        </article>)}</div> : <div className="panel"><p>Os livros gratuitos serão apresentados aqui.</p></div>}
      </section>
      <section>
        <div className="section-heading"><div><h2>Pacote completo</h2><p>{paidBooks.length ? `${paidBooks.length} livros desbloqueados` : "Ainda não adquiriste o conjunto de 30 livros."}</p></div></div>
        {paidBooks.length ? <div className="account-book-list">{paidBooks.map(item => {
          const used = usedByBook.get(item.book.id) ?? 0;
          const remaining = Math.max(0, 3 - used);
          return <article className="account-book-row" key={item.book.id}>
            <div className="account-book-info"><span className="account-book-type paid">INCLUÍDO NO PACOTE</span><h3>{item.book.title}</h3><p>{remaining} de 3 downloads disponíveis</p></div>
            <DownloadAction slug={item.book.slug} title={item.book.title} hasFile={item.book.hasFile} remaining={remaining} />
          </article>;
        })}</div> : <div className="panel"><p>Um pagamento de 99 MT desbloqueia os 30 PDFs. Cada livro tem até 3 downloads individuais.</p><Link className="button" href="/pagamento">Desbloquear os 30 livros · 99 MT</Link></div>}
      </section>
      <section className="panel"><h2>Histórico de pagamentos</h2>{orders.some(order => order.status === "PENDING" && order.providerTransactionId) ? <PaymentStatusRefresh /> : null}{orders.length ? <ul>{orders.map(order => <li key={order.id}>{order.reference} — {order.status === "PAID" ? "Pago" : order.status === "PENDING" ? "Pendente" : order.status}</li>)}</ul> : <p>Ainda não existem pagamentos registados.</p>}</section>
    </main>
    <footer>Biblioteca Digital · A tua leitura acompanha-te.</footer>
  </>;
}
