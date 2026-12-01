import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ProductGrid } from "@/components/ProductCard";
import { SortBar, Pagination } from "@/components/ListingControls";
import { PAGE_SIZE, SORT_OPTIONS, parsePage, parseSort, visibleProduct } from "@/lib/catalog";

type Props = { searchParams: Promise<{ q?: string; sirala?: string; sayfa?: string }> };

export const metadata: Metadata = { title: "Arama" };

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const sort = parseSort(sp.sirala);
  const page = parsePage(sp.sayfa);

  if (!q) {
    return <p className="py-16 text-center text-muted">Aramak istediğin ürünü yukarıdaki kutuya yaz.</p>;
  }

  // Basit arama: başlık, marka, açıklama veya kategori adında geçen ürünler.
  // İleride ürün sayısı artınca PostgreSQL tam metin araması veya Meilisearch'e geçeceğiz.
  const contains = { contains: q, mode: "insensitive" as const };
  const where: Prisma.ProductWhereInput = {
    ...visibleProduct,
    OR: [{ title: contains }, { brand: contains }, { description: contains }, { category: { name: contains } }],
  };

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      include: { store: { select: { name: true } } },
      orderBy: SORT_OPTIONS[sort].orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db.product.count({ where }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold">&ldquo;{q}&rdquo; için sonuçlar</h1>
        <p className="text-sm text-muted mt-1">{total} ürün bulundu</p>
      </div>
      <SortBar basePath="/ara" sort={sort} extra={{ q }} />
      <ProductGrid products={products} />
      <Pagination basePath="/ara" page={page} totalPages={Math.ceil(total / PAGE_SIZE)} params={{ q, sirala: sp.sirala }} />
    </div>
  );
}
