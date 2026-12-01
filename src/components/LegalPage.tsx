import { company, LEGAL_UPDATED } from "@/lib/company";

// Yasal ve bilgi sayfaları için ortak çerçeve (başlık, güncelleme tarihi, taslak uyarısı).
export default function LegalPage({
  title,
  legal = true,
  children,
}: {
  title: string;
  legal?: boolean; // true ise "taslaktır" uyarısı gösterilebilir
  children: React.ReactNode;
}) {
  return (
    <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-line p-6 sm:p-10">
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="text-sm text-muted mt-1">Son güncelleme: {LEGAL_UPDATED}</p>

      {legal && !company.legalReviewed && (
        <div role="note" className="mt-5 rounded-xl bg-amber-50 text-amber-900 text-sm px-4 py-3">
          Bu metin bir taslaktır ve henüz hukuki incelemeden geçmemiştir. Şirket bilgileri
          (<code>src/lib/company.ts</code>) doldurulup bir avukat tarafından onaylanmadan canlıya alınmamalıdır.
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4 text-[15px] leading-relaxed [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:flex [&_ol]:flex-col [&_ol]:gap-1 [&_a]:text-brand [&_a]:underline">
        {children}
      </div>
    </article>
  );
}
