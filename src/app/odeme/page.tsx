import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { startCheckout } from "@/app/actions/checkout";
import AddressForm from "@/components/AddressForm";

export const metadata: Metadata = { title: "Ödeme" };

type Props = { searchParams: Promise<{ hata?: string }> };

const ERRORS: Record<string, string> = {
  adres: "Lütfen bir teslimat adresi seç.",
  odeme: "Ödeme sayfası şu an açılamadı. Biraz sonra tekrar dene.",
};

export default async function CheckoutPage({ searchParams }: Props) {
  const session = await requireSession(undefined, "/odeme");
  const sp = await searchParams;
  const [cart, addresses] = await Promise.all([
    getCart(session.userId),
    db.address.findMany({ where: { userId: session.userId }, orderBy: { id: "asc" } }),
  ]);

  if (cart.lines.length === 0) redirect("/sepet");
  if (!cart.canCheckout) redirect("/sepet?hata=stok");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-extrabold">Ödeme</h1>
      {sp.hata && ERRORS[sp.hata] && (
        <p role="alert" className="rounded-xl bg-red-50 text-red-800 px-4 py-3 text-sm">{ERRORS[sp.hata]}</p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] items-start">
        <section className="bg-white rounded-2xl border border-line p-6 flex flex-col gap-4">
          <h2 className="font-bold text-lg">Teslimat adresi</h2>

          {addresses.length === 0 ? (
            <>
              <p className="text-sm text-muted">Siparişini nereye gönderelim? Bir adres ekle.</p>
              <AddressForm next="/odeme" />
            </>
          ) : (
            <form id="checkout" action={startCheckout} className="flex flex-col gap-3">
              {addresses.map((a, i) => (
                <label key={a.id} className="flex gap-3 rounded-xl border border-line p-4 cursor-pointer has-[:checked]:border-brand has-[:checked]:bg-brand-soft/40">
                  <input type="radio" name="addressId" value={a.id} defaultChecked={i === 0} className="mt-1 accent-brand" />
                  <span className="flex flex-col gap-0.5">
                    <span className="font-semibold">{a.title}</span>
                    <span className="text-sm">{a.fullName} · {a.phone}</span>
                    <span className="text-sm text-muted">{a.line}, {a.district}/{a.city}</span>
                  </span>
                </label>
              ))}
              <Link href="/hesabim/adresler" className="text-sm font-semibold text-brand">+ Yeni adres ekle</Link>
            </form>
          )}
        </section>

        <aside className="bg-white rounded-2xl border border-line p-5 flex flex-col gap-3">
          <h2 className="font-bold text-lg">Sipariş özeti</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {cart.lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-3">
                <span className="text-muted">{l.quantity} × {l.product.title}</span>
                <span className="shrink-0">{formatPrice(l.lineKurus / 100)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between text-sm border-t border-line pt-3">
            <span className="text-muted">Kargo</span>
            <span className="text-green-700 font-semibold">Ücretsiz</span>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <span>Toplam</span>
            <span>{formatPrice(cart.totalKurus / 100)}</span>
          </div>
          <button
            form="checkout"
            disabled={addresses.length === 0}
            className="h-12 rounded-xl bg-brand text-white font-semibold hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Ödemeye Geç
          </button>
          <p className="text-xs text-muted">
            Kart bilgilerin Kerva&apos;ya gelmez; ödeme iyzico&apos;nun güvenli sayfasında alınır.
            Devam ederek <Link href="/mesafeli-satis" className="underline">Mesafeli Satış Sözleşmesi</Link>&apos;ni kabul edersin.
          </p>
        </aside>
      </div>
    </div>
  );
}
