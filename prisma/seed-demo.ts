// Demo mağaza ve ürünleri de ekleyen seed. Çalıştırmak için: npm run db:seed:demo
// (Windows'ta ortam değişkeni sorunu yaşamamak için değişkeni burada ayarlıyoruz.)
process.env.SEED_DEMO = "true";
import("./seed");
