import "server-only";
import { db } from "./db";
import { toKurus } from "./iyzico";

// Kullanıcının sepetini ürün ve mağaza bilgileriyle birlikte getirir, toplamları hesaplar.
export async function getCart(userId: string) {
  const items = await db.cartItem.findMany({
    where: { userId },
    include: { product: { include: { store: true, category: true } } },
    orderBy: { id: "asc" },
  });

  const lines = items.map((item) => {
    const p = item.product;
    const available = p.isActive && p.store.status === "APPROVED";
    const enoughStock = p.stock >= item.quantity;
    return {
      ...item,
      available,
      enoughStock,
      lineKurus: toKurus(p.price) * item.quantity,
    };
  });

  const totalKurus = lines.reduce((sum, l) => sum + l.lineKurus, 0);
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  const canCheckout = lines.length > 0 && lines.every((l) => l.available && l.enoughStock);

  return { lines, totalKurus, itemCount, canCheckout };
}

export type CartLine = Awaited<ReturnType<typeof getCart>>["lines"][number];
