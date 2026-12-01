import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { retrieveCheckoutForm, toKurus } from "@/lib/iyzico";

// iyzico, ödeme bittikten sonra müşterinin tarayıcısını bu adrese POST ile gönderir
// ve yanında bir "token" iletir. Bu bilgiye tek başına güvenmiyoruz:
// token ile iyzico'ya tekrar sorup ödemenin gerçekten başarılı olduğunu doğruluyoruz.

const appUrl = () => process.env.APP_URL ?? "http://localhost:3000";
const go = (path: string) => NextResponse.redirect(`${appUrl()}${path}`, 303); // 303: tarayıcı GET ile açsın

export async function POST(req: Request) {
  const form = await req.formData();
  const token = String(form.get("token") ?? "");
  if (!token) return go("/sepet?odeme=basarisiz");

  const order = await db.order.findUnique({ where: { paymentToken: token }, include: { items: true } });
  if (!order) return go("/sepet?odeme=basarisiz");
  if (order.status === "PAID") return go(`/siparislerim/${order.orderNumber}`); // sayfa yenilendiyse

  const result = await retrieveCheckoutForm(token, order.id).catch(() => null);

  const paid =
    result?.status === "success" &&
    result.paymentStatus === "SUCCESS" &&
    result.basketId === order.id &&
    result.price !== undefined &&
    toKurus(result.price) === toKurus(order.totalAmount);

  if (!paid) {
    await db.order.updateMany({ where: { id: order.id, status: "PENDING_PAYMENT" }, data: { status: "CANCELLED" } });
    await db.orderItem.updateMany({ where: { orderId: order.id }, data: { status: "CANCELLED" } });
    return go("/sepet?odeme=basarisiz");
  }

  const paymentId = result?.paymentId;

  // Hepsi tek işlemde: biri başarısız olursa hiçbiri uygulanmaz.
  await db.$transaction(async (tx) => {
    // Aynı ödeme iki kez işlenmesin: sadece hâlâ "ödeme bekleniyor" ise güncelle.
    const updated = await tx.order.updateMany({
      where: { id: order.id, status: "PENDING_PAYMENT" },
      data: { status: "PAID", paymentId },
    });
    if (updated.count === 0) return;

    await tx.orderItem.updateMany({ where: { orderId: order.id }, data: { status: "PREPARING" } });
    for (const item of order.items) {
      await tx.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } });
    }
    await tx.cartItem.deleteMany({
      where: { userId: order.userId, productId: { in: order.items.map((i) => i.productId) } },
    });
  });

  return go(`/siparislerim/${order.orderNumber}?yeni=1`);
}
