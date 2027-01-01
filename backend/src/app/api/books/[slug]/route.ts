import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isBookStorageConfigured } from "@/lib/book-storage";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [book, user] = await Promise.all([
    prisma.book.findUnique({ where: { slug, active: true }, select: { id: true, slug: true, title: true, description: true, isFree: true, fileKey: true } }),
    currentUser(),
  ]);
  if (!book) return NextResponse.json({ error: "Livro não encontrado." }, { status: 404 });
  let allowed = book.isFree;
  if (user && !allowed) {
    const entitlement = await prisma.entitlement.findUnique({ where: { userId_bookId: { userId: user.id, bookId: book.id } }, select: { id: true } });
    allowed = Boolean(entitlement);
  }
  const grant = user && allowed
    ? await prisma.downloadGrant.findUnique({ where: { userId_bookId: { userId: user.id, bookId: book.id } }, select: { count: true } })
    : null;
  return NextResponse.json({
    book: {
      id: book.id, slug: book.slug, title: book.title, description: book.description,
      isFree: book.isFree, hasFile: Boolean(book.fileKey) && isBookStorageConfigured(),
    },
    user, allowed, downloadsUsed: grant?.count ?? 0,
    downloadsRemaining: Math.max(0, 3 - (grant?.count ?? 0)),
  }, { headers: { "cache-control": "private, no-store" } });
}
