"use server";
// "Server Action": formlar bu fonksiyonları doğrudan çağırır, kod sadece sunucuda çalışır.

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/auth";

export type FormState = { error?: string } | undefined;

// Girişten sonra kullanıcıyı geldiği sayfaya geri gönder. Sadece site içi adreslere izin ver.
function safeNext(value: FormDataEntryValue | null): string {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

const registerSchema = z.object({
  name: z.string().trim().min(2, "Ad soyad en az 2 karakter olmalı"),
  email: z.string().trim().toLowerCase().email("Geçerli bir e-posta adresi gir"),
  password: z.string().min(8, "Şifre en az 8 karakter olmalı"),
});

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { name, email, password } = parsed.data;
  const exists = await db.user.findUnique({ where: { email } });
  if (exists) return { error: "Bu e-posta ile zaten bir hesap var" };

  const user = await db.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10) },
  });
  await createSession({ userId: user.id, role: user.role, name: user.name });
  redirect(safeNext(formData.get("next")));
}

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Geçerli bir e-posta adresi gir"),
  password: z.string().min(1, "Şifre gir"),
});

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  // E-posta mı şifre mi yanlış, bunu bilerek söylemiyoruz (hesap tahminini zorlaştırır).
  const ok = user && (await bcrypt.compare(parsed.data.password, user.passwordHash));
  if (!user || !ok) return { error: "E-posta veya şifre hatalı" };

  await createSession({ userId: user.id, role: user.role, name: user.name });
  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
