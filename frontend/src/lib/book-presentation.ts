export type BookPresentation = {
  title: string;
  coverUrl: string;
  downloadUrl?: string;
  downloadFileName?: string;
};

export const BOOK_PRESENTATION: Record<string, BookPresentation> = {
  "gratuito-01": {
    title: "Pai Rico, Pai Pobre — Edição de 20 anos atualizada e ampliada: O que os ricos ensinam a seus filhos sobre dinheiro",
    coverUrl: "/images/capas/pai-rico-pai-pobre.webp",
    downloadUrl: "/api/free-samples/pai-rico-pai-pobre",
  },
  "gratuito-02": {
    title: "O Homem Mais Rico da Babilónia",
    coverUrl: "/images/capas/o-homem-mais-rico-da-babilonia.webp",
    downloadUrl: "/api/free-samples/o-homem-mais-rico-da-babilonia",
  },
  "livro-01": { title: "A Arte de Pensar Claramente — Rolf Dobelli", coverUrl: "/images/capas/a-arte-de-pensar-claramente.webp" },
  "livro-02": { title: "Como Convencer as Pessoas a Fazer o que Você Quer — Susan M. Weinschenk", coverUrl: "/images/capas/como-convencer-as-pessoas-a-fazer-o-que-voce-quer.webp" },
  "livro-03": { title: "Como Ter Coragem, Serenidade e Confiança — Paramhansa Yogananda", coverUrl: "/images/capas/como-ter-coragem-serenidade-e-confianca.webp" },
  "livro-04": { title: "Mais Esperto que o Diabo — Napoleon Hill", coverUrl: "/images/capas/mais-esperto-que-o-diabo.webp" },
  "livro-05": { title: "O Poder da Ação — Paulo Vieira", coverUrl: "/images/capas/o-poder-da-acao.webp" },
  "livro-06": { title: "O Herói e o Fora da Lei — Margaret Mark e Carol S. Pearson", coverUrl: "/images/capas/o-heroi-e-o-fora-da-lei.webp" },
  "livro-07": { title: "Os Seis Pilares da Autoestima — Nathaniel Branden", coverUrl: "/images/capas/os-seis-pilares-da-autoestima.webp" },
  "livro-08": { title: "Os 5 Elementos do Pensamento Eficaz", coverUrl: "/images/capas/os-5-elementos-do-pensamento-eficaz.webp" },
  "livro-09": { title: "Palavras Mágicas — O que Dizer e Como Dizer para Conquistar — Jonah Berger e Bruno Fiuza", coverUrl: "/images/capas/palavras-magicas.webp" },
  "livro-10": { title: "Quem Pensa Enriquece — Napoleon Hill", coverUrl: "/images/capas/quem-pensa-enriquece.webp" },
  "livro-11": { title: "A Arte de Escrever — Arthur Schopenhauer", coverUrl: "/images/capas/a-arte-de-escrever.webp" },
  "livro-12": { title: "Sapiens: Uma Breve História da Humanidade — Yuval Noah Harari", coverUrl: "/images/capas/sapiens.webp" },
  "livro-13": { title: "Seja Foda — Caio Carneiro", coverUrl: "/images/capas/seja-foda.webp" },
  "livro-14": { title: "Truques da Escrita — Howard S. Becker", coverUrl: "/images/capas/truques-da-escrita.webp" },
  "livro-15": { title: "Técnicas de Conversação para Principiantes: Como Agradar, Discutir e se Defender", coverUrl: "/images/capas/tecnicas-de-conversacao-para-principiantes.webp" },
  "livro-16": { title: "Verbal Judo: The Gentle Art of Persuasion", coverUrl: "/images/capas/verbal-judo.webp" },
  "livro-17": { title: "1984 — George Orwell", coverUrl: "/images/capas/1984.webp" },
  "livro-18": { title: "A Revolução dos Bichos — George Orwell", coverUrl: "/images/capas/a-revolucao-dos-bichos.webp" },
};

export const FREE_SAMPLE_BOOKS = [
  {
    slug: "gratuito-01",
    title: BOOK_PRESENTATION["gratuito-01"].title,
    coverUrl: BOOK_PRESENTATION["gratuito-01"].coverUrl,
    downloadUrl: BOOK_PRESENTATION["gratuito-01"].downloadUrl!,
    downloadFileName: "pai-rico-pai-pobre.pdf",
  },
  {
    slug: "gratuito-02",
    title: BOOK_PRESENTATION["gratuito-02"].title,
    coverUrl: BOOK_PRESENTATION["gratuito-02"].coverUrl,
    downloadUrl: BOOK_PRESENTATION["gratuito-02"].downloadUrl!,
    downloadFileName: "o-homem-mais-rico-da-babilonia.pdf",
  },
];

export function presentBook<T extends { slug: string; title: string }>(book: T) {
  const presentation = BOOK_PRESENTATION[book.slug];
  return presentation ? { ...book, ...presentation } : { ...book, coverUrl: null, downloadUrl: undefined };
}

export function presentBooks<T extends { slug: string; title: string }>(books: T[]) {
  return books.map(presentBook);
}
