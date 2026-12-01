import Link from "next/link";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { getCart, type CartLine } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { setCartQuantity, removeFromCart } from "@/app/actions/cart";
import ProductImage from "@/components/ProductImage";

export const metadata: Metadata = { title: "Sepetim" };

type Props = { searchParams: Promise<{ hata?: string; odeme?: string }> };

export default async function CartPage({ searchParams }: Props) {
  const session = await requireSession(undefined, "/sepet");
  const sp = await searchParams;
  const cart = await getCart(session.userId);

  if (cart.lines.length === 0) {
    return (
      <div className="py-20 text-center flex flex-col items-center gap-4">
        {sp.odeme === "basarisiz" && <PaymentFailed />}
        <h1 className="text-2xl font-bold">Sepetin boş</h1>
        <Link href="/" className="h-12 px-6 inline-flex items-center rounded-xl bg-brand text-white font-semibold">
          Alışverişe başla
        </Link>
      </div>
    );
  }

  // Ürünleri satıcıya göre grupla (her satıcı ayrı kargolar)
  const byStore = new Map<string, { name: string; lines: CartLine[] }>();
  for (const line of cart.lines) {
    const group = byStore.get(line.product.storeId) ?? { name: line.product.store.name, lines: [] };
    group.lines.push(line);
    byStore.set(line.product.storeId, group);
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-extrabold">Sepetim ({cart.itemCount} ürün)</h1>
      {sp.odeme === "basarisiz" && <PaymentFailed />}
      {sp.hata === "stok" && (
        <p role="alert" className="rounded-xl bg-red-50 text-red-800 px-4 py-3 text-sm">
          Sepetindeki bazı ürünlerin stoğu yetersiz veya satıştan kalkmış. Lütfen işaretli ürünleri güncelle.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] items-start">
        <div className="flex flex-col gap-4">
          {[...byStore.entries()].map(([storeId, group]) => (
            <section key={storeId} className="bg-white rounded-2xl border border-line">
              <p className="px-5 py-3 border-b border-line text-sm">
                Satıcı: <span className="font-semibold">{group.name}</span>
              </p>
              <ul className="divide-y divide-line">
                {group.lines.map((line) => (
                  <li key={line.id} className="p-5 flex gap-4">
                    <Link href={`/urun/${line.product.slug}`} className="shrink-0">
                      <ProductImage src={line.product.images[0]} title={line.product.title} className="w-24 h-24 rounded-xl" />
                    </Link>
                    <div className="flex-1 flex flex-col gap-2">
                      <Link href={`/urun/${line.product.slug}`} className="font-medium hover:text-brand">
                        {line.product.title}
                      </Link>
                      {!line.available && <p className="text-sm text-red-700">Bu ürün artık satışta değil</p>}
                      {line.available && !line.enoughStock && (
                        <p className="text-sm text-red-700">Stokta sadece {line.product.stock} adet var</p>
                      )}
                      <div className="mt-auto flex flex-wrap items-center gap-4">
                        <div className="flex items-center border border-line rounded-xl">
                          <form action={setCartQuantity.bind(null, line.id, line.quantity - 1)}>
                            <button aria-label="Azalt" className="w-11 h-11 text-lg">−</button>
                          </form>
                          <span className="w-8 text-center font-semibold" aria-label="Adet">{line.quantity}</span>
                          <form action={setCartQuantity.bind(null, line.id, line.quantity + 1)}>
                            <button aria-label="Artır" className="w-11 h-11 text-lg">+</button>
                          </form>
                        </div>
                        <form action={removeFromCart.bind(null, line.id)}>
                          <button className="text-sm text-muted underline hover:text-red-700">Sil</button>
                        </form>
                        <span className="ml-auto font-bold">{formatPrice(line.lineKurus / 100)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <aside className="bg-white rounded-2xl border border-line p-5 flex flex-col gap-3 lg:sticky lg:top-4">
          <h2 className="font-bold text-lg">Sipariş özeti</h2>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Ürünler</span>
            <span>{formatPrice(cart.totalKurus / 100)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Kargo</span>
            <span className="text-green-700 font-semibold">Ücretsiz</span>
          </div>
          <div className="flex justify-between text-lg font-bold border-t border-line pt-3">
            <span>Toplam</span>
            <span>{formatPrice(cart.totalKurus / 100)}</span>
          </div>
          {cart.canCheckout ? (
            <Link href="/odeme" className="h-12 rounded-xl bg-brand text-white font-semibold inline-flex items-center justify-center hover:bg-brand-dark">
              Siparişi Tamamla
            </Link>
          ) : (
            <p className="text-sm text-red-700">Devam etmek için işaretli ürünleri düzenle.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

function PaymentFailed() {
  return (
    <p role="alert" className="rounded-xl bg-red-50 text-red-800 px-4 py-3 text-sm">
      Ödeme tamamlanamadı. Kartından para çekilmedi; tekrar deneyebilirsin.
    </p>
  );
}
