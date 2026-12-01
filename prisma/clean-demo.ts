// Seed ile eklenen demo verilerini siler. Çalıştırmak için: npm run db:clean-demo
//
// Silinenler:
//  - "Demo Mağaza" ve ürünleri (bu ürünlerin test siparişleri ve sepet kayıtları dahil)
//  - Demo satıcı hesabı (satici@kerva.local)
//  - Varsayılan yönetici hesabı (admin@kerva.local), ama SADECE başka bir yönetici hesabı varsa
//
// Silinmeyenler: kategoriler, gerçek kullanıcılar ve gerçek mağazalar.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const demoStore = await prisma.store.findUnique({ where: { slug: "demo-magaza" } });

  if (demoStore) {
    // Önce demo ürünlerin sipariş kalemleri (ürün silinebilsin diye), sonra boşalan siparişler
    const items = await prisma.orderItem.deleteMany({ where: { storeId: demoStore.id } });
    const orders = await prisma.order.deleteMany({ where: { items: { none: {} } } });
    // Mağaza silinince ürünler ve onlara ait sepet kayıtları da silinir
    await prisma.store.delete({ where: { id: demoStore.id } });
    console.log(`Demo mağaza silindi (${items.count} sipariş kalemi, ${orders.count} boş sipariş temizlendi).`);
  } else {
    console.log("Demo mağaza bulunamadı, atlandı.");
  }

  try {
    const seller = await prisma.user.deleteMany({ where: { email: "satici@kerva.local", store: null } });
    if (seller.count) console.log("Demo satıcı hesabı silindi.");
  } catch {
    console.log("Demo satıcı hesabı silinemedi (siparişi olabilir), atlandı.");
  }

  const defaultAdmin = await prisma.user.findUnique({ where: { email: "admin@kerva.local" } });
  if (defaultAdmin) {
    const otherAdmins = await prisma.user.count({ where: { role: "ADMIN", id: { not: defaultAdmin.id } } });
    if (otherAdmins > 0) {
      try {
        await prisma.user.delete({ where: { id: defaultAdmin.id } });
        console.log("Varsayılan yönetici hesabı (admin@kerva.local) silindi.");
      } catch {
        console.log("Varsayılan yönetici hesabı silinemedi (siparişi olabilir). Şifresini değiştirmeyi unutma.");
      }
    } else {
      console.log(
        "Varsayılan yönetici hesabı KORUNDU: başka bir yönetici yok. Önce .env'ye ADMIN_EMAIL ve ADMIN_PASSWORD yazıp " +
          "'npm run db:seed' çalıştır, sonra bu komutu tekrar çalıştır.",
      );
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
