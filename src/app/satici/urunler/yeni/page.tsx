import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireApprovedStore } from "@/lib/guards";
import { createProduct } from "@/app/actions/seller";
import ProductForm from "@/components/ProductForm";

export const metadata: Metadata = { title: "Yeni ürün" };

export default async function NewProductPage() {
  await requireApprovedStore("/satici/urunler/yeni");
  const categories = await db.category.findMany({
    where: { parentId: null },
    include: { children: { orderBy: { sortOrder: "asc" }, select: { id: true, name: true } } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="bg-white rounded-3xl border border-line p-6 sm:p-8">
      <h2 className="text-xl font-bold mb-4">Yeni ürün ekle</h2>
      <ProductForm action={createProduct} categories={categories} submitLabel="Ürünü Kaydet" />
    </div>
  );
}
