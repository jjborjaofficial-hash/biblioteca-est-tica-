import { prisma } from "@/lib/prisma";
export const BUNDLE_PRICE_MZN = 109;
export async function getCatalogue() {
  return prisma.book.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
}
