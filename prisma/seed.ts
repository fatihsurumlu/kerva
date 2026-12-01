// Geliştirme için örnek veriler: kategoriler, bir yönetici, bir demo satıcı ve demo ürünler.
// Çalıştırmak için: npm run db:seed
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { slugify } from "../src/lib/slug";

const prisma = new PrismaClient();

const categoryTree: { name: string; commission: number; children: string[] }[] = [
  { name: "Elektronik", commission: 8, children: ["Cep Telefonu", "Bilgisayar", "Kulaklık & Ses"] },
  { name: "Moda", commission: 15, children: ["Kadın", "Erkek", "Ayakkabı & Çanta"] },
  { name: "Ev & Yaşam", commission: 12, children: ["Mutfak", "Ev Tekstili", "Dekorasyon"] },
  { name: "Süpermarket", commission: 6, children: ["Gıda", "Temizlik"] },
  { name: "Kozmetik", commission: 14, children: ["Cilt Bakımı", "Makyaj"] },
  { name: "Spor & Outdoor", commission: 12, children: ["Spor Giyim", "Kamp"] },
  { name: "Kitap & Hobi", commission: 10, children: ["Kitap", "Oyuncak"] },
  { name: "Anne & Bebek", commission: 10, children: ["Bebek Bakım"] },
];

const demoProducts = [
  { cat: "Kulaklık & Ses", title: "Demo Kablosuz Kulaklık", brand: "DemoMarka", price: 899.9, compare: 1199.9, stock: 40 },
  { cat: "Cep Telefonu", title: "Demo Telefon Kılıfı Şeffaf", brand: "DemoMarka", price: 149.9, stock: 200 },
  { cat: "Bilgisayar", title: "Demo Kablosuz Mouse", brand: "DemoMarka", price: 249.9, compare: 299.9, stock: 75 },
  { cat: "Kadın", title: "Demo Pamuklu Kadın Tişört", brand: "DemoGiyim", price: 199.9, stock: 120 },
  { cat: "Erkek", title: "Demo Erkek Sweatshirt", brand: "DemoGiyim", price: 449.9, compare: 599.9, stock: 60 },
  { cat: "Ayakkabı & Çanta", title: "Demo Günlük Sneaker", brand: "DemoAdım", price: 1299.9, stock: 30 },
  { cat: "Mutfak", title: "Demo Döküm Tava 28 cm", brand: "DemoEv", price: 749.9, compare: 899.9, stock: 25 },
  { cat: "Ev Tekstili", title: "Demo Çift Kişilik Nevresim Takımı", brand: "DemoEv", price: 649.9, stock: 45 },
  { cat: "Gıda", title: "Demo Türk Kahvesi 250 g", brand: "DemoLezzet", price: 129.9, stock: 300 },
  { cat: "Cilt Bakımı", title: "Demo Nemlendirici Krem 50 ml", brand: "DemoBakım", price: 289.9, stock: 90 },
  { cat: "Kamp", title: "Demo 3 Kişilik Kamp Çadırı", brand: "DemoDoğa", price: 1899.9, compare: 2299.9, stock: 12 },
  { cat: "Kitap", title: "Demo Roman Kitabı", brand: "DemoYayın", price: 99.9, stock: 150 },
];

async function main() {
  // Kategoriler
  const categoryIds = new Map<string, string>();
  for (const [i, top] of categoryTree.entries()) {
    const parent = await prisma.category.upsert({
      where: { slug: slugify(top.name) },
      update: {},
      create: { name: top.name, slug: slugify(top.name), sortOrder: i, commissionRate: top.commission },
    });
    categoryIds.set(top.name, parent.id);
    for (const [j, child] of top.children.entries()) {
      const c = await prisma.category.upsert({
        where: { slug: slugify(child) },
        update: {},
        create: {
          name: child,
          slug: slugify(child),
          sortOrder: j,
          parentId: parent.id,
          commissionRate: top.commission,
        },
      });
      categoryIds.set(child, c.id);
    }
  }

  // Yönetici ve demo satıcı (şifreleri ilk girişten sonra değiştir!)
  const adminHash = await bcrypt.hash("Admin12345!", 10);
  await prisma.user.upsert({
    where: { email: "admin@kerva.local" },
    update: {},
    create: { email: "admin@kerva.local", name: "Kerva Yönetici", passwordHash: adminHash, role: "ADMIN" },
  });

  const sellerHash = await bcrypt.hash("Satici12345!", 10);
  const seller = await prisma.user.upsert({
    where: { email: "satici@kerva.local" },
    update: {},
    create: { email: "satici@kerva.local", name: "Demo Satıcı", passwordHash: sellerHash, role: "SELLER" },
  });

  const store = await prisma.store.upsert({
    where: { ownerId: seller.id },
    update: {},
    create: {
      ownerId: seller.id,
      name: "Demo Mağaza",
      slug: "demo-magaza",
      description: "Geliştirme için oluşturulmuş örnek mağaza.",
      status: "APPROVED",
    },
  });

  for (const p of demoProducts) {
    const slug = slugify(p.title);
    await prisma.product.upsert({
      where: { slug },
      update: {},
      create: {
        storeId: store.id,
        categoryId: categoryIds.get(p.cat)!,
        title: p.title,
        slug,
        brand: p.brand,
        description: `${p.title} için örnek ürün açıklaması. Bu ürün geliştirme amaçlı eklenmiştir.`,
        price: p.price,
        compareAtPrice: p.compare ?? null,
        stock: p.stock,
        images: [],
      },
    });
  }

  console.log("Örnek veriler eklendi.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
