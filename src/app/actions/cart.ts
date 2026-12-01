"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession, requireSession } from "@/lib/auth";

const MAX_QTY = 20; // bir üründen sepete eklenebilecek en fazla adet

export type CartResult = { ok: true } | { ok: false; error: string; needLogin?: boolean };

export async function addToCart(productId: string, quantity = 1): Promise<CartResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Sepete eklemek için giriş yap", needLogin: true };

  const product = await db.product.findFirst({
    where: { id: productId, isActive: true, store: { status: "APPROVED" } },
  });
  if (!product) return { ok: false, error: "Ürün satışta değil" };

  const existing = await db.cartItem.findUnique({
    where: { userId_productId: { userId: session.userId, productId } },
  });
  const newQty = Math.min((existing?.quantity ?? 0) + quantity, MAX_QTY, product.stock);
  if (newQty < 1) return { ok: false, error: "Ürün stokta yok" };

  await db.cartItem.upsert({
    where: { userId_productId: { userId: session.userId, productId } },
    update: { quantity: newQty },
    create: { userId: session.userId, productId, quantity: newQty },
  });

  revalidatePath("/", "layout"); // başlıktaki sepet sayısı güncellensin
  return { ok: true };
}

export async function setCartQuantity(itemId: string, quantity: number) {
  const session = await requireSession();
  const item = await db.cartItem.findFirst({
    where: { id: itemId, userId: session.userId }, // başkasının sepetini değiştiremesin
    include: { product: true },
  });
  if (!item) return;

  if (quantity < 1) {
    await db.cartItem.delete({ where: { id: item.id } });
  } else {
    const qty = Math.min(quantity, MAX_QTY, Math.max(item.product.stock, 1));
    await db.cartItem.update({ where: { id: item.id }, data: { quantity: qty } });
  }
  revalidatePath("/", "layout");
}

export async function removeFromCart(itemId: string) {
  const session = await requireSession();
  await db.cartItem.deleteMany({ where: { id: itemId, userId: session.userId } });
  revalidatePath("/", "layout");
}
