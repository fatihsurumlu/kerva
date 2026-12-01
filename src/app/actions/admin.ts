"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { isValidPercent, parseDecimal } from "@/lib/validators";

// Her işlem yöneticiyi veritabanından doğrular (requireAdmin).

export async function approveStore(storeId: string) {
  await requireAdmin("/yonetim/saticilar");
  const store = await db.store.findUnique({ where: { id: storeId }, select: { ownerId: true } });
  if (!store) return;

  await db.$transaction([
    db.store.update({ where: { id: storeId }, data: { status: "APPROVED", rejectionReason: null } }),
    // Onaylanan mağaza sahibinin rolü "satıcı" olur (admin rolü korunur).
    db.user.updateMany({ where: { id: store.ownerId, role: "CUSTOMER" }, data: { role: "SELLER" } }),
  ]);
  revalidatePath("/yonetim/saticilar");
}

export async function rejectStore(storeId: string, formData: FormData) {
  await requireAdmin("/yonetim/saticilar");
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 300);
  await db.store.update({
    where: { id: storeId },
    data: { status: "REJECTED", rejectionReason: reason || null },
  });
  revalidatePath("/yonetim/saticilar");
}

export async function suspendStore(storeId: string) {
  await requireAdmin("/yonetim/saticilar");
  await db.store.update({ where: { id: storeId }, data: { status: "SUSPENDED" } });
  revalidatePath("/yonetim/saticilar");
}

// Mağazaya özel komisyon oranı. Boş bırakılırsa kategori oranı geçerli olur.
export async function setStoreCommission(storeId: string, formData: FormData) {
  await requireAdmin("/yonetim/saticilar");
  const raw = String(formData.get("rate") ?? "").trim();
  if (raw === "") {
    await db.store.update({ where: { id: storeId }, data: { commissionRate: null } });
  } else {
    const rate = parseDecimal(raw);
    if (!isValidPercent(rate)) return;
    await db.store.update({ where: { id: storeId }, data: { commissionRate: rate } });
  }
  revalidatePath("/yonetim/saticilar");
}

// Ana kategoride yapılan değişiklik alt kategorilere de uygulanır.
export async function setCategoryCommission(categoryId: string, formData: FormData) {
  await requireAdmin("/yonetim/kategoriler");
  const rate = parseDecimal(formData.get("rate"));
  if (!isValidPercent(rate)) return;
  await db.category.updateMany({
    where: { OR: [{ id: categoryId }, { parentId: categoryId }] },
    data: { commissionRate: rate },
  });
  revalidatePath("/yonetim/kategoriler");
}

export async function setCategoryCommissionSingle(categoryId: string, formData: FormData) {
  await requireAdmin("/yonetim/kategoriler");
  const rate = parseDecimal(formData.get("rate"));
  if (!isValidPercent(rate)) return;
  await db.category.update({ where: { id: categoryId }, data: { commissionRate: rate } });
  revalidatePath("/yonetim/kategoriler");
}

// Uygunsuz ürünleri satıştan kaldırmak için.
export async function toggleProductModeration(productId: string) {
  await requireAdmin("/yonetim/urunler");
  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product) return;
  await db.product.update({ where: { id: productId }, data: { isActive: !product.isActive } });
  revalidatePath("/yonetim/urunler");
}
