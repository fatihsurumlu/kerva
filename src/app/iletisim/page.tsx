import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { company } from "@/lib/company";

export const metadata: Metadata = { title: "İletişim" };

export default function ContactPage() {
  return (
    <LegalPage title="İletişim" legal={false}>
      <p>Sipariş, ödeme, iade veya satıcılık ile ilgili sorularını bize iletebilirsin.</p>

      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[160px_1fr]">
        <dt className="font-semibold">Destek e-postası</dt>
        <dd>{company.email}</dd>
        <dt className="font-semibold">Telefon</dt>
        <dd>{company.phone}</dd>
        <dt className="font-semibold">Ticari ünvan</dt>
        <dd>{company.legalName}</dd>
        <dt className="font-semibold">Adres</dt>
        <dd>{company.address}</dd>
        <dt className="font-semibold">KEP adresi</dt>
        <dd>{company.kepAddress}</dd>
        <dt className="font-semibold">Vergi dairesi / no</dt>
        <dd>
          {company.taxOffice} / {company.taxNumber}
        </dd>
        <dt className="font-semibold">MERSİS no</dt>
        <dd>{company.mersisNo}</dd>
      </dl>

      <p>
        Mesajında sipariş numaranı (örn. KRV261201482913) yazarsan sana daha hızlı yardımcı olabiliriz. Sık sorulan
        soruların cevapları için <Link href="/sss">Sıkça Sorulan Sorular</Link> sayfasına bakabilirsin.
      </p>
    </LegalPage>
  );
}
