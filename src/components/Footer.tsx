import Link from "next/link";

const COLUMNS = [
  {
    title: "Kurumsal",
    links: [
      { href: "/hakkimizda", label: "Hakkımızda" },
      { href: "/iletisim", label: "İletişim" },
      { href: "/satici-ol", label: "Kerva'da Satış Yap" },
      { href: "/satici-sartlari", label: "Satıcı Hizmet Şartları" },
    ],
  },
  {
    title: "Yardım",
    links: [
      { href: "/sss", label: "Sıkça Sorulan Sorular" },
      { href: "/iade-iptal", label: "İade ve İptal Koşulları" },
      { href: "/mesafeli-satis", label: "Mesafeli Satış Sözleşmesi" },
      { href: "/kvkk", label: "KVKK Aydınlatma Metni" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-white border-t border-line mt-12">
      <div className="max-w-7xl mx-auto px-4 py-10 grid gap-8 sm:grid-cols-3 text-sm">
        <div>
          <p className="text-2xl font-extrabold text-brand">kerva</p>
          <p className="mt-2 text-muted">Ne lazımsa burada.</p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title} className="flex flex-col gap-2">
            <p className="font-semibold">{col.title}</p>
            {col.links.map((l) => (
              <Link key={l.href} href={l.href} className="text-muted hover:text-ink">
                {l.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-muted pb-6">© {new Date().getFullYear()} Kerva. Tüm hakları saklıdır.</p>
    </footer>
  );
}
