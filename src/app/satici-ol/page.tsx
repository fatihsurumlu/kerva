import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import SellerApplyForm from "@/components/SellerApplyForm";

export const metadata: Metadata = { title: "Kerva'da Satış Yap" };

const BENEFITS = [
  { title: "Kolay başlangıç", text: "Kısa bir başvuruyla mağazanı aç, ürünlerini panelden ekle." },
  { title: "Şeffaf komisyon", text: "Komisyon kategori bazında belirlenir ve başvurun onaylanınca sana bildirilir." },
  { title: "Güvenli ödeme", text: "Ödemeler iyzico ile alınır. Müşteri kart bilgisi sana da bize de ulaşmaz." },
];

export default async function BecomeSellerPage() {
  const session = await getSession();
  if (session) {
    const store = await db.store.findUnique({ where: { ownerId: session.userId }, select: { id: true } });
    if (store) redirect("/satici");
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <section className="rounded-3xl bg-brand text-white px-8 py-10 flex flex-col gap-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Kerva&apos;da satış yap</h1>
        <p className="text-white/85 max-w-xl">Ürünlerini Türkiye&apos;nin her yerindeki alıcılara ulaştır.</p>
      </section>

      <ul className="grid gap-4 sm:grid-cols-3">
        {BENEFITS.map((b) => (
          <li key={b.title} className="bg-white rounded-2xl border border-line p-5">
            <p className="font-bold">{b.title}</p>
            <p className="text-sm text-muted mt-1">{b.text}</p>
          </li>
        ))}
      </ul>

      <section className="bg-white rounded-3xl border border-line p-6 sm:p-8">
        <h2 className="text-xl font-bold mb-4">Satıcı başvurusu</h2>
        {session ? (
          <SellerApplyForm />
        ) : (
          <div className="flex flex-col gap-4 items-start">
            <p className="text-muted">Başvuru yapmak için önce giriş yapman veya üye olman gerekir.</p>
            <div className="flex gap-3">
              <Link href="/giris?next=/satici-ol" className="h-12 px-6 inline-flex items-center rounded-xl bg-brand text-white font-semibold hover:bg-brand-dark">
                Giriş Yap
              </Link>
              <Link href="/kayit?next=/satici-ol" className="h-12 px-6 inline-flex items-center rounded-xl border border-line font-semibold hover:bg-page">
                Üye Ol
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
