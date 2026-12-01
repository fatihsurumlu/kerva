import Link from "next/link";

const LINKS = [
  { href: "/siparislerim", label: "Siparişlerim" },
  { href: "/hesabim/adresler", label: "Adreslerim" },
];

export default function AccountNav({ active }: { active: string }) {
  return (
    <nav className="flex gap-2 mb-6" aria-label="Hesap">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={active === l.href ? "page" : undefined}
          className={`h-10 px-4 inline-flex items-center rounded-full text-sm font-semibold border ${
            active === l.href ? "bg-ink text-white border-ink" : "bg-white border-line hover:border-ink"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
