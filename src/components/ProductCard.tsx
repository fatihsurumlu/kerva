import Link from "next/link";
import type { Prisma } from "@prisma/client";
import ProductImage from "./ProductImage";
import { formatPrice, discountPercent } from "@/lib/format";

// Kartın ihtiyaç duyduğu ürün alanları (mağaza adı dahil).
export type CardProduct = Prisma.ProductGetPayload<{ include: { store: { select: { name: true } } } }>;

export default function ProductCard({ product }: { product: CardProduct }) {
  const price = Number(product.price);
  const compare = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const discount = discountPercent(price, compare);

  return (
    <Link
      href={`/urun/${product.slug}`}
      className="group flex flex-col bg-white rounded-2xl border border-line overflow-hidden hover:shadow-lg transition-shadow"
    >
      <div className="relative">
        <ProductImage src={product.images[0]} title={product.title} className="w-full aspect-square" />
        {discount && (
          <span className="absolute top-3 left-3 rounded-lg bg-brand text-white text-xs font-bold px-2 py-1">
            %{discount} indirim
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <p className="text-xs text-muted">{product.store.name}</p>
        <p className="text-sm leading-snug line-clamp-2 group-hover:text-brand">
          {product.brand && <span className="font-semibold">{product.brand} </span>}
          {product.title}
        </p>
        <div className="mt-auto pt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold">{formatPrice(price)}</span>
          {compare && discount && <span className="text-sm text-muted line-through">{formatPrice(compare)}</span>}
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: CardProduct[] }) {
  if (products.length === 0) {
    return <p className="py-16 text-center text-muted">Burada henüz ürün yok.</p>;
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
