import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { formatPrice } from "@/lib/format";
import { toggleProductModeration } from "@/app/actions/admin";

export const metadata: Metadata = { title: "Ürünler" };

type Props = { searchParams: Promise<{ q?: string }> };

export default async function AdminProductsPage({ searchParams }: Props) {
  await requireAdmin("/yonetim/urunler");
  const { q = "" } = await searchParams;
  const term = q.trim().slice(0, 100);

  const products = await db.product.findMany({
    where: term ? { title: { contains: term, mode: "insensitive" } } : {},
    include: { store: { select: { name: true } }, category: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="flex flex-col gap-4">
      <form className="flex gap-2" action="/yonetim/urunler">
        <label htmlFor="q" className="sr-only">Ürün ara</label>
        <input id="q" name="q" defaultValue={term} placeholder="Ürün adı ara" className="h-11 rounded-xl border border-line px-4 bg-white w-72" />
        <button className="h-11 px-5 rounded-xl border border-line font-semibold hover:bg-page">Ara</button>
      </form>

      {products.length === 0 ? (
        <p className="py-12 text-center text-muted">Ürün bulunamadı.</p>
      ) : (
        <ul className="bg-white rounded-2xl border border-line divide-y divide-line">
          {products.map((p) => (
            <li key={p.id} className="p-4 flex flex-wrap items-center gap-x-6 gap-y-2">
              <div className="flex-1 min-w-56">
                <Link href={`/urun/${p.slug}`} className="font-medium hover:text-brand">{p.title}</Link>
                <p className="text-sm text-muted">{p.store.name} · {p.category.name}</p>
              </div>
              <span className="font-semibold w-28">{formatPrice(p.price)}</span>
              <span className="text-sm text-muted w-20">Stok: {p.stock}</span>
              <span className={`text-xs font-semibold rounded-lg px-2 py-1 ${p.isActive ? "bg-green-50 text-green-800" : "bg-gray-100 text-gray-700"}`}>
                {p.isActive ? "Satışta" : "Kaldırıldı"}
              </span>
              <form action={toggleProductModeration.bind(null, p.id)}>
                <button className="h-10 px-4 rounded-xl border border-line text-sm font-semibold hover:bg-page">
                  {p.isActive ? "Satıştan kaldır" : "Tekrar yayınla"}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
