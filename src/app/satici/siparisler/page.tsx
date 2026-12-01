import Link from "next/link";
import type { Metadata } from "next";
import type { ItemStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireApprovedStore } from "@/lib/guards";
import { formatPrice } from "@/lib/format";
import { markDelivered } from "@/app/actions/seller";
import { ITEM_STATUS_COLOR, ITEM_STATUS_LABEL } from "@/lib/order-status";
import { netKurus } from "@/lib/earnings";
import ShipForm from "@/components/ShipForm";

export const metadata: Metadata = { title: "Siparişler" };

type Props = { searchParams: Promise<{ durum?: string }> };

const TABS: { key: ItemStatus | "ALL"; label: string }[] = [
  { key: "PREPARING", label: "Hazırlanacak" },
  { key: "SHIPPED", label: "Kargoda" },
  { key: "DELIVERED", label: "Teslim edildi" },
  { key: "ALL", label: "Tümü" },
];

type ShippingAddress = { fullName: string; phone: string; city: string; district: string; line: string };

export default async function SellerOrdersPage({ searchParams }: Props) {
  const { store } = await requireApprovedStore("/satici/siparisler");
  const sp = await searchParams;
  const active = TABS.find((t) => t.key === sp.durum)?.key ?? "PREPARING";

  const statusFilter: Prisma.OrderItemWhereInput["status"] = active === "ALL" ? { not: "WAITING" } : active;

  const items = await db.orderItem.findMany({
    where: {
      storeId: store.id,
      order: { status: "PAID" }, // ödemesi alınmış siparişler
      status: statusFilter,
    },
    include: { order: { select: { orderNumber: true, createdAt: true, shippingAddress: true } } },
    orderBy: { order: { createdAt: "desc" } },
    take: 200,
  });

  return (
    <div className="flex flex-col gap-4">
      <nav className="flex flex-wrap gap-2" aria-label="Sipariş durumu">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/satici/siparisler?durum=${t.key}`}
            className={`h-10 px-4 inline-flex items-center rounded-full text-sm border ${
              t.key === active ? "bg-brand text-white border-brand" : "bg-white border-line hover:border-ink"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        <p className="py-12 text-center text-muted">Bu durumda sipariş yok.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => {
            const addr = item.order.shippingAddress as ShippingAddress;
            return (
              <li key={item.id} className="bg-white rounded-2xl border border-line p-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                  <span className="font-semibold">#{item.order.orderNumber}</span>
                  <span className="text-sm text-muted">{item.order.createdAt.toLocaleString("tr-TR")}</span>
                  <span className={`text-xs font-semibold rounded-lg px-2 py-1 ${ITEM_STATUS_COLOR[item.status]}`}>
                    {ITEM_STATUS_LABEL[item.status]}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-8 gap-y-3 justify-between">
                  <div>
                    <p className="font-medium">{item.productTitle}</p>
                    <p className="text-sm text-muted">
                      {item.quantity} adet × {formatPrice(item.unitPrice)} · Net kazancın:{" "}
                      <span className="font-semibold text-ink">
                        {formatPrice(netKurus(item.unitPrice, item.quantity, item.commissionRate) / 100)}
                      </span>{" "}
                      (komisyon %{Number(item.commissionRate)})
                    </p>
                  </div>
                  <div className="text-sm">
                    <p className="font-semibold">Teslimat adresi</p>
                    <p>{addr.fullName} · {addr.phone}</p>
                    <p className="text-muted">{addr.line}, {addr.district}/{addr.city}</p>
                  </div>
                </div>

                {item.status === "PREPARING" && <ShipForm itemId={item.id} />}
                {item.status === "SHIPPED" && (
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span>
                      {item.cargoCompany} · Takip no: <span className="font-mono">{item.trackingNumber}</span>
                    </span>
                    <form action={markDelivered.bind(null, item.id)}>
                      <button className="h-10 px-4 rounded-xl border border-line font-semibold hover:bg-page">
                        Teslim edildi olarak işaretle
                      </button>
                    </form>
                  </div>
                )}
                {item.status === "DELIVERED" && item.trackingNumber && (
                  <p className="text-sm text-muted">
                    {item.cargoCompany} · Takip no: <span className="font-mono">{item.trackingNumber}</span>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
