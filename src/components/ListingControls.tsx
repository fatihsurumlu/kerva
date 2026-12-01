import Link from "next/link";
import { SORT_OPTIONS, type SortKey } from "@/lib/catalog";

// Sıralama bağlantıları ve sayfa geçişi. Bağlantılar URL parametresiyle çalışır,
// böylece sayfa JavaScript olmadan da çalışır ve Google tarafından taranabilir.

function buildHref(basePath: string, params: Record<string, string | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function SortBar({ basePath, sort, extra = {} }: { basePath: string; sort: SortKey; extra?: Record<string, string> }) {
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      {(Object.keys(SORT_OPTIONS) as SortKey[]).map((key) => (
        <Link
          key={key}
          href={buildHref(basePath, { ...extra, sirala: key })}
          className={`h-10 px-4 inline-flex items-center rounded-full border ${
            key === sort ? "bg-ink text-white border-ink" : "bg-white border-line hover:border-ink"
          }`}
        >
          {SORT_OPTIONS[key].label}
        </Link>
      ))}
    </div>
  );
}

export function Pagination({
  basePath,
  page,
  totalPages,
  params,
}: {
  basePath: string;
  page: number;
  totalPages: number;
  params: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav className="flex justify-center items-center gap-3 mt-8 text-sm" aria-label="Sayfalar">
      {page > 1 && (
        <Link href={buildHref(basePath, { ...params, sayfa: String(page - 1) })} className="h-10 px-4 inline-flex items-center rounded-xl border border-line bg-white">
          Önceki
        </Link>
      )}
      <span className="text-muted">
        Sayfa {page} / {totalPages}
      </span>
      {page < totalPages && (
        <Link href={buildHref(basePath, { ...params, sayfa: String(page + 1) })} className="h-10 px-4 inline-flex items-center rounded-xl border border-line bg-white">
          Sonraki
        </Link>
      )}
    </nav>
  );
}
