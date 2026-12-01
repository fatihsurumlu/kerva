import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import { login } from "@/app/actions/auth";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Giriş Yap" };

export default async function LoginPage() {
  if (await getSession()) redirect("/");

  return (
    <div className="max-w-md mx-auto bg-white rounded-3xl border border-line p-8 flex flex-col gap-6">
      <h1 className="text-2xl font-extrabold">Giriş Yap</h1>
      <AuthForm
        action={login}
        submitLabel="Giriş Yap"
        fields={[
          { name: "email", label: "E-posta", type: "email", autoComplete: "email" },
          { name: "password", label: "Şifre", type: "password", autoComplete: "current-password" },
        ]}
      />
      <p className="text-sm text-muted text-center">
        Hesabın yok mu? <Link href="/kayit" className="font-semibold text-brand">Üye ol</Link>
      </p>
    </div>
  );
}
