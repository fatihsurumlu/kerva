import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Satıcı Hizmet Şartları" };

export default function SellerTermsPage() {
  return (
    <LegalPage title="Satıcı Hizmet Şartları">
      <p>
        Bu şartlar, Kerva&apos;da mağaza açarak satış yapan kişi ve kuruluşlar (&quot;Satıcı&quot;) ile Kerva arasındaki
        temel kuralları özetler. Satıcı başvurusu yaparak bu şartları kabul etmiş sayılır.
      </p>

      <h2>1. Başvuru ve onay</h2>
      <ul>
        <li>Başvuru bilgilerinin (unvan, vergi/TC kimlik numarası, IBAN) doğru ve güncel olması gerekir.</li>
        <li>Kerva, başvuruyu onaylama, reddetme veya onaylanmış mağazayı askıya alma hakkını saklı tutar.</li>
        <li>IBAN, başvuruyu yapan kişi veya kuruluşa ait olmalıdır.</li>
      </ul>

      <h2>2. Satılabilecek ürünler</h2>
      <ul>
        <li>Türkiye&apos;de yasal olarak satışı serbest olan ürünler satılabilir.</li>
        <li>Yasaklı, sahte, çalıntı, fikri mülkiyet haklarını ihlal eden veya satışı izne bağlı ürünler (izin alınmadan) listelenemez.</li>
        <li>Ürün başlığı, açıklaması, görselleri ve fiyatı doğru olmalı; yanıltıcı bilgi verilmemelidir.</li>
      </ul>

      <h2>3. Sipariş, kargo ve fatura</h2>
      <ul>
        <li>Satıcı, ödemesi alınmış siparişleri hazırlayıp kargoya vermek ve panelden kargo takip numarasını girmekle yükümlüdür.</li>
        <li>Stok bilgisinin güncel tutulması satıcının sorumluluğundadır.</li>
        <li>Alıcıya düzenlenecek fatura/e-arşiv fatura satıcı tarafından düzenlenir; vergisel yükümlülükler satıcıya aittir.</li>
      </ul>

      <h2>4. Komisyon ve ödemeler</h2>
      <ul>
        <li>Her satıştan, ürünün kategorisine göre belirlenen komisyon kesilir. Güncel oranlar başvuru onayında satıcıya bildirilir.</li>
        <li>Satıcı hakedişleri, Kerva tarafından bildirilen ödeme takvimine göre başvuruda belirtilen IBAN&apos;a aktarılır.</li>
      </ul>

      <h2>5. İade ve müşteri memnuniyeti</h2>
      <p>
        Satıcı, mevzuattaki cayma ve ayıplı mal hükümlerine uymak zorundadır. İade ve şikayetler{" "}
        <Link href="/iade-iptal">İade ve İptal Koşulları</Link> çerçevesinde yürütülür.
      </p>

      <h2>6. Askıya alma ve sonlandırma</h2>
      <p>
        Kural ihlali, yoğun müşteri şikayeti veya yasal gereklilik halinde Kerva mağazayı geçici olarak askıya alabilir
        veya sözleşmeyi sonlandırabilir. Askıdaki mağazanın ürünleri sitede gösterilmez.
      </p>
    </LegalPage>
  );
}
