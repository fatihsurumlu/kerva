import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Sıkça Sorulan Sorular" };

const FAQ: { q: string; a: React.ReactNode }[] = [
  {
    q: "Kerva'dan nasıl alışveriş yaparım?",
    a: "Bir ürünü sepete ekle, teslimat adresini seç ve ödemeye geç. Ödemeyi iyzico'nun güvenli sayfasında tamamlayınca siparişin satıcıya iletilir. Alışveriş için üye olman gerekir.",
  },
  {
    q: "Kart bilgilerim güvende mi?",
    a: "Kart bilgilerin Kerva'ya gelmez ve burada saklanmaz. Ödeme, lisanslı ödeme kuruluşu iyzico'nun sayfasında alınır.",
  },
  {
    q: "Siparişimi nereden takip ederim?",
    a: (
      <>
        Giriş yaptıktan sonra <Link href="/siparislerim">Siparişlerim</Link> sayfasında her ürünün durumunu
        (hazırlanıyor, kargoda, teslim edildi) ve kargo takip numarasını görebilirsin.
      </>
    ),
  },
  {
    q: "Sepetimde birden fazla satıcının ürünü var, nasıl gönderilir?",
    a: "Her satıcı kendi ürününü ayrı gönderir. Bu yüzden tek siparişin ürünleri farklı günlerde ve farklı kargo firmalarıyla gelebilir. Her ürünün durumu ayrı gösterilir.",
  },
  {
    q: "Ürünü iade edebilir miyim?",
    a: (
      <>
        Mevzuattaki istisnalar dışında, ürünü teslim aldığın günden itibaren 14 gün içinde cayma hakkını kullanabilirsin.
        Ayrıntılar için <Link href="/iade-iptal">İade ve İptal Koşulları</Link> sayfasına bak.
      </>
    ),
  },
  {
    q: "Siparişimi iptal edebilir miyim?",
    a: "Ürün henüz kargoya verilmediyse destek ekibimize sipariş numaranla yazarak iptal talep edebilirsin. Kargoya verilmiş ürünlerde iade süreci geçerlidir.",
  },
  {
    q: "Fatura nasıl düzenlenir?",
    a: "Faturayı ürünü satan satıcı düzenler. Faturanla ilgili sorularda önce siparişteki satıcıyla, çözülmezse Kerva destek ekibiyle iletişime geçebilirsin.",
  },
  {
    q: "Kerva'da nasıl satış yaparım?",
    a: (
      <>
        <Link href="/satici-ol">Satıcı başvuru formunu</Link> doldur. Başvurun incelenip onaylandıktan sonra satıcı
        panelinden ürünlerini ekleyebilir ve siparişlerini yönetebilirsin.
      </>
    ),
  },
  {
    q: "Satıcılardan ne kadar komisyon alınıyor?",
    a: "Komisyon, ürünün kategorisine göre belirlenir ve başvurun onaylandığında sana bildirilir.",
  },
];

export default function FaqPage() {
  return (
    <LegalPage title="Sıkça Sorulan Sorular" legal={false}>
      <div className="flex flex-col gap-3">
        {FAQ.map((item) => (
          <details key={item.q} className="group rounded-xl border border-line px-4 py-3 open:bg-page">
            <summary className="cursor-pointer font-semibold list-none flex justify-between gap-4">
              {item.q}
              <span aria-hidden="true" className="text-muted group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-2 text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </LegalPage>
  );
}
