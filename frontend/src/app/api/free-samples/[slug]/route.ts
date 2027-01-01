import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FREE_SAMPLES: Record<string, string> = {
  "pai-rico-pai-pobre": "pai-rico-pai-pobre.pdf",
  "o-homem-mais-rico-da-babilonia": "o-homem-mais-rico-da-babilonia.pdf",
};

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const fileName = FREE_SAMPLES[slug];
  if (!fileName) {
    return NextResponse.json({ error: "PDF gratuito não encontrado." }, { status: 404 });
  }

  try {
    const filePath = path.join(process.cwd(), "private-samples", fileName);
    const pdf = await readFile(filePath);
    return new Response(new Uint8Array(pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="${fileName}"`,
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[free-samples] PDF gratuito indisponível", { slug, error });
    return NextResponse.json({ error: "Este PDF está temporariamente indisponível." }, { status: 503 });
  }
}
