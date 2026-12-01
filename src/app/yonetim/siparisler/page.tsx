import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { formatPrice } from "@/lib/format";
import { ITEM_STATUS_COLOR, ITEM_STATUS_LABEL, ORDER_STATUS_LABEL } from "@/lib/order-status";

export const metadata: Metadata = { title: "Siparişler" };

export default async function AdminOrdersPage() {
  await requireAdmin("/yonetim/siparisler");

  const orders = await db.order.findMany({
    where: { paymentId: { not: null } }, // ödemesi alınmış siparişler
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { store: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  if (orders.length === 0) return <p className="py-12 text-center text-muted">Henüz sipariş yok.</p>;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">Son {orders.length} sipariş</p>
      <ul className="flex flex-col gap-3">
        {orders.map((o) => (
          <li key={o.id} className="bg-white rounded-2xl border border-line p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
              <span className="font-semibold">#{o.orderNumber}</span>
              <span className="text-sm text-muted">{o.createdAt.toLocaleString("tr-TR")}</span>
              <span className="text-sm">{o.user.name} ({o.user.email})</span>
              <span className="text-sm font-semibold">{ORDER_STATUS_LABEL[o.status]}</span>
              <span className="ml-auto font-bold">{formatPrice(o.totalAmount)}</span>
            </div>
            <ul className="divide-y divide-line text-sm">
              {o.items.map((i) => (
                <li key={i.id} className="py-2 flex flex-wrap items-center gap-x-6 gap-y-1">
                  <span className="flex-1 min-w-48">{i.quantity} × {i.productTitle}</span>
                  <span className="text-muted">{i.store.name}</span>
                  <span className={`text-xs font-semibold rounded-lg px-2 py-1 ${ITEM_STATUS_COLOR[i.status]}`}>
                    {ITEM_STATUS_LABEL[i.status]}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
