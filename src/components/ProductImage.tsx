// Ürünün görseli varsa onu, yoksa ürün adından üretilen renkli bir yer tutucu gösterir.
export default function ProductImage({
  src,
  title,
  className = "",
}: {
  src?: string | null;
  title: string;
  className?: string;
}) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={title} className={`object-cover ${className}`} />;
  }

  // Aynı ürün her zaman aynı rengi alsın diye addan basit bir sayı türetiyoruz.
  let hash = 0;
  for (const ch of title) hash = (hash * 31 + ch.charCodeAt(0)) % 360;

  return (
    <div
      role="img"
      aria-label={title}
      className={`flex items-center justify-center ${className}`}
      style={{ background: `hsl(${hash} 70% 92%)`, color: `hsl(${hash} 45% 35%)` }}
    >
      <span className="text-5xl font-extrabold">{title.replace(/^Demo\s+/, "").charAt(0)}</span>
    </div>
  );
}
