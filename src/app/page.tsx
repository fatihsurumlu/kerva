import Link from "next/link";
import { db } from "@/lib/db";
import { ProductGrid } from "@/components/ProductCard";

// Ana sayfa: karşılama alanı, kategoriler ve en yeni ürünler.
export default async function HomePage() {
  const [categories, products] = await Promise.all([
    db.category.findMany({ where: { parentId: null }, orderBy: { sortOrder: "asc" } }),
    db.product.findMany({
      where: { isActive: true, store: { status: "APPROVED" } },
      include: { store: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ]);

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-3xl bg-brand text-white px-8 py-12 flex flex-col gap-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Ne lazımsa burada.</h1>
        <p className="text-lg text-white/85 max-w-xl">
          Türkiye&apos;nin dört bir yanındaki satıcılardan binlerce ürün, güvenli ödeme ve kapına kadar teslimat.
        </p>
        <Link href="/satici-ol" className="self-start mt-2 h-12 px-6 inline-flex items-center rounded-xl bg-white text-brand font-semibold">
          Kerva&apos;da satış yap
        </Link>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">Kategoriler</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/kategori/${c.slug}`}
              className="h-20 rounded-2xl bg-white border border-line flex items-center justify-center font-semibold hover:border-brand hover:text-brand"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">Yeni eklenenler</h2>
        <ProductGrid products={products} />
      </section>
    </div>
  );
}
