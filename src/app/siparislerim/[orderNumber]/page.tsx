import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { ITEM_STATUS_COLOR, ITEM_STATUS_LABEL, ORDER_STATUS_LABEL } from "@/lib/order-status";

export const metadata: Metadata = { title: "Sipariş detayı" };

type Props = {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ yeni?: string }>;
};

type ShippingAddress = { title: string; fullName: string; phone: string; city: string; district: string; line: string };

export default async function OrderDetailPage({ params, searchParams }: Props) {
  const { orderNumber } = await params;
  const { yeni } = await searchParams;
  const session = await requireSession(undefined, `/siparislerim/${orderNumber}`);

  const order = await db.order.findFirst({
    where: { orderNumber, userId: session.userId }, // başkasının siparişi görüntülenemesin
    include: { items: { include: { store: { select: { name: true } }, product: { select: { slug: true } } } } },
  });
  if (!order) notFound();

  const address = order.shippingAddress as ShippingAddress;

  return (
    <div className="flex flex-col gap-6">
      {yeni && order.status === "PAID" && (
        <div role="status" className="rounded-2xl bg-green-50 text-green-900 p-6">
          <p className="text-xl font-bold">Siparişin alındı, teşekkürler!</p>
          <p className="text-sm mt-1">Satıcılar siparişini hazırlamaya başladı. Durumunu bu sayfadan takip edebilirsin.</p>
        </div>
      )}

      <div className="flex flex-wrap items-baseline gap-4">
        <h1 className="text-2xl font-extrabold">Sipariş #{order.orderNumber}</h1>
        <span className="text-sm text-muted">{order.createdAt.toLocaleString("tr-TR")}</span>
        <span className="text-sm font-semibold">{ORDER_STATUS_LABEL[order.status]}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px] items-start">
        <ul className="bg-white rounded-2xl border border-line divide-y divide-line">
          {order.items.map((item) => (
            <li key={item.id} className="p-5 flex flex-wrap gap-x-6 gap-y-2 items-center">
              <div className="flex-1 min-w-48">
                <Link href={`/urun/${item.product.slug}`} className="font-medium hover:text-brand">{item.productTitle}</Link>
                <p className="text-sm text-muted">Satıcı: {item.store.name} · {item.quantity} adet</p>
                {item.trackingNumber && (
                  <p className="text-sm mt-1">Kargo: {item.cargoCompany} · Takip no: <span className="font-mono">{item.trackingNumber}</span></p>
                )}
              </div>
              <span className={`text-xs font-semibold rounded-lg px-2 py-1 ${ITEM_STATUS_COLOR[item.status]}`}>
                {ITEM_STATUS_LABEL[item.status]}
              </span>
              <span className="font-bold w-28 text-right">{formatPrice(Number(item.unitPrice) * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <aside className="flex flex-col gap-4">
          <div className="bg-white rounded-2xl border border-line p-5 text-sm flex flex-col gap-1">
            <h2 className="font-bold text-base mb-1">Teslimat adresi</h2>
            <p>{address.fullName} · {address.phone}</p>
            <p className="text-muted">{address.line}, {address.district}/{address.city}</p>
          </div>
          <div className="bg-white rounded-2xl border border-line p-5 flex justify-between text-lg font-bold">
            <span>Toplam</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
