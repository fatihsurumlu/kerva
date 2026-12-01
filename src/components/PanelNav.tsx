"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Satıcı ve yönetim panellerinin üstündeki sekme menüsü. Açık sayfayı vurgular.
export default function PanelNav({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string; exact?: boolean }[];
}) {
  const pathname = usePathname();

  return (
    <div className="mb-6 flex flex-col gap-3">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      <nav className="flex flex-wrap gap-2" aria-label={title}>
        {links.map((l) => {
          const active = l.exact ? pathname === l.href : pathname === l.href || pathname.startsWith(`${l.href}/`);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={`h-10 px-4 inline-flex items-center rounded-full text-sm font-semibold border ${
                active ? "bg-ink text-white border-ink" : "bg-white border-line hover:border-ink"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
