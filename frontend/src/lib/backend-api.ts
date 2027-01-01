import { headers } from "next/headers";
import { presentBook, presentBooks } from "@/lib/book-presentation";

function backendUrl() {
  const configured = process.env.BACKEND_URL;
  if (!configured) throw new Error("BACKEND_URL não está configurado no frontend.");
  return configured.replace(/\/$/, "");
}

async function get<T>(path: string): Promise<T | null> {
  const incoming = await headers();
  const cookie = incoming.get("cookie") || "";
  const response = await fetch(`${backendUrl()}${path}`, {
    headers: { accept: "application/json", cookie },
    cache: "no-store",
  });
  if (!response.ok) return null;
  return response.json() as Promise<T>;
}

export async function getBackendUser() {
  const result = await get<{ user: { id: string; name: string; phone: string } | null }>("/api/auth/me");
  return result?.user ?? null;
}

export async function getBackendBooks() {
  const result = await get<{ books: Array<{ id: string; slug: string; title: string; description: string; isFree: boolean }> }>("/api/books");
  return presentBooks(result?.books ?? []);
}

export async function getBackendBook(slug: string) {
  const result = await get<{
    book: { id: string; slug: string; title: string; description: string; isFree: boolean; hasFile: boolean };
    user: { id: string; name: string; phone: string } | null;
    allowed: boolean;
    downloadsUsed: number;
    downloadsRemaining: number;
  }>(`/api/books/${encodeURIComponent(slug)}`);
  return result ? { ...result, book: presentBook(result.book) } : null;
}

export async function getBackendAccount() {
  const result = await get<{
    user: { id: string; name: string; phone: string };
    entitlements: Array<{ book: { id: string; slug: string; title: string; description: string; isFree: boolean; hasFile: boolean } }>;
    orders: Array<{ id: string; reference: string; status: string; amountMzn: number; providerTransactionId: string | null }>;
    freeBooks: Array<{ id: string; slug: string; title: string; description: string; isFree: boolean; hasFile: boolean }>;
    downloads: Array<{ bookId: string; count: number }>;
  }>("/api/account");
  return result ? {
    ...result,
    entitlements: result.entitlements.map(item => ({ ...item, book: presentBook(item.book) })),
    freeBooks: presentBooks(result.freeBooks),
  } : null;
}
