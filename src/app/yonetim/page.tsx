import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { formatPrice } from "@/lib/format";
import { commissionKurus } from "@/lib/earnings";

export const metadata: Metadata = { title: "Yönetim" };

export default async function AdminDashboardPage() {
  await requireAdmin("/yonetim");

  const [pendingStores, approvedStores, customers, activeProducts, paidOrders, sales, items] = await Promise.all([
    db.store.count({ where: { status: "PENDING" } }),
    db.store.count({ where: { status: "APPROVED" } }),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.product.count({ where: { isActive: true, store: { status: "APPROVED" } } }),
    db.order.count({ where: { status: "PAID" } }),
    db.order.aggregate({ where: { status: "PAID" }, _sum: { totalAmount: true } }),
    db.orderItem.findMany({
      where: { order: { status: "PAID" }, status: { in: ["PREPARING", "SHIPPED", "DELIVERED"] } },
      select: { unitPrice: true, quantity: true, commissionRate: true },
    }),
  ]);

  const commission = items.reduce((t, i) => t + commissionKurus(i.unitPrice, i.quantity, i.commissionRate), 0);

  const cards = [
    { label: "Onay bekleyen satıcı", value: String(pendingStores), href: "/yonetim/saticilar?durum=PENDING", highlight: pendingStores > 0 },
    { label: "Onaylı satıcı", value: String(approvedStores), href: "/yonetim/saticilar?durum=APPROVED" },
    { label: "Müşteri", value: String(customers) },
    { label: "Satıştaki ürün", value: String(activeProducts), href: "/yonetim/urunler" },
    { label: "Ödenmiş sipariş", value: String(paidOrders), href: "/yonetim/siparisler" },
    { label: "Toplam ciro", value: formatPrice(sales._sum.totalAmount ?? 0) },
    { label: "Kerva komisyon geliri", value: formatPrice(commission / 100) },
  ];

  return (
    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => {
        const body = (
          <>
            <p className="text-sm text-muted">{c.label}</p>
            <p className="text-2xl font-extrabold mt-1">{c.value}</p>
          </>
        );
        const cls = `block bg-white rounded-2xl border p-5 ${c.highlight ? "border-brand" : "border-line"}`;
        return (
          <li key={c.label}>
            {c.href ? (
              <Link href={c.href} className={`${cls} hover:border-brand`}>{body}</Link>
            ) : (
              <div className={cls}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
