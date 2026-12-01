import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ürün görselleri ileride bir depolama servisinden (ör. Cloudflare R2) gelecek;
  // o zaman alan adını buraya ekleyeceğiz.
  images: { remotePatterns: [] },
};

export default nextConfig;
