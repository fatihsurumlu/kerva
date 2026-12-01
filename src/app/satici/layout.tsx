import PanelNav from "@/components/PanelNav";

// Satıcı panelinin ortak çerçevesi. Yetki kontrolü her sayfada ve işlemde ayrıca yapılır.
export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <PanelNav
        title="Satıcı Paneli"
        links={[
          { href: "/satici", label: "Özet", exact: true },
          { href: "/satici/urunler", label: "Ürünlerim" },
          { href: "/satici/siparisler", label: "Siparişler" },
        ]}
      />
      {children}
    </div>
  );
}
