import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Hakkımızda" };

export default function AboutPage() {
  return (
    <LegalPage title="Hakkımızda" legal={false}>
      <p>
        Kerva, Türkiye&apos;nin dört bir yanındaki satıcıları ve alıcıları tek bir güvenli pazaryerinde buluşturur.
        Elektronikten modaya, ev ve yaşam ürünlerinden kitaba kadar her kategoride, yasal olarak satışı serbest olan
        ürünler Kerva&apos;da yer alabilir.
      </p>

      <h2>Neye inanıyoruz</h2>
      <ul>
        <li>
          <strong>Güvenli ödeme:</strong> Kart bilgilerin Kerva&apos;ya gelmez. Ödemeler, lisanslı ödeme kuruluşu
          iyzico&apos;nun güvenli sayfasında alınır.
        </li>
        <li>
          <strong>Şeffaf komisyon:</strong> Satıcılardan alınan komisyon kategori bazında belirlenir ve satıcılara
          açıkça bildirilir.
        </li>
        <li>
          <strong>Küçük esnaftan büyük markaya herkese yer:</strong> Mağaza açmak için kısa bir başvuru yeterli.
        </li>
      </ul>

      <h2>Bizimle çalış</h2>
      <p>
        Ürünlerini milyonlarca kişiye ulaştırmak istiyorsan <Link href="/satici-ol">Kerva&apos;da satış yap</Link>.
        Sorun veya önerilerin için <Link href="/iletisim">bize ulaşabilirsin</Link>.
      </p>
    </LegalPage>
  );
}
