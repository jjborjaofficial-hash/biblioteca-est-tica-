import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const books = [
    { slug: "gratuito-01", title: "Livro gratuito 1", isFree: true, sortOrder: 1 },
    { slug: "gratuito-02", title: "Livro gratuito 2", isFree: true, sortOrder: 2 },
    ...Array.from({ length: 30 }, (_, index) => ({
      slug: `livro-${String(index + 1).padStart(2, "0")}`,
      title: `Livro ${String(index + 1).padStart(2, "0")}`,
      isFree: false,
      sortOrder: index + 3,
    })),
  ];
  for (const book of books) {
    await prisma.book.upsert({
      where: { slug: book.slug },
      update: { title: book.title, isFree: book.isFree, sortOrder: book.sortOrder },
      create: book,
    });
  }
}

main().finally(() => prisma.$disconnect());
