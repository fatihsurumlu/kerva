import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUS_LABEL } from "@/lib/order-status";
import AccountNav from "@/components/AccountNav";

export const metadata: Metadata = { title: "Siparişlerim" };

export default async function OrdersPage() {
  const session = await requireSession(undefined, "/siparislerim");
  const orders = await db.order.findMany({
    // Ödemesi hiç başlamamış/iptal olmuş denemeleri gösterme, sadece gerçek siparişler
    where: { userId: session.userId, status: { not: "PENDING_PAYMENT" }, paymentId: { not: null } },
    include: { _count: { select: { items: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-3xl font-extrabold mb-4">Hesabım</h1>
      <AccountNav active="/siparislerim" />

      {orders.length === 0 ? (
        <p className="text-muted">Henüz siparişin yok.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/siparislerim/${o.orderNumber}`}
                className="bg-white rounded-2xl border border-line p-5 flex flex-wrap gap-x-8 gap-y-2 items-center hover:border-brand"
              >
                <span className="font-semibold">#{o.orderNumber}</span>
                <span className="text-sm text-muted">{o.createdAt.toLocaleDateString("tr-TR")}</span>
                <span className="text-sm">{o._count.items} kalem</span>
                <span className="text-sm font-semibold">{ORDER_STATUS_LABEL[o.status]}</span>
                <span className="ml-auto font-bold">{formatPrice(o.totalAmount)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
