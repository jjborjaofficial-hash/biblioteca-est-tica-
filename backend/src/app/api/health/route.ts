import { NextResponse } from "next/server";
import { checkS3BookStorage } from "@/lib/book-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const storage = await checkS3BookStorage();
  return NextResponse.json(
    {
      ok: true,
      service: "biblioteca-api",
      storage,
      timestamp: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
