"use client";

import { useActionState } from "react";
import type { ProductFormState } from "@/app/actions/seller";
import { ErrorNote, Field, SubmitButton, inputClass, textareaClass } from "./ui";

export type CategoryOption = { id: string; name: string; children: { id: string; name: string }[] };

export type ProductDefaults = {
  title?: string;
  brand?: string;
  categoryId?: string;
  description?: string;
  price?: string;
  compareAtPrice?: string;
  stock?: string;
  images?: string;
};

export default function ProductForm({
  action,
  categories,
  defaults = {},
  submitLabel,
}: {
  action: (prev: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  categories: CategoryOption[];
  defaults?: ProductDefaults;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, undefined);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Ürün adı" htmlFor="title">
          <input id="title" name="title" defaultValue={defaults.title} required minLength={5} maxLength={150} className={inputClass} />
        </Field>
      </div>
      <Field label="Marka (isteğe bağlı)" htmlFor="brand">
        <input id="brand" name="brand" defaultValue={defaults.brand} maxLength={60} className={inputClass} />
      </Field>
      <Field label="Kategori" htmlFor="categoryId">
        <select id="categoryId" name="categoryId" defaultValue={defaults.categoryId ?? ""} required className={inputClass}>
          <option value="" disabled>Seç</option>
          {categories.map((parent) => (
            <optgroup key={parent.id} label={parent.name}>
              {parent.children.length === 0 ? (
                <option value={parent.id}>{parent.name}</option>
              ) : (
                parent.children.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))
              )}
            </optgroup>
          ))}
        </select>
      </Field>
      <Field label="Satış fiyatı (₺)" htmlFor="price" hint="Örn. 1299,90">
        <input id="price" name="price" inputMode="decimal" defaultValue={defaults.price} required className={inputClass} />
      </Field>
      <Field label="İndirim öncesi fiyat (₺, isteğe bağlı)" htmlFor="compareAtPrice" hint="Doldurursan ürün üstü çizili fiyatla ve indirim oranıyla görünür">
        <input id="compareAtPrice" name="compareAtPrice" inputMode="decimal" defaultValue={defaults.compareAtPrice} className={inputClass} />
      </Field>
      <Field label="Stok adedi" htmlFor="stock">
        <input id="stock" name="stock" type="number" min={0} step={1} defaultValue={defaults.stock ?? "0"} required className={inputClass} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Açıklama" htmlFor="description" hint="En az 20 karakter">
          <textarea id="description" name="description" rows={6} defaultValue={defaults.description} required minLength={20} maxLength={5000} className={textareaClass} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field
          label="Görsel adresleri (isteğe bağlı)"
          htmlFor="images"
          hint="Her satıra bir adres yaz (https:// ile başlamalı, en fazla 8). İlk görsel ana görseldir. Doğrudan görsel yükleme yakında eklenecek."
        >
          <textarea id="images" name="images" rows={3} defaultValue={defaults.images} className={textareaClass} />
        </Field>
      </div>
      <div className="sm:col-span-2 flex flex-col gap-3">
        <ErrorNote message={state?.error} />
        <SubmitButton pendingText="Kaydediliyor..." className="self-start">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
