import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Inicia sessão." }, { status: 401 });

  const { slug } = await params;
  const book = await prisma.book.findUnique({ where: { slug, active: true } });
  if (!book) return NextResponse.json({ error: "Livro não encontrado." }, { status: 404 });

  if (!book.isFree) {
    const access = await prisma.entitlement.findUnique({
      where: { userId_bookId: { userId: user.id, bookId: book.id } },
    });
    if (!access) return NextResponse.json({ error: "Este livro não está incluído na tua conta." }, { status: 403 });
  }

  if (!book.fileKey) {
    return NextResponse.json({ error: "O PDF deste livro ainda não foi disponibilizado." }, { status: 404 });
  }

  const root = path.resolve(process.env.BOOK_FILES_DIR || "private-books");
  const filePath = path.resolve(root, book.fileKey);
  if (!filePath.startsWith(root + path.sep)) {
    return NextResponse.json({ error: "Caminho inválido." }, { status: 400 });
  }

  let data: Buffer;
  try {
    data = await readFile(filePath);
  } catch {
    return NextResponse.json({ error: "Ficheiro temporariamente indisponível." }, { status: 404 });
  }

  try {
    await prisma.$transaction(async tx => {
      await tx.downloadGrant.upsert({
        where: { userId_bookId: { userId: user.id, bookId: book.id } },
        create: { userId: user.id, bookId: book.id, count: 0 },
        update: {},
      });

      // UPDATE condicional atómico: dois pedidos simultâneos não ultrapassam o limite.
      const incremented = await tx.downloadGrant.updateMany({
        where: { userId: user.id, bookId: book.id, count: { lt: 3 } },
        data: { count: { increment: 1 } },
      });
      if (incremented.count !== 1) throw new Error("DOWNLOAD_LIMIT");
    });
  } catch (error) {
    if (error instanceof Error && error.message === "DOWNLOAD_LIMIT") {
      return NextResponse.json({ error: "Atingiste o limite de três downloads deste livro." }, { status: 429 });
    }
    throw error;
  }

  return new Response(new Uint8Array(data), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${book.slug}.pdf"`,
      "cache-control": "private, no-store",
    },
  });
}
