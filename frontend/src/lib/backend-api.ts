import { headers } from "next/headers";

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
  return result?.books ?? [];
}

export async function getBackendBook(slug: string) {
  return get<{
    book: { id: string; slug: string; title: string; description: string; isFree: boolean; hasFile: boolean };
    user: { id: string; name: string; phone: string } | null;
    allowed: boolean;
    downloadsUsed: number;
    downloadsRemaining: number;
  }>(`/api/books/${encodeURIComponent(slug)}`);
}

export async function getBackendAccount() {
  return get<{
    user: { id: string; name: string; phone: string };
    entitlements: Array<{ book: { id: string; slug: string; title: string; description: string; isFree: boolean; hasFile: boolean } }>;
    orders: Array<{ id: string; reference: string; status: string; amountMzn: number; providerTransactionId: string | null }>;
    freeBooks: Array<{ id: string; slug: string; title: string; description: string; isFree: boolean; hasFile: boolean }>;
    downloads: Array<{ bookId: string; count: number }>;
  }>("/api/account");
}
