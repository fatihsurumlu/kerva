"use client";

import { useFormStatus } from "react-dom";

// Formlarda ortak kullanılan küçük parçalar.

export const inputClass = "h-12 rounded-xl border border-line px-4 outline-none focus:border-brand bg-white w-full";
export const textareaClass = "rounded-xl border border-line p-4 outline-none focus:border-brand bg-white w-full";

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function ErrorNote({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2">
      {message}
    </p>
  );
}

// Form gönderilirken kendiliğinden devre dışı kalan gönder düğmesi.
export function SubmitButton({
  children,
  pendingText = "Lütfen bekle...",
  className = "",
}: {
  children: React.ReactNode;
  pendingText?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className={`h-12 px-6 rounded-xl bg-brand text-white font-semibold hover:bg-brand-dark disabled:opacity-60 ${className}`}
    >
      {pending ? pendingText : children}
    </button>
  );
}
