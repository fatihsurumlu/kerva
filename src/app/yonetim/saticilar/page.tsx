import Link from "next/link";
import type { Metadata } from "next";
import type { StoreStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { formatPrice } from "@/lib/format";
import { netKurus } from "@/lib/earnings";
import { approveStore, rejectStore, setStoreCommission, suspendStore } from "@/app/actions/admin";

export const metadata: Metadata = { title: "Satıcılar" };

type Props = { searchParams: Promise<{ durum?: string }> };

const TABS: { key: StoreStatus | "ALL"; label: string }[] = [
  { key: "PENDING", label: "Bekleyen" },
  { key: "APPROVED", label: "Onaylı" },
  { key: "SUSPENDED", label: "Askıda" },
  { key: "REJECTED", label: "Reddedilen" },
  { key: "ALL", label: "Tümü" },
];

const STATUS_LABEL: Record<StoreStatus, string> = {
  PENDING: "Onay bekliyor",
  APPROVED: "Onaylı",
  REJECTED: "Reddedildi",
  SUSPENDED: "Askıda",
};

const btn = "h-10 px-4 rounded-xl text-sm font-semibold";

export default async function AdminStoresPage({ searchParams }: Props) {
  await requireAdmin("/yonetim/saticilar");
  const sp = await searchParams;
  const active = TABS.find((t) => t.key === sp.durum)?.key ?? "PENDING";

  const [stores, deliveredItems] = await Promise.all([
    db.store.findMany({
      where: active === "ALL" ? {} : { status: active },
      include: { owner: { select: { name: true, email: true } }, _count: { select: { products: true } } },
      orderBy: { createdAt: "desc" },
    }),
    // Teslim edilmiş kalemlerden her satıcıya ödenecek net tutarı hesaplamak için
    db.orderItem.findMany({
      where: { status: "DELIVERED", order: { status: "PAID" } },
      select: { storeId: true, unitPrice: true, quantity: true, commissionRate: true },
    }),
  ]);

  const payable = new Map<string, number>();
  for (const i of deliveredItems) {
    payable.set(i.storeId, (payable.get(i.storeId) ?? 0) + netKurus(i.unitPrice, i.quantity, i.commissionRate));
  }

  return (
    <div className="flex flex-col gap-4">
      <nav className="flex flex-wrap gap-2" aria-label="Satıcı durumu">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/yonetim/saticilar?durum=${t.key}`}
            className={`h-10 px-4 inline-flex items-center rounded-full text-sm border ${
              t.key === active ? "bg-brand text-white border-brand" : "bg-white border-line hover:border-ink"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {stores.length === 0 && <p className="py-12 text-center text-muted">Bu durumda satıcı yok.</p>}

      <ul className="flex flex-col gap-4">
        {stores.map((s) => (
          <li key={s.id} className="bg-white rounded-2xl border border-line p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="text-lg font-bold">{s.name}</h2>
              <span className="text-xs font-semibold rounded-lg px-2 py-1 bg-page">{STATUS_LABEL[s.status]}</span>
              <span className="text-sm text-muted">Başvuru: {s.createdAt.toLocaleDateString("tr-TR")}</span>
            </div>

            <dl className="grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
              <div><dt className="inline text-muted">Sahibi: </dt><dd className="inline">{s.owner.name} ({s.owner.email})</dd></div>
              <div><dt className="inline text-muted">Telefon: </dt><dd className="inline">{s.phone ?? "-"}</dd></div>
              <div><dt className="inline text-muted">Vergi/TC no: </dt><dd className="inline">{s.taxNumber ?? "-"}</dd></div>
              <div><dt className="inline text-muted">IBAN: </dt><dd className="inline font-mono">{s.iban ?? "-"}</dd></div>
              <div><dt className="inline text-muted">Ürün sayısı: </dt><dd className="inline">{s._count.products}</dd></div>
              <div>
                <dt className="inline text-muted">Teslim edilenlerden ödenecek net tutar: </dt>
                <dd className="inline font-semibold">{formatPrice((payable.get(s.id) ?? 0) / 100)}</dd>
              </div>
            </dl>
            {s.description && <p className="text-sm text-muted">{s.description}</p>}
            {s.status === "REJECTED" && s.rejectionReason && (
              <p className="text-sm text-red-700">Red gerekçesi: {s.rejectionReason}</p>
            )}

            <div className="flex flex-wrap items-start gap-3 border-t border-line pt-4">
              {(s.status === "PENDING" || s.status === "REJECTED" || s.status === "SUSPENDED") && (
                <form action={approveStore.bind(null, s.id)}>
                  <button className={`${btn} bg-green-700 text-white hover:bg-green-800`}>
                    {s.status === "SUSPENDED" ? "Yeniden aktifleştir" : "Onayla"}
                  </button>
                </form>
              )}
              {s.status === "PENDING" && (
                <form action={rejectStore.bind(null, s.id)} className="flex gap-2">
                  <input
                    name="reason"
                    placeholder="Red gerekçesi"
                    aria-label="Red gerekçesi"
                    maxLength={300}
                    className="h-10 rounded-xl border border-line px-3 text-sm w-56"
                  />
                  <button className={`${btn} border border-line hover:bg-page`}>Reddet</button>
                </form>
              )}
              {s.status === "APPROVED" && (
                <form action={suspendStore.bind(null, s.id)}>
                  <button className={`${btn} border border-red-200 text-red-700 hover:bg-red-50`}>Askıya al</button>
                </form>
              )}
              {(s.status === "APPROVED" || s.status === "SUSPENDED") && (
                <form action={setStoreCommission.bind(null, s.id)} className="flex items-center gap-2 ml-auto">
                  <label htmlFor={`rate-${s.id}`} className="text-sm text-muted">Özel komisyon %</label>
                  <input
                    id={`rate-${s.id}`}
                    name="rate"
                    inputMode="decimal"
                    defaultValue={s.commissionRate ? s.commissionRate.toString() : ""}
                    placeholder="kategori oranı"
                    className="h-10 rounded-xl border border-line px-3 text-sm w-28"
                  />
                  <button className={`${btn} border border-line hover:bg-page`}>Kaydet</button>
                </form>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
