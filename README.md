# Kerva

Çok satıcılı online pazaryeri. Next.js 15, TypeScript, Tailwind CSS, PostgreSQL ve Prisma ile yazıldı.

## Kurulum (ilk kez)

1. **Node.js 20 veya üstü** kurulu olmalı. Kontrol: `node -v`
2. Paketleri kur:
   ```bash
   npm install
   ```
3. **Veritabanı oluştur.** En kolay yol ücretsiz [Neon](https://neon.tech) hesabı:
   - Neon'da yeni proje aç, bölge olarak Frankfurt'u seç.
   - "Connection string" adresini kopyala.
4. `.env.example` dosyasını `.env` adıyla kopyala ve doldur:
   - `DATABASE_URL`: Neon'dan kopyaladığın adres
   - `AUTH_SECRET`: şu komutun çıktısı
     ```bash
     node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
     ```
5. Tabloları oluştur ve örnek verileri ekle:
   ```bash
   npx prisma migrate dev --name init
   npm run db:seed
   ```
6. Siteyi başlat:
   ```bash
   npm run dev
   ```
   Tarayıcıda http://localhost:3000 adresini aç.

## Örnek hesaplar (sadece geliştirme için)

| Rol      | E-posta              | Şifre          |
|----------|----------------------|----------------|
| Yönetici | admin@kerva.local    | Admin12345!    |
| Satıcı   | satici@kerva.local   | Satici12345!   |

Canlıya çıkmadan önce bu hesapları silmeyi veya şifrelerini değiştirmeyi unutma.

## Faydalı komutlar

- `npm run db:studio`: Veritabanını tarayıcıda tablo olarak görüp düzenle
- `npx prisma migrate dev --name aciklama`: Şemayı değiştirdikten sonra veritabanını güncelle

## Klasör yapısı

```
prisma/
  schema.prisma     Veritabanı tabloları
  seed.ts           Örnek veriler
src/
  app/              Sayfalar (klasör adı = adres)
    page.tsx        Ana sayfa (/)
    kategori/[slug] Kategori sayfası (/kategori/elektronik)
    urun/[slug]     Ürün detay (/urun/demo-kablosuz-kulaklik)
    ara/            Arama (/ara?q=kulaklik)
    giris/, kayit/  Giriş ve üyelik
    actions/        Sunucuda çalışan form işlemleri
  components/       Tekrar kullanılan parçalar (başlık, ürün kartı...)
  lib/              Yardımcılar (veritabanı, oturum, fiyat biçimi)
```

## Yol haritası

- [x] Aşama 1: İskelet, veritabanı, üyelik, ürün listeleme ve detay
- [ ] Aşama 2: Sepet, adresler, sipariş ve iyzico ödeme
- [ ] Aşama 3: Satıcı paneli ve yönetim paneli
