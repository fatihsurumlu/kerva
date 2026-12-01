import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-line mt-12">
      <div className="max-w-7xl mx-auto px-4 py-10 grid gap-8 sm:grid-cols-3 text-sm">
        <div>
          <p className="text-2xl font-extrabold text-brand">kerva</p>
          <p className="mt-2 text-muted">Ne lazımsa burada.</p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="font-semibold">Kurumsal</p>
          <Link href="/satici-ol" className="text-muted hover:text-ink">Kerva&apos;da Satış Yap</Link>
          <Link href="/hakkimizda" className="text-muted hover:text-ink">Hakkımızda</Link>
        </div>
        <div className="flex flex-col gap-2">
          <p className="font-semibold">Yardım</p>
          <Link href="/kvkk" className="text-muted hover:text-ink">KVKK Aydınlatma Metni</Link>
          <Link href="/mesafeli-satis" className="text-muted hover:text-ink">Mesafeli Satış Sözleşmesi</Link>
        </div>
      </div>
      <p className="text-center text-xs text-muted pb-6">© {new Date().getFullYear()} Kerva</p>
    </footer>
  );
}
