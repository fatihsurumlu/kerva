import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { setCategoryCommission, setCategoryCommissionSingle } from "@/app/actions/admin";

export const metadata: Metadata = { title: "Komisyon oranları" };

export default async function AdminCategoriesPage() {
  await requireAdmin("/yonetim/kategoriler");
  const parents = await db.category.findMany({
    where: { parentId: null },
    include: { children: { orderBy: { sortOrder: "asc" } } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        Her satıştan, ürünün kategorisindeki oran kadar komisyon kesilir. Mağazaya özel oran varsa o geçerli olur
        (Satıcılar sayfasından ayarlanır). Ana kategoriyi değiştirirsen alt kategoriler de aynı orana güncellenir.
        Değişiklik sadece yeni siparişleri etkiler; eski siparişlerin oranı sipariş anında kaydedilmiştir.
      </p>

      <ul className="flex flex-col gap-4">
        {parents.map((p) => (
          <li key={p.id} className="bg-white rounded-2xl border border-line">
            <RateRow
              name={p.name}
              rate={p.commissionRate.toString()}
              action={setCategoryCommission.bind(null, p.id)}
              id={p.id}
              strong
              buttonLabel="Kaydet (alt kategoriler dahil)"
            />
            <ul className="divide-y divide-line border-t border-line">
              {p.children.map((c) => (
                <li key={c.id}>
                  <RateRow
                    name={c.name}
                    rate={c.commissionRate.toString()}
                    action={setCategoryCommissionSingle.bind(null, c.id)}
                    id={c.id}
                    buttonLabel="Kaydet"
                  />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RateRow({
  name,
  rate,
  action,
  id,
  strong,
  buttonLabel,
}: {
  name: string;
  rate: string;
  action: (formData: FormData) => Promise<void>;
  id: string;
  strong?: boolean;
  buttonLabel: string;
}) {
  return (
    <form action={action} className="px-5 py-3 flex flex-wrap items-center gap-3">
      <label htmlFor={`cat-${id}`} className={`flex-1 min-w-40 ${strong ? "font-bold" : "pl-4 text-sm"}`}>
        {name}
      </label>
      <span className="text-sm text-muted">Komisyon %</span>
      <input
        id={`cat-${id}`}
        name="rate"
        inputMode="decimal"
        defaultValue={rate}
        className="h-10 rounded-xl border border-line px-3 text-sm w-24"
      />
      <button className="h-10 px-4 rounded-xl border border-line text-sm font-semibold hover:bg-page">{buttonLabel}</button>
    </form>
  );
}
