import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireApprovedStore } from "@/lib/guards";
import { updateProduct } from "@/app/actions/seller";
import ProductForm from "@/components/ProductForm";

export const metadata: Metadata = { title: "Ürünü düzenle" };

type Props = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  const { store } = await requireApprovedStore(`/satici/urunler/${id}`);

  const product = await db.product.findFirst({ where: { id, storeId: store.id } }); // sadece kendi ürünü
  if (!product) notFound();

  const categories = await db.category.findMany({
    where: { parentId: null },
    include: { children: { orderBy: { sortOrder: "asc" }, select: { id: true, name: true } } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="bg-white rounded-3xl border border-line p-6 sm:p-8">
      <h2 className="text-xl font-bold mb-4">Ürünü düzenle</h2>
      <ProductForm
        action={updateProduct.bind(null, product.id)}
        categories={categories}
        submitLabel="Değişiklikleri Kaydet"
        defaults={{
          title: product.title,
          brand: product.brand ?? "",
          categoryId: product.categoryId,
          description: product.description,
          price: product.price.toString().replace(".", ","),
          compareAtPrice: product.compareAtPrice ? product.compareAtPrice.toString().replace(".", ",") : "",
          stock: String(product.stock),
          images: product.images.join("\n"),
        }}
      />
    </div>
  );
}
