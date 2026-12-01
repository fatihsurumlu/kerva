"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireApprovedStore } from "@/lib/guards";
import { slugify } from "@/lib/slug";
import { CARGO_COMPANIES } from "@/lib/cargo";
import { isHttpsUrl, parseDecimal } from "@/lib/validators";

export type ProductFormState = { error?: string } | undefined;
export type ShipFormState = { error?: string } | undefined;

// ---------- Ürün formu ----------

async function readProductForm(formData: FormData) {
  const text = (k: string) => String(formData.get(k) ?? "").trim();

  const title = text("title");
  const brand = text("brand");
  const categoryId = text("categoryId");
  const description = text("description");
  const price = parseDecimal(formData.get("price"));
  const compareRaw = text("compareAtPrice");
  const compareAtPrice = compareRaw === "" ? null : parseDecimal(compareRaw);
  const stock = Number(text("stock"));
  const images = text("images")
    .split(/\s+/)
    .filter(Boolean);

  if (title.length < 5 || title.length > 150) return { error: "Ürün adı 5-150 karakter olmalı" };
  if (brand.length > 60) return { error: "Marka en fazla 60 karakter olabilir" };
  if (description.length < 20 || description.length > 5000) return { error: "Açıklama 20-5000 karakter olmalı" };
  if (!Number.isFinite(price) || price <= 0 || price > 10_000_000) return { error: "Geçerli bir satış fiyatı gir" };
  if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= price)) {
    return { error: "İndirim öncesi fiyat, satış fiyatından büyük olmalı (ya da boş bırak)" };
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) return { error: "Stok 0 veya daha büyük bir tam sayı olmalı" };
  if (images.length > 8) return { error: "En fazla 8 görsel ekleyebilirsin" };
  if (images.some((u) => !isHttpsUrl(u))) return { error: "Görsel adresleri https:// ile başlamalı" };

  const category = await db.category.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!category) return { error: "Bir kategori seç" };

  return {
    data: {
      title,
      brand: brand || null,
      categoryId,
      description,
      price: Math.round(price * 100) / 100,
      compareAtPrice: compareAtPrice === null ? null : Math.round(compareAtPrice * 100) / 100,
      stock,
      images,
    },
  };
}

// Adres kısmı: başlıktan türetilir, sonuna rastgele ek getirerek benzersiz yapılır.
function makeProductSlug(title: string) {
  return `${slugify(title).slice(0, 60) || "urun"}-${randomBytes(3).toString("hex")}`;
}

export async function createProduct(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  const { store } = await requireApprovedStore("/satici/urunler/yeni");
  const parsed = await readProductForm(formData);
  if ("error" in parsed) return { error: parsed.error };

  await db.product.create({
    data: { ...parsed.data, storeId: store.id, slug: makeProductSlug(parsed.data.title) },
  });

  revalidatePath("/satici/urunler");
  redirect("/satici/urunler");
}

export async function updateProduct(
  productId: string,
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const { store } = await requireApprovedStore(`/satici/urunler/${productId}`);
  const product = await db.product.findFirst({ where: { id: productId, storeId: store.id }, select: { id: true } });
  if (!product) return { error: "Ürün bulunamadı" };

  const parsed = await readProductForm(formData);
  if ("error" in parsed) return { error: parsed.error };

  await db.product.update({ where: { id: product.id }, data: parsed.data });

  revalidatePath("/satici/urunler");
  redirect("/satici/urunler");
}

// Ürünü satıştan kaldırır / tekrar satışa açar. Siparişi olan ürünler silinemediği için silme yok.
export async function toggleProductActive(productId: string) {
  const { store } = await requireApprovedStore("/satici/urunler");
  const product = await db.product.findFirst({ where: { id: productId, storeId: store.id } });
  if (!product) return;
  await db.product.update({ where: { id: product.id }, data: { isActive: !product.isActive } });
  revalidatePath("/satici/urunler");
}

// ---------- Siparişler ----------

export async function markShipped(itemId: string, _prev: ShipFormState, formData: FormData): Promise<ShipFormState> {
  const { store } = await requireApprovedStore("/satici/siparisler");

  const item = await db.orderItem.findFirst({
    where: { id: itemId, storeId: store.id }, // sadece kendi mağazasının kalemi
    include: { order: { select: { status: true } } },
  });
  if (!item || item.order.status !== "PAID") return { error: "Sipariş bulunamadı" };
  if (item.status !== "PREPARING") return { error: "Bu ürün zaten kargoya verilmiş veya iptal edilmiş" };

  const cargoCompany = String(formData.get("cargoCompany") ?? "");
  const trackingNumber = String(formData.get("trackingNumber") ?? "").replace(/\s/g, "");
  if (!(CARGO_COMPANIES as readonly string[]).includes(cargoCompany)) return { error: "Kargo firmasını seç" };
  if (!/^[A-Za-z0-9-]{5,40}$/.test(trackingNumber)) return { error: "Takip numarası 5-40 karakter olmalı (harf, rakam, tire)" };

  await db.orderItem.update({
    where: { id: item.id },
    data: { status: "SHIPPED", cargoCompany, trackingNumber },
  });

  revalidatePath("/satici/siparisler");
}

export async function markDelivered(itemId: string) {
  const { store } = await requireApprovedStore("/satici/siparisler");
  await db.orderItem.updateMany({
    where: { id: itemId, storeId: store.id, status: "SHIPPED", order: { status: "PAID" } },
    data: { status: "DELIVERED" },
  });
  revalidatePath("/satici/siparisler");
}
