import { PrismaClient } from "@prisma/client";
import catalogue from "../livros/catalogo.json";

const prisma = new PrismaClient();

async function main() {
  const books = [
    ...catalogue.free.map((book, index) => ({
      ...book,
      isFree: true,
      sortOrder: index + 1,
    })),
    ...catalogue.paid.map((book, index) => ({
      ...book,
      isFree: false,
      sortOrder: catalogue.free.length + index + 1,
    })),
  ];

  for (const book of books) {
    await prisma.book.upsert({
      where: { slug: book.slug },
      update: {
        title: book.title,
        description: book.description,
        isFree: book.isFree,
        sortOrder: book.sortOrder,
        fileKey: book.fileKey,
      },
      create: book,
    });
  }

  console.log(`Catálogo sincronizado: ${catalogue.free.length} gratuitos + ${catalogue.paid.length} pagos.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async error => {
    console.error("Erro ao sincronizar catálogo:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
