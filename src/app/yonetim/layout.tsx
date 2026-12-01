import PanelNav from "@/components/PanelNav";

// Yönetim panelinin ortak çerçevesi. Yetki kontrolü her sayfada ve işlemde ayrıca yapılır.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <PanelNav
        title="Yönetim Paneli"
        links={[
          { href: "/yonetim", label: "Özet", exact: true },
          { href: "/yonetim/saticilar", label: "Satıcılar" },
          { href: "/yonetim/siparisler", label: "Siparişler" },
          { href: "/yonetim/urunler", label: "Ürünler" },
          { href: "/yonetim/kategoriler", label: "Komisyonlar" },
        ]}
      />
      {children}
    </div>
  );
}
