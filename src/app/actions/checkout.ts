"use server";

import crypto from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { initCheckoutForm, kurusToString, type BasketItem, type CheckoutFormInitResponse } from "@/lib/iyzico";

// Sipariş numarası: KRV + yyAAgg + 6 rastgele rakam (ör. KRV261201482913)
function makeOrderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `KRV${ymd}${crypto.randomInt(100000, 999999)}`;
}

export async function startCheckout(formData: FormData) {
  const session = await requireSession();

  // 1) Adres ve sepeti doğrula
  const addressId = String(formData.get("addressId") ?? "");
  const address = await db.address.findFirst({ where: { id: addressId, userId: session.userId } });
  if (!address) redirect("/odeme?hata=adres");

  const cart = await getCart(session.userId);
  if (cart.lines.length === 0) redirect("/sepet");
  if (!cart.canCheckout) redirect("/sepet?hata=stok");

  const user = await db.user.findUniqueOrThrow({ where: { id: session.userId } });

  // 2) Siparişi "ödeme bekleniyor" durumunda oluştur.
  //    Fiyat ve komisyon oranı o anki değerleriyle kaleme kopyalanır.
  const order = await db.order.create({
    data: {
      orderNumber: makeOrderNumber(),
      userId: user.id,
      totalAmount: kurusToString(cart.totalKurus),
      shippingAddress: {
        title: address.title,
        fullName: address.fullName,
        phone: address.phone,
        city: address.city,
        district: address.district,
        line: address.line,
        postalCode: address.postalCode,
      },
      items: {
        create: cart.lines.map((l) => ({
          productId: l.productId,
          storeId: l.product.storeId,
          productTitle: l.product.title,
          unitPrice: l.product.price,
          quantity: l.quantity,
          commissionRate: l.product.store.commissionRate ?? l.product.category.commissionRate,
        })),
      },
    },
  });

  // 3) iyzico ödeme formunu başlat
  const marketplace = process.env.IYZICO_MARKETPLACE === "true";
  const basketItems: BasketItem[] = cart.lines.map((l) => {
    const item: BasketItem = {
      id: l.productId,
      name: l.product.title.slice(0, 100),
      category1: l.product.category.name,
      itemType: "PHYSICAL",
      price: kurusToString(l.lineKurus),
    };
    if (marketplace) {
      // Pazaryeri modunda iyzico, komisyonu düşüp kalanı satıcıya kendisi aktarır.
      const rate = Number(l.product.store.commissionRate ?? l.product.category.commissionRate);
      item.subMerchantKey = l.product.store.iyzicoSubMerchantKey ?? undefined;
      item.subMerchantPrice = kurusToString(Math.round(l.lineKurus * (1 - rate / 100)));
    }
    return item;
  });

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "85.34.78.112";
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const [firstName, ...rest] = user.name.trim().split(/\s+/);
  const fullAddress = `${address.line} ${address.district}/${address.city}`;
  const iyzicoAddress = {
    contactName: address.fullName,
    city: address.city,
    country: "Turkey",
    address: fullAddress,
    zipCode: address.postalCode ?? undefined,
  };

  let result: CheckoutFormInitResponse | null = null;
  try {
    result = await initCheckoutForm({
      locale: "tr",
      conversationId: order.id,
      price: kurusToString(cart.totalKurus),
      paidPrice: kurusToString(cart.totalKurus), // şimdilik kargo ücretsiz
      currency: "TRY",
      basketId: order.id,
      paymentGroup: "PRODUCT",
      callbackUrl: `${appUrl}/api/odeme/sonuc`,
      enabledInstallments: [1, 2, 3, 6, 9],
      buyer: {
        id: user.id,
        name: firstName,
        surname: rest.join(" ") || firstName,
        gsmNumber: address.phone,
        email: user.email,
        // TC kimlik no zorunlu alan; toplamıyoruz, iyzico'nun kabul ettiği varsayılan değeri gönderiyoruz.
        identityNumber: process.env.IYZICO_DEFAULT_IDENTITY ?? "11111111111",
        registrationAddress: fullAddress,
        ip,
        city: address.city,
        country: "Turkey",
        zipCode: address.postalCode ?? undefined,
      },
      shippingAddress: iyzicoAddress,
      billingAddress: iyzicoAddress,
      basketItems,
    });
  } catch (e) {
    console.error("iyzico bağlantı hatası", e);
  }

  if (!result || result.status !== "success" || !result.paymentPageUrl || !result.token) {
    console.error("iyzico ödeme başlatılamadı", result?.errorCode, result?.errorMessage);
    await db.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED", items: { updateMany: { where: {}, data: { status: "CANCELLED" } } } },
    });
    redirect("/odeme?hata=odeme");
  }

  await db.order.update({ where: { id: order.id }, data: { paymentToken: result.token } });

  // 4) Müşteriyi iyzico'nun güvenli ödeme sayfasına gönder
  redirect(result.paymentPageUrl);
}
