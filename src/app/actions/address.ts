"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { CITIES } from "@/lib/cities";

export type AddressFormState = { error?: string } | undefined;

// "0532 123 45 67", "5321234567", "+90 532..." gibi yazımları +905321234567 biçimine çevirir.
function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const local = digits.replace(/^(90|0)/, "");
  return /^5\d{9}$/.test(local) ? `+90${local}` : null;
}

const addressSchema = z.object({
  title: z.string().trim().min(1, "Adres başlığı gir (ör. Ev)").max(30),
  fullName: z.string().trim().min(3, "Alıcının adını ve soyadını gir").max(80),
  phone: z.string().trim(),
  city: z.enum(CITIES, "İl seç"),
  district: z.string().trim().min(2, "İlçe gir").max(50),
  line: z.string().trim().min(10, "Açık adresi biraz daha detaylı yaz").max(250),
  postalCode: z.string().trim().max(10).optional(),
});

export async function addAddress(_prev: AddressFormState, formData: FormData): Promise<AddressFormState> {
  const session = await requireSession();
  const parsed = addressSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const phone = normalizePhone(parsed.data.phone);
  if (!phone) return { error: "Geçerli bir cep telefonu numarası gir (5xx xxx xx xx)" };

  await db.address.create({
    data: { ...parsed.data, phone, postalCode: parsed.data.postalCode || null, userId: session.userId },
  });

  revalidatePath("/hesabim/adresler");
  revalidatePath("/odeme");
  const next = formData.get("next");
  redirect(typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/hesabim/adresler");
}

export async function deleteAddress(addressId: string) {
  const session = await requireSession();
  await db.address.deleteMany({ where: { id: addressId, userId: session.userId } });
  revalidatePath("/hesabim/adresler");
}
