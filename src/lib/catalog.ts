import type { Prisma } from "@prisma/client";

// Kategori ve arama sayfalarında ortak kullanılan sıralama ve sayfalama ayarları.

export const PAGE_SIZE = 24;

export const SORT_OPTIONS = {
  yeni: { label: "En yeniler", orderBy: { createdAt: "desc" } },
  "fiyat-artan": { label: "Fiyat (artan)", orderBy: { price: "asc" } },
  "fiyat-azalan": { label: "Fiyat (azalan)", orderBy: { price: "desc" } },
} satisfies Record<string, { label: string; orderBy: Prisma.ProductOrderByWithRelationInput }>;

export type SortKey = keyof typeof SORT_OPTIONS;

export function parseSort(value: string | undefined): SortKey {
  return value && value in SORT_OPTIONS ? (value as SortKey) : "yeni";
}

export function parsePage(value: string | undefined): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : 1;
}

// Sadece satışta olan ürünler: aktif ve mağazası onaylı.
export const visibleProduct: Prisma.ProductWhereInput = {
  isActive: true,
  store: { status: "APPROVED" },
};
