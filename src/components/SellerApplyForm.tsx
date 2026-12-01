"use client";

import Link from "next/link";
import { useActionState } from "react";
import { applyAsSeller } from "@/app/actions/seller-apply";
import { ErrorNote, Field, SubmitButton, inputClass, textareaClass } from "./ui";

export default function SellerApplyForm() {
  const [state, formAction] = useActionState(applyAsSeller, undefined);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <Field label="Mağaza adı" htmlFor="name">
        <input id="name" name="name" required minLength={3} maxLength={50} className={inputClass} />
      </Field>
      <Field label="Telefon" htmlFor="phone">
        <input id="phone" name="phone" type="tel" placeholder="05xx xxx xx xx" required className={inputClass} />
      </Field>
      <Field label="Vergi no / TC kimlik no" htmlFor="taxNumber" hint="Şahıs şirketlerinde TC kimlik no, şirketlerde vergi no">
        <input id="taxNumber" name="taxNumber" inputMode="numeric" required className={inputClass} />
      </Field>
      <Field label="IBAN" htmlFor="iban" hint="Satış hakedişlerin bu hesaba aktarılır. Hesap sana veya şirketine ait olmalı.">
        <input id="iban" name="iban" placeholder="TR00 0000 0000 0000 0000 0000 00" required className={inputClass} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Mağaza açıklaması (isteğe bağlı)" htmlFor="description">
          <textarea id="description" name="description" rows={3} maxLength={500} className={textareaClass} />
        </Field>
      </div>
      <label className="sm:col-span-2 flex gap-3 items-start text-sm">
        <input type="checkbox" name="terms" required className="mt-1 accent-brand" />
        <span>
          <Link href="/satici-sartlari" target="_blank" className="font-semibold text-brand underline">
            Satıcı Hizmet Şartları
          </Link>
          &apos;nı ve{" "}
          <Link href="/kvkk" target="_blank" className="font-semibold text-brand underline">
            KVKK Aydınlatma Metni
          </Link>
          &apos;ni okudum, kabul ediyorum.
        </span>
      </label>
      <div className="sm:col-span-2 flex flex-col gap-3">
        <ErrorNote message={state?.error} />
        <SubmitButton pendingText="Gönderiliyor...">Başvuruyu Gönder</SubmitButton>
      </div>
    </form>
  );
}
