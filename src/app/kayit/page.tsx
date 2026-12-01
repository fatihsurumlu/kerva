import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import { register } from "@/app/actions/auth";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Üye Ol" };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function RegisterPage({ searchParams }: Props) {
  const { next } = await searchParams;
  if (await getSession()) redirect("/");

  return (
    <div className="max-w-md mx-auto bg-white rounded-3xl border border-line p-8 flex flex-col gap-6">
      <h1 className="text-2xl font-extrabold">Üye Ol</h1>
      <AuthForm
        action={register}
        submitLabel="Üye Ol"
        next={next}
        fields={[
          { name: "name", label: "Ad Soyad", type: "text", autoComplete: "name" },
          { name: "email", label: "E-posta", type: "email", autoComplete: "email" },
          { name: "password", label: "Şifre (en az 8 karakter)", type: "password", autoComplete: "new-password" },
        ]}
      />
      <p className="text-xs text-muted">
        Üye olarak <Link href="/kvkk" className="underline">KVKK Aydınlatma Metni</Link>&apos;ni okuduğunu kabul etmiş olursun.
      </p>
      <p className="text-sm text-muted text-center">
        Zaten üye misin?{" "}
        <Link href={next ? `/giris?next=${encodeURIComponent(next)}` : "/giris"} className="font-semibold text-brand">
          Giriş yap
        </Link>
      </p>
    </div>
  );
}
