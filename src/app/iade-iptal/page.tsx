import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { company } from "@/lib/company";

export const metadata: Metadata = { title: "İade ve İptal Koşulları" };

export default function ReturnsPage() {
  return (
    <LegalPage title="İade ve İptal Koşulları">
      <h2>Cayma hakkı</h2>
      <p>
        Mesafeli satış sözleşmelerinde alıcı, ürünü teslim aldığı tarihten itibaren <strong>14 gün</strong> içinde,
        herhangi bir gerekçe göstermeden ve cezai şart ödemeden sözleşmeden cayma hakkına sahiptir. Cayma hakkını
        kullanmak için ürünü satıcıya bildirmen ve ürünü kullanılmamış, yeniden satılabilir durumda göndermen gerekir.
      </p>

      <h2>Cayma hakkının kullanılamadığı durumlar</h2>
      <p>Mevzuat gereği aşağıdaki gibi ürünlerde cayma hakkı kullanılamaz (liste örnektir, tam kapsam için ilgili yönetmeliğe bakınız):</p>
      <ul>
        <li>Alıcının istekleri veya kişisel ihtiyaçları doğrultusunda hazırlanan, kişiye özel ürünler</li>
        <li>Çabuk bozulabilen veya son kullanma tarihi geçebilecek ürünler</li>
        <li>Teslimden sonra ambalajı, bandı veya mührü açılmış; sağlık ve hijyen açısından iadesi uygun olmayan ürünler (iç giyim, kozmetik gibi)</li>
        <li>Teslimden sonra başka ürünlerle karışan ve ayrıştırılması mümkün olmayan ürünler</li>
        <li>Ambalajı açılmış kitap, dijital içerik ve yazılım gibi tekrar kopyalanabilen ürünler</li>
      </ul>

      <h2>İade süreci</h2>
      <ol>
        <li>Siparişini <Link href="/siparislerim">Siparişlerim</Link> sayfasından bul ve sipariş numaranı not al.</li>
        <li>İade talebini sipariş numarası ve gerekçenle birlikte <strong>{company.email}</strong> adresine bildir.</li>
        <li>Talebin onaylanınca ürünü satıcının bildirdiği adrese, faturası ve eksiksiz ambalajıyla gönder.</li>
        <li>Ürün satıcıya ulaşıp kontrol edildikten sonra ödemen, mevzuattaki süre içinde ödeme yaptığın karta iade edilir.</li>
      </ol>
      <p>İade kargo masrafının kime ait olduğu mevzuata ve satıcının ürün sayfasında belirttiği koşullara göre belirlenir.</p>

      <h2>Hatalı veya hasarlı ürün</h2>
      <p>
        Ürün hasarlı, eksik veya sipariş ettiğinden farklı geldiyse teslim tarihinden itibaren en kısa sürede fotoğraflarıyla
        birlikte bize bildir. Bu durumda iade hakkın 14 günlük cayma süresiyle sınırlı değildir; ayıplı mal hükümleri geçerlidir.
      </p>

      <h2>Sipariş iptali</h2>
      <p>
        Ürün henüz kargoya verilmediyse siparişinin iptalini sipariş numaranla destek ekibimizden talep edebilirsin.
        Kargoya verilmiş siparişlerde iade süreci uygulanır.
      </p>
    </LegalPage>
  );
}
