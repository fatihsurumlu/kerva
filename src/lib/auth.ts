import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@prisma/client";

// Oturum, imzalı bir JWT olarak httpOnly çerezde tutulur.
// httpOnly: tarayıcıdaki JavaScript çereze erişemez (XSS'e karşı koruma).

const COOKIE_NAME = "kerva_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 gün

export type Session = { userId: string; role: Role; name: string };

function getKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET tanımlı değil veya 32 karakterden kısa (.env dosyasına bak).");
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(session: Session) {
  const token = await new SignJWT(session)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getKey());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey());
    return { userId: payload.userId as string, role: payload.role as Role, name: payload.name as string };
  } catch {
    return null; // süresi dolmuş veya değiştirilmiş çerez
  }
}

export async function deleteSession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

// Sayfalarda kullanmak için: giriş yapılmamışsa giriş sayfasına gönderir.
// nextPath verilirse girişten sonra o sayfaya geri dönülür.
export async function requireSession(roles?: Role[], nextPath?: string): Promise<Session> {
  const session = await getSession();
  if (!session) redirect(nextPath ? `/giris?next=${encodeURIComponent(nextPath)}` : "/giris");
  if (roles && !roles.includes(session.role)) redirect("/");
  return session;
}
