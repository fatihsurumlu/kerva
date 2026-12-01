import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireApprovedStore } from "@/lib/guards";
import { formatPrice } from "@/lib/format";
import { toggleProductActive } from "@/app/actions/seller";
import ProductImage from "@/components/ProductImage";

export const metadata: Metadata = { title: "Ürünlerim" };

export default async function SellerProductsPage() {
  const { store } = await requireApprovedStore("/satici/urunler");
  const products = await db.product.findMany({
    where: { storeId: store.id },
    include: { category: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-muted">{products.length} ürün</p>
        <Link href="/satici/urunler/yeni" className="h-11 px-5 inline-flex items-center rounded-xl bg-brand text-white font-semibold hover:bg-brand-dark">
          + Yeni ürün
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="py-12 text-center text-muted">Henüz ürün eklemedin. İlk ürününü ekleyerek satışa başla.</p>
      ) : (
        <ul className="bg-white rounded-2xl border border-line divide-y divide-line">
          {products.map((p) => (
            <li key={p.id} className="p-4 flex flex-wrap items-center gap-4">
              <ProductImage src={p.images[0]} title={p.title} className="w-16 h-16 rounded-xl shrink-0" />
              <div className="flex-1 min-w-48">
                <Link href={`/satici/urunler/${p.id}`} className="font-medium hover:text-brand">
                  {p.title}
                </Link>
                <p className="text-sm text-muted">{p.category.name}</p>
              </div>
              <span className="font-semibold w-28">{formatPrice(p.price)}</span>
              <span className={`text-sm w-24 ${p.stock === 0 ? "text-red-700 font-semibold" : "text-muted"}`}>
                {p.stock === 0 ? "Tükendi" : `${p.stock} adet`}
              </span>
              <span className={`text-xs font-semibold rounded-lg px-2 py-1 ${p.isActive ? "bg-green-50 text-green-800" : "bg-gray-100 text-gray-700"}`}>
                {p.isActive ? "Satışta" : "Satışta değil"}
              </span>
              <div className="flex gap-2">
                <Link href={`/satici/urunler/${p.id}`} className="h-10 px-4 inline-flex items-center rounded-xl border border-line text-sm font-semibold hover:bg-page">
                  Düzenle
                </Link>
                <form action={toggleProductActive.bind(null, p.id)}>
                  <button className="h-10 px-4 rounded-xl border border-line text-sm font-semibold hover:bg-page">
                    {p.isActive ? "Satıştan kaldır" : "Satışa aç"}
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
