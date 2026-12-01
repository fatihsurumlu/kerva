import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import ProductImage from "@/components/ProductImage";
import { formatPrice, discountPercent } from "@/lib/format";
import { visibleProduct } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

async function getProduct(slug: string) {
  return db.product.findFirst({
    where: { slug, ...visibleProduct },
    include: { store: true, category: { include: { parent: true } } },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Ürün bulunamadı" };
  return { title: product.title, description: product.description.slice(0, 160) };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const price = Number(product.price);
  const compare = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const discount = discountPercent(price, compare);
  const { category } = product;

  return (
    <div className="flex flex-col gap-6">
      <nav className="text-sm text-muted flex flex-wrap gap-2" aria-label="Konum">
        <Link href="/" className="hover:text-ink">Ana sayfa</Link>
        {category.parent && (
          <>
            <span>/</span>
            <Link href={`/kategori/${category.parent.slug}`} className="hover:text-ink">{category.parent.name}</Link>
          </>
        )}
        <span>/</span>
        <Link href={`/kategori/${category.slug}`} className="hover:text-ink">{category.name}</Link>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 bg-white rounded-3xl border border-line p-6">
        <ProductImage src={product.images[0]} title={product.title} className="w-full aspect-square rounded-2xl" />

        <div className="flex flex-col gap-4">
          <div>
            {product.brand && <p className="text-sm font-semibold text-brand">{product.brand}</p>}
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">{product.title}</h1>
            <p className="text-sm text-muted mt-2">
              Satıcı: <span className="font-semibold text-ink">{product.store.name}</span>
            </p>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">{formatPrice(price)}</span>
            {compare && discount && (
              <>
                <span className="text-lg text-muted line-through">{formatPrice(compare)}</span>
                <span className="rounded-lg bg-brand-soft text-brand text-sm font-bold px-2 py-1">%{discount}</span>
              </>
            )}
          </div>

          <p className={`text-sm font-semibold ${product.stock > 0 ? "text-green-700" : "text-red-700"}`}>
            {product.stock > 0 ? (product.stock < 10 ? `Son ${product.stock} ürün!` : "Stokta var") : "Tükendi"}
          </p>

          {/* Sepete ekleme Aşama 2'de bağlanacak */}
          <button
            disabled
            className="h-14 rounded-2xl bg-brand text-white text-lg font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Sepete Ekle (yakında)
          </button>

          <div className="border-t border-line pt-4">
            <h2 className="font-bold mb-2">Ürün açıklaması</h2>
            <p className="text-sm leading-relaxed whitespace-pre-line text-muted">{product.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
