import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { ProductGrid } from "@/components/ProductCard";
import { SortBar, Pagination } from "@/components/ListingControls";
import { PAGE_SIZE, SORT_OPTIONS, parsePage, parseSort, visibleProduct } from "@/lib/catalog";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sirala?: string; sayfa?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await db.category.findUnique({ where: { slug } });
  return { title: category ? category.name : "Kategori bulunamadı" };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const sort = parseSort(sp.sirala);
  const page = parsePage(sp.sayfa);

  const category = await db.category.findUnique({
    where: { slug },
    include: { children: { orderBy: { sortOrder: "asc" } }, parent: true },
  });
  if (!category) notFound();

  // Ana kategoride alt kategorilerin ürünleri de listelenir.
  const categoryIds = [category.id, ...category.children.map((c) => c.id)];
  const where = { ...visibleProduct, categoryId: { in: categoryIds } };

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
      <nav className="text-sm text-muted flex gap-2" aria-label="Konum">
        <Link href="/" className="hover:text-ink">Ana sayfa</Link>
        {category.parent && (
          <>
            <span>/</span>
            <Link href={`/kategori/${category.parent.slug}`} className="hover:text-ink">{category.parent.name}</Link>
          </>
        )}
        <span>/</span>
        <span className="text-ink">{category.name}</span>
      </nav>

      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-extrabold">{category.name}</h1>
        <p className="text-sm text-muted">{total} ürün</p>
      </div>

      {category.children.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {category.children.map((c) => (
            <Link key={c.id} href={`/kategori/${c.slug}`} className="h-10 px-4 inline-flex items-center rounded-full bg-brand-soft text-brand text-sm font-semibold hover:bg-brand hover:text-white">
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <SortBar basePath={`/kategori/${slug}`} sort={sort} />
      <ProductGrid products={products} />
      <Pagination
        basePath={`/kategori/${slug}`}
        page={page}
        totalPages={Math.ceil(total / PAGE_SIZE)}
        params={{ sirala: sp.sirala }}
      />
    </div>
  );
}
