"use client";

import { useActionState } from "react";
import { addAddress } from "@/app/actions/address";
import { CITIES } from "@/lib/cities";

const input = "h-12 rounded-xl border border-line px-4 outline-none focus:border-brand bg-white";

export default function AddressForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(addAddress, undefined);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="Adres başlığı" htmlFor="title">
        <input id="title" name="title" placeholder="Ev, İş..." required className={input} />
      </Field>
      <Field label="Alıcı adı soyadı" htmlFor="fullName">
        <input id="fullName" name="fullName" autoComplete="name" required className={input} />
      </Field>
      <Field label="Cep telefonu" htmlFor="phone">
        <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="05xx xxx xx xx" required className={input} />
      </Field>
      <Field label="İl" htmlFor="city">
        <select id="city" name="city" required defaultValue="" className={input}>
          <option value="" disabled>Seç</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Field>
      <Field label="İlçe" htmlFor="district">
        <input id="district" name="district" required className={input} />
      </Field>
      <Field label="Posta kodu (isteğe bağlı)" htmlFor="postalCode">
        <input id="postalCode" name="postalCode" inputMode="numeric" className={input} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Açık adres" htmlFor="line">
          <textarea
            id="line"
            name="line"
            rows={3}
            required
            placeholder="Mahalle, cadde, sokak, bina ve daire no"
            className="rounded-xl border border-line p-4 outline-none focus:border-brand bg-white"
          />
        </Field>
      </div>
      {state?.error && (
        <p role="alert" className="sm:col-span-2 text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2">{state.error}</p>
      )}
      <button
        disabled={pending}
        className="sm:col-span-2 h-12 rounded-xl bg-brand text-white font-semibold hover:bg-brand-dark disabled:opacity-60"
      >
        {pending ? "Kaydediliyor..." : "Adresi Kaydet"}
      </button>
    </form>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-sm font-semibold">{label}</label>
      {children}
    </div>
  );
}
