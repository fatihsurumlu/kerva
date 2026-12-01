import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/guards";
import { formatPrice } from "@/lib/format";
import { commissionKurus, grossKurus, netKurus } from "@/lib/earnings";

export const metadata: Metadata = { title: "Satıcı Paneli" };

export default async function SellerDashboardPage() {
  const { store } = await requireStore("/satici");

  if (store.status === "PENDING") {
    return (
      <Notice tone="amber" title="Başvurun inceleniyor">
        <strong>{store.name}</strong> mağaza başvurun alındı. Onaylandığında bu panelden ürün ekleyip satışa
        başlayabilirsin. Genellikle birkaç iş günü içinde dönüş yapılır.
      </Notice>
    );
  }
  if (store.status === "REJECTED") {
    return (
      <Notice tone="red" title="Başvurun onaylanmadı">
        {store.rejectionReason ? <>Gerekçe: {store.rejectionReason}</> : "Başvurun uygun bulunmadı."} Sorularını{" "}
        <Link href="/iletisim" className="underline">destek ekibine</Link> iletebilirsin.
      </Notice>
    );
  }
  if (store.status === "SUSPENDED") {
    return (
      <Notice tone="red" title="Mağazan askıya alındı">
        Mağazanın ürünleri geçici olarak sitede gösterilmiyor. Ayrıntı için{" "}
        <Link href="/iletisim" className="underline">destek ekibiyle</Link> iletişime geç.
      </Notice>
    );
  }

  const [activeProducts, items] = await Promise.all([
    db.product.count({ where: { storeId: store.id, isActive: true } }),
    db.orderItem.findMany({
      where: { storeId: store.id, order: { status: "PAID" }, status: { in: ["PREPARING", "SHIPPED", "DELIVERED"] } },
      select: { status: true, unitPrice: true, quantity: true, commissionRate: true },
    }),
  ]);

  const count = (s: string) => items.filter((i) => i.status === s).length;
  type Calc = (unitPrice: { toString(): string }, quantity: number, rate: { toString(): string }) => number;
  const sum = (fn: Calc, status?: string) =>
    items
      .filter((i) => !status || i.status === status)
      .reduce((total, i) => total + fn(i.unitPrice, i.quantity, i.commissionRate), 0);
  const gross: Calc = (price, qty) => grossKurus(price, qty);

  const stats = [
    { label: "Aktif ürün", value: String(activeProducts), href: "/satici/urunler" },
    { label: "Hazırlanacak sipariş", value: String(count("PREPARING")), href: "/satici/siparisler?durum=PREPARING", highlight: count("PREPARING") > 0 },
    { label: "Kargoda", value: String(count("SHIPPED")), href: "/satici/siparisler?durum=SHIPPED" },
    { label: "Teslim edilen", value: String(count("DELIVERED")), href: "/satici/siparisler?durum=DELIVERED" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <p className="text-muted">
        Mağaza: <span className="font-semibold text-ink">{store.name}</span>
      </p>

      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <li key={s.label}>
            <Link
              href={s.href}
              className={`block bg-white rounded-2xl border p-5 hover:border-brand ${s.highlight ? "border-brand" : "border-line"}`}
            >
              <p className="text-sm text-muted">{s.label}</p>
              <p className="text-3xl font-extrabold mt-1">{s.value}</p>
            </Link>
          </li>
        ))}
      </ul>

      <section className="bg-white rounded-2xl border border-line p-6">
        <h2 className="font-bold text-lg mb-4">Kazanç özeti</h2>
        <dl className="grid gap-4 sm:grid-cols-3 text-sm">
          <div>
            <dt className="text-muted">Toplam satış</dt>
            <dd className="text-xl font-bold">{formatPrice(sum(gross) / 100)}</dd>
          </div>
          <div>
            <dt className="text-muted">Kerva komisyonu</dt>
            <dd className="text-xl font-bold">{formatPrice(sum(commissionKurus) / 100)}</dd>
          </div>
          <div>
            <dt className="text-muted">Net kazancın</dt>
            <dd className="text-xl font-bold text-green-700">{formatPrice(sum(netKurus) / 100)}</dd>
          </div>
        </dl>
        <p className="text-xs text-muted mt-4">
          Teslim edilen siparişlerden net kazancın: {formatPrice(sum(netKurus, "DELIVERED") / 100)}. Hakediş ödemeleri
          Kerva&apos;nın bildirdiği takvime göre IBAN&apos;ına aktarılır.
        </p>
      </section>

      <Link href="/satici/urunler/yeni" className="self-start h-12 px-6 inline-flex items-center rounded-xl bg-brand text-white font-semibold hover:bg-brand-dark">
        + Yeni ürün ekle
      </Link>
    </div>
  );
}

function Notice({ tone, title, children }: { tone: "amber" | "red"; title: string; children: React.ReactNode }) {
  const color = tone === "amber" ? "bg-amber-50 text-amber-900" : "bg-red-50 text-red-900";
  return (
    <div role="status" className={`rounded-2xl p-6 ${color}`}>
      <p className="text-lg font-bold">{title}</p>
      <p className="text-sm mt-1">{children}</p>
    </div>
  );
}
