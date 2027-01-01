import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isBookStorageConfigured } from "@/lib/book-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Inicia sessão." }, { status: 401 });

  const [entitlements, orders, freeBooks, downloadGrants] = await Promise.all([
    prisma.entitlement.findMany({
      where: { userId: user.id },
      include: { book: { select: { id: true, slug: true, title: true, description: true, isFree: true, sortOrder: true, fileKey: true } } },
      orderBy: { book: { sortOrder: "asc" } },
    }),
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, reference: true, status: true, amountMzn: true, createdAt: true, providerTransactionId: true },
    }),
    prisma.book.findMany({
      where: { isFree: true, active: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, slug: true, title: true, description: true, isFree: true, sortOrder: true, fileKey: true },
    }),
    prisma.downloadGrant.findMany({ where: { userId: user.id }, select: { bookId: true, count: true } }),
  ]);

  const storageReady = isBookStorageConfigured();
  const safeBook = (book: { fileKey: string | null; [key: string]: unknown }) => {
    const { fileKey, ...publicBook } = book;
    return { ...publicBook, hasFile: Boolean(fileKey) && storageReady };
  };

  return NextResponse.json({
    user,
    entitlements: entitlements.map(item => ({ book: safeBook(item.book) })),
    orders,
    freeBooks: freeBooks.map(safeBook),
    downloads: downloadGrants,
  }, { headers: { "cache-control": "private, no-store" } });
}
