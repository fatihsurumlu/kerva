import "server-only";
import { redirect } from "next/navigation";
import { db } from "./db";
import { requireSession } from "./auth";

// Yetki kontrolleri. Hem sayfalarda hem de sunucu işlemlerinde (server action) çağrılır,
// çünkü sunucu işlemleri dışarıdan doğrudan çağrılabilen adreslerdir; sadece sayfayı
// korumak yetmez.

// Mağazası olan kullanıcı (onay durumu fark etmez).
export async function requireStore(nextPath: string) {
  const session = await requireSession(undefined, nextPath);
  const store = await db.store.findUnique({ where: { ownerId: session.userId } });
  if (!store) redirect("/satici-ol");
  return { session, store };
}

// Satış yapabilen (onaylı) mağaza sahibi.
export async function requireApprovedStore(nextPath: string) {
  const result = await requireStore(nextPath);
  if (result.store.status !== "APPROVED") redirect("/satici");
  return result;
}

// Yönetici. Rolü oturum çerezine değil, veritabanına bakarak doğrular.
export async function requireAdmin(nextPath: string) {
  const session = await requireSession(undefined, nextPath);
  const user = await db.user.findUnique({ where: { id: session.userId }, select: { role: true } });
  if (!user || user.role !== "ADMIN") redirect("/");
  return session;
}
