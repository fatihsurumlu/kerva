"use client";

import { useActionState } from "react";
import { markShipped } from "@/app/actions/seller";
import { CARGO_COMPANIES } from "@/lib/cargo";
import { ErrorNote, SubmitButton } from "./ui";

// Satıcının bir sipariş kalemini kargoya verdiğini bildirdiği küçük form.
export default function ShipForm({ itemId }: { itemId: string }) {
  const [state, formAction] = useActionState(markShipped.bind(null, itemId), undefined);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <select
          name="cargoCompany"
          required
          defaultValue=""
          aria-label="Kargo firması"
          className="h-11 rounded-xl border border-line px-3 bg-white text-sm"
        >
          <option value="" disabled>Kargo firması</option>
          {CARGO_COMPANIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input
          name="trackingNumber"
          required
          placeholder="Takip numarası"
          aria-label="Takip numarası"
          className="h-11 rounded-xl border border-line px-3 text-sm w-48"
        />
        <SubmitButton pendingText="Kaydediliyor..." className="h-11 text-sm">Kargoya verildi</SubmitButton>
      </div>
      <ErrorNote message={state?.error} />
    </form>
  );
}
