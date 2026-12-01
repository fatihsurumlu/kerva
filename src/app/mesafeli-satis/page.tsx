import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { company } from "@/lib/company";

export const metadata: Metadata = { title: "Mesafeli Satış Sözleşmesi" };

export default function DistanceSalesPage() {
  return (
    <LegalPage title="Mesafeli Satış Sözleşmesi ve Ön Bilgilendirme">
      <h2>Madde 1 – Taraflar</h2>
      <p>
        <strong>SATICI:</strong> Siparişteki her ürünün sayfasında ve sipariş özetinde unvanı, adresi ve iletişim
        bilgileriyle gösterilen mağaza.
        <br />
        <strong>ARACI HİZMET SAĞLAYICI:</strong> {company.legalName}, MERSİS: {company.mersisNo}, Adres: {company.address},
        E-posta: {company.email}. Kerva, satıcı ile alıcıyı buluşturan elektronik ticaret pazaryeridir; satış sözleşmesinin
        tarafı değildir.
        <br />
        <strong>ALICI:</strong> Siteden sipariş veren ve sipariş sırasında bilgilerini beyan eden kişi.
      </p>

      <h2>Madde 2 – Konu</h2>
      <p>
        Bu sözleşmenin konusu, ALICI&apos;nın Kerva üzerinden SATICI&apos;dan elektronik ortamda sipariş verdiği ürünün
        satışı ve teslimi ile 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği
        hükümlerinin uygulanmasıdır.
      </p>

      <h2>Madde 3 – Ürün ve bedel</h2>
      <p>
        Ürünün adı, adedi, KDV dahil satış bedeli ve varsa kargo bedeli sipariş özetinde gösterilir. ALICI, sipariş
        vermeden önce bu bilgileri okuyup onayladığını kabul eder.
      </p>

      <h2>Madde 4 – Ödeme</h2>
      <p>
        Ödeme kredi/banka kartı ile ödeme kuruluşu iyzico&apos;nun güvenli ödeme sayfasında yapılır. Kart bilgileri
        Kerva tarafından alınmaz ve saklanmaz.
      </p>

      <h2>Madde 5 – Teslimat</h2>
      <p>
        Ürün, ALICI&apos;nın sipariş sırasında belirttiği adrese SATICI tarafından kargo ile gönderilir. Teslimat, yasal
        30 günlük süreyi aşmamak üzere SATICI tarafından yapılır. Birden fazla satıcının ürünü içeren siparişlerde ürünler
        ayrı paketlerle ve farklı zamanlarda teslim edilebilir. ALICI teslimat sırasında paketi kontrol etmeli, hasarlı
        paketi teslim almayıp tutanak tutturmalıdır.
      </p>

      <h2>Madde 6 – Cayma hakkı</h2>
      <p>
        ALICI, ürünün teslim tarihinden itibaren 14 gün içinde herhangi bir gerekçe göstermeden ve cezai şart ödemeden
        sözleşmeden cayma hakkına sahiptir. Cayma bildirimi SATICI&apos;ya veya Kerva&apos;ya yazılı olarak (e-posta dahil)
        yapılır. Cayma halinde SATICI, bildirimin kendisine ulaşmasından itibaren 14 gün içinde ürün bedelini ALICI&apos;ya
        iade eder. Ürün, kullanılmamış ve yeniden satılabilir durumda, faturası ve eksiksiz ambalajıyla iade edilmelidir.
        İade kargo masrafı mevzuata ve ürün sayfasındaki koşullara göre belirlenir. Ayrıntılar için{" "}
        <Link href="/iade-iptal">İade ve İptal Koşulları</Link> sayfasına bakınız.
      </p>

      <h2>Madde 7 – Cayma hakkının kullanılamayacağı ürünler</h2>
      <p>
        Mesafeli Sözleşmeler Yönetmeliği&apos;nde sayılan; kişiye özel hazırlanan ürünler, çabuk bozulabilen veya son
        kullanma tarihi geçebilecek ürünler, teslimden sonra ambalajı açılmış hijyen ve sağlık açısından iadesi uygun
        olmayan ürünler, tekrar kopyalanabilen ambalajı açılmış dijital içerikler gibi ürünlerde cayma hakkı kullanılamaz.
      </p>

      <h2>Madde 8 – Ayıplı ürün</h2>
      <p>
        Ürünün ayıplı çıkması halinde ALICI, 6502 sayılı Kanun&apos;un ayıplı mala ilişkin hükümlerinden doğan
        seçimlik haklarını SATICI&apos;ya karşı kullanabilir.
      </p>

      <h2>Madde 9 – Kişisel veriler</h2>
      <p>
        Kişisel veriler <Link href="/kvkk">KVKK Aydınlatma Metni</Link>&apos;nde açıklanan amaçlarla işlenir.
      </p>

      <h2>Madde 10 – Uyuşmazlıkların çözümü</h2>
      <p>
        Bu sözleşmeden doğan uyuşmazlıklarda, her yıl güncellenen parasal sınırlar dahilinde ALICI&apos;nın yerleşim
        yerindeki veya ürünün satın alındığı yerdeki Tüketici Hakem Heyetleri ile Tüketici Mahkemeleri yetkilidir.
      </p>

      <h2>Madde 11 – Yürürlük</h2>
      <p>
        ALICI, sipariş vermekle bu sözleşmenin tüm koşullarını ve ön bilgilendirmeyi okuyup elektronik ortamda onayladığını
        kabul eder.
      </p>
    </LegalPage>
  );
}
