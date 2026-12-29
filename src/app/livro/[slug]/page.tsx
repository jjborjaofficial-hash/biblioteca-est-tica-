import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
export const dynamic = "force-dynamic";

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [book, user] = await Promise.all([
    prisma.book.findUnique({ where: { slug, active: true } }),
    currentUser(),
  ]);
  if (!book) notFound();
  let allowed = book.isFree;
  if (user && !allowed) {
    const entitlement = await prisma.entitlement.findUnique({ where: { userId_bookId: { userId: user.id, bookId: book.id } } });
    allowed = Boolean(entitlement);
  }
  return <><nav><Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link></nav><main>
    <h1>{book.title}</h1><p>{book.description}</p>
    {!user && <p>Para consultar ou descarregar, <Link href="/entrar">entra</Link> ou <Link href="/registar">cria uma conta</Link>.</p>}
    {user && allowed && <><p>Este livro está disponível na tua conta.</p><a href={`/api/downloads/${book.slug}`}>Descarregar PDF</a></>}
    {user && !allowed && <p>Este livro faz parte do pacote completo. <Link href="/pagamento">Adquirir por 99 MT</Link>.</p>}
  </main></>;
}
