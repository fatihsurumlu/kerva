import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { company } from "@/lib/company";

export const metadata: Metadata = { title: "KVKK Aydınlatma Metni" };

export default function KvkkPage() {
  return (
    <LegalPage title="KVKK Aydınlatma Metni">
      <p>
        6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;) uyarınca, kişisel verilerin hangi amaçla işlendiği,
        kimlere aktarıldığı ve haklarının neler olduğu hakkında seni bilgilendirmek isteriz.
      </p>

      <h2>1. Veri sorumlusu</h2>
      <p>
        {company.legalName} (&quot;{company.brand}&quot;) — MERSİS: {company.mersisNo}
        <br />
        Adres: {company.address}
        <br />
        E-posta: {company.email} · KEP: {company.kepAddress}
      </p>

      <h2>2. İşlenen kişisel veriler</h2>
      <ul>
        <li><strong>Kimlik:</strong> ad, soyad</li>
        <li><strong>İletişim:</strong> e-posta adresi, telefon numarası, teslimat adresi</li>
        <li><strong>Müşteri işlemi:</strong> sipariş, sepet ve iade bilgileri</li>
        <li><strong>İşlem güvenliği:</strong> oturum çerezi, IP adresi, giriş kayıtları</li>
        <li>
          <strong>Satıcılar için ek olarak:</strong> vergi/TC kimlik numarası, IBAN, mağaza bilgileri
        </li>
      </ul>
      <p>
        Kart bilgilerin Kerva tarafından alınmaz ve saklanmaz; ödeme, ödeme kuruluşunun (iyzico) sayfasında alınır.
      </p>

      <h2>3. İşleme amaçları</h2>
      <ul>
        <li>Üyelik oluşturmak ve hesabını yönetmek</li>
        <li>Siparişleri almak, ödemeyi doğrulamak, ürünleri teslim etmek ve iade süreçlerini yürütmek</li>
        <li>Satıcı başvurularını değerlendirmek ve satıcı ödemelerini yapmak</li>
        <li>Müşteri destek taleplerini yanıtlamak</li>
        <li>Güvenliği sağlamak, dolandırıcılığı önlemek</li>
        <li>Yasal yükümlülükleri (vergi, e-ticaret mevzuatı vb.) yerine getirmek</li>
      </ul>

      <h2>4. Verilerin aktarıldığı taraflar</h2>
      <ul>
        <li><strong>Satıcılar:</strong> siparişi teslim edebilmeleri için ad, telefon ve teslimat adresin</li>
        <li><strong>Kargo firmaları:</strong> teslimat için gerekli bilgiler</li>
        <li><strong>Ödeme kuruluşu (iyzico):</strong> ödemenin alınması için gerekli bilgiler</li>
        <li><strong>Yetkili kamu kurum ve kuruluşları:</strong> mevzuatın gerektirdiği durumlarda</li>
        <li><strong>Barındırma ve altyapı hizmeti sağlayıcıları:</strong> sitenin ve veritabanının çalıştırılması için</li>
      </ul>

      <h2>5. Toplama yöntemi ve hukuki sebepler</h2>
      <p>
        Verilerin web sitesi üzerinden, üyelik ve sipariş formları aracılığıyla elektronik ortamda toplanır. İşleme
        faaliyetleri; bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması, hukuki yükümlülüğün yerine
        getirilmesi ve ilgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla veri sorumlusunun meşru
        menfaati hukuki sebeplerine dayanır (KVKK m.5/2).
      </p>

      <h2>6. Haklarınız</h2>
      <p>KVKK m.11 uyarınca şu haklara sahipsin:</p>
      <ul>
        <li>Kişisel verilerinin işlenip işlenmediğini öğrenme ve işlenmişse bilgi talep etme</li>
        <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme</li>
        <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme</li>
        <li>Eksik veya yanlış işlenmişse düzeltilmesini isteme</li>
        <li>Kanunda öngörülen şartlar çerçevesinde silinmesini veya yok edilmesini isteme</li>
        <li>Bu işlemlerin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme</li>
        <li>İşlenen verilerin analiz edilmesi suretiyle aleyhine bir sonucun ortaya çıkmasına itiraz etme</li>
        <li>Kanuna aykırı işleme nedeniyle zarara uğramışsan zararın giderilmesini talep etme</li>
      </ul>

      <h2>7. Başvuru</h2>
      <p>
        Haklarına ilişkin taleplerini {company.email} adresine e-posta ile veya yukarıdaki adrese yazılı olarak
        iletebilirsin. Talepler, niteliğine göre en geç otuz gün içinde sonuçlandırılır.
      </p>
    </LegalPage>
  );
}
