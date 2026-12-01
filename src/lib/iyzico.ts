import "server-only";
import crypto from "node:crypto";

// iyzico REST API istemcisi.
// Resmi "iyzipay" paketi Next.js ile paketlenirken sorun çıkarabildiği için
// iyzico'nun imzalama yöntemini (IYZWSv2) doğrudan uyguluyoruz. Ek paket gerekmiyor.
//
// İmza: HMAC-SHA256(gizliAnahtar, rastgeleAnahtar + istekYolu + istekGövdesi)

const BASE_URL = process.env.IYZICO_BASE_URL ?? "https://sandbox-api.iyzipay.com";

async function iyzicoRequest<T>(path: string, body: object): Promise<T> {
  const apiKey = process.env.IYZICO_API_KEY;
  const secretKey = process.env.IYZICO_SECRET_KEY;
  if (!apiKey || !secretKey) {
    throw new Error("IYZICO_API_KEY veya IYZICO_SECRET_KEY tanımlı değil (.env dosyasına bak).");
  }

  const json = JSON.stringify(body);
  const randomKey = `${Date.now()}${crypto.randomBytes(8).toString("hex")}`;
  const signature = crypto.createHmac("sha256", secretKey).update(randomKey + path + json).digest("hex");
  const authorization = Buffer.from(`apiKey:${apiKey}&randomKey:${randomKey}&signature:${signature}`).toString("base64");

  const res = await fetch(BASE_URL + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `IYZWSv2 ${authorization}`,
      "x-iyzi-rnd": randomKey,
    },
    body: json,
    cache: "no-store",
  });
  return (await res.json()) as T;
}

// ---------- Tipler ----------

type IyzicoAddress = { contactName: string; city: string; country: string; address: string; zipCode?: string };

export type BasketItem = {
  id: string;
  name: string;
  category1: string;
  itemType: "PHYSICAL" | "VIRTUAL";
  price: string; // bu satırın toplam tutarı (birim fiyat x adet)
  subMerchantKey?: string; // pazaryeri modunda satıcının anahtarı
  subMerchantPrice?: string; // satıcıya aktarılacak tutar (komisyon düşülmüş)
};

export type CheckoutFormRequest = {
  locale: "tr";
  conversationId: string;
  price: string; // sepet toplamı: basketItems fiyatlarının toplamına eşit olmalı
  paidPrice: string; // müşteriden çekilecek tutar (kargo vb. dahil)
  currency: "TRY";
  basketId: string;
  paymentGroup: "PRODUCT";
  callbackUrl: string;
  enabledInstallments: number[];
  buyer: {
    id: string;
    name: string;
    surname: string;
    gsmNumber: string;
    email: string;
    identityNumber: string;
    registrationAddress: string;
    ip: string;
    city: string;
    country: string;
    zipCode?: string;
  };
  shippingAddress: IyzicoAddress;
  billingAddress: IyzicoAddress;
  basketItems: BasketItem[];
};

type BaseResponse = { status: "success" | "failure"; errorCode?: string; errorMessage?: string };

export type CheckoutFormInitResponse = BaseResponse & {
  token?: string;
  paymentPageUrl?: string;
  tokenExpireTime?: number;
};

export type CheckoutFormResult = BaseResponse & {
  paymentStatus?: "SUCCESS" | "FAILURE" | "INIT_THREEDS" | "CALLBACK_THREEDS";
  paymentId?: string;
  basketId?: string;
  price?: number;
  paidPrice?: number;
};

// ---------- İşlemler ----------

// Ödeme formunu başlatır; dönen paymentPageUrl adresine müşteri yönlendirilir.
export function initCheckoutForm(req: CheckoutFormRequest) {
  return iyzicoRequest<CheckoutFormInitResponse>("/payment/iyzipos/checkoutform/initialize/auth/ecom", req);
}

// Müşteri ödeme sayfasından döndükten sonra ödemenin gerçekten başarılı olup olmadığını sorgular.
export function retrieveCheckoutForm(token: string, conversationId: string) {
  return iyzicoRequest<CheckoutFormResult>("/payment/iyzipos/checkoutform/auth/ecom/detail", {
    locale: "tr",
    conversationId,
    token,
  });
}

// Para hesaplarını kuruş cinsinden tam sayılarla yapıyoruz, ondalık hatası olmasın diye.
export const toKurus = (value: { toString(): string } | number) => Math.round(Number(value.toString()) * 100);
export const kurusToString = (kurus: number) => (kurus / 100).toFixed(2);
