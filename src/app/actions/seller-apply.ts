"use server";

import { randomInt } from "node:crypto";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { slugify } from "@/lib/slug";
import { isValidTrIban, normalizeIban } from "@/lib/validators";

export type ApplyState = { error?: string } | undefined;

function normalizePhone(raw: string): string | null {
  const local = raw.replace(/\D/g, "").replace(/^(90|0)/, "");
  return /^[2-5]\d{9}$/.test(local) ? `+90${local}` : null;
}

async function uniqueStoreSlug(name: string): Promise<string> {
  const base = slugify(name) || "magaza";
  let candidate = base;
  while (await db.store.findUnique({ where: { slug: candidate }, select: { id: true } })) {
    candidate = `${base}-${randomInt(100, 9999)}`;
  }
  return candidate;
}

export async function applyAsSeller(_prev: ApplyState, formData: FormData): Promise<ApplyState> {
  const session = await requireSession(undefined, "/satici-ol");

  const existing = await db.store.findUnique({ where: { ownerId: session.userId }, select: { id: true } });
  if (existing) redirect("/satici");

  const text = (k: string) => String(formData.get(k) ?? "").trim();
  const name = text("name");
  const description = text("description");
  const taxNumber = text("taxNumber").replace(/\s/g, "");
  const iban = normalizeIban(text("iban"));
  const phone = normalizePhone(text("phone"));

  if (name.length < 3 || name.length > 50) return { error: "Mağaza adı 3-50 karakter olmalı" };
  if (description.length > 500) return { error: "Mağaza açıklaması en fazla 500 karakter olabilir" };
  if (!phone) return { error: "Geçerli bir telefon numarası gir" };
  if (!/^\d{10,11}$/.test(taxNumber)) return { error: "Vergi numarası (10 hane) veya TC kimlik numarası (11 hane) gir" };
  if (!isValidTrIban(iban)) return { error: "Geçerli bir IBAN gir (TR ile başlayan 26 karakter)" };
  if (formData.get("terms") !== "on") return { error: "Satıcı Hizmet Şartları'nı kabul etmelisin" };

  await db.store.create({
    data: {
      ownerId: session.userId,
      name,
      slug: await uniqueStoreSlug(name),
      description: description || null,
      phone,
      taxNumber,
      iban,
    },
  });

  redirect("/satici");
}
