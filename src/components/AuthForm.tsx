"use client";
// İstemci bileşeni: formun gönderilme durumunu ve hata mesajını tarayıcıda gösterir.

import { useActionState } from "react";
import type { FormState } from "@/app/actions/auth";

type Field = { name: string; label: string; type: string; autoComplete: string };

export default function AuthForm({
  action,
  fields,
  submitLabel,
  next,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  fields: Field[];
  submitLabel: string;
  next?: string; // girişten sonra dönülecek sayfa
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {next && <input type="hidden" name="next" value={next} />}
      {fields.map((f) => (
        <div key={f.name} className="flex flex-col gap-1">
          <label htmlFor={f.name} className="text-sm font-semibold">{f.label}</label>
          <input
            id={f.name}
            name={f.name}
            type={f.type}
            autoComplete={f.autoComplete}
            required
            className="h-12 rounded-xl border border-line px-4 outline-none focus:border-brand"
          />
        </div>
      ))}
      {state?.error && (
        <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2">{state.error}</p>
      )}
      <button
        disabled={pending}
        className="h-12 rounded-xl bg-brand text-white font-semibold hover:bg-brand-dark disabled:opacity-60"
      >
        {pending ? "Lütfen bekle..." : submitLabel}
      </button>
    </form>
  );
}
