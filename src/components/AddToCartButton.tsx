"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { addToCart } from "@/app/actions/cart";

export default function AddToCartButton({ productId, slug, inStock }: { productId: string; slug: string; inStock: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function handleClick() {
    setMessage(null);
    startTransition(async () => {
      const res = await addToCart(productId);
      if (res.ok) {
        setMessage({ ok: true, text: "Sepete eklendi" });
      } else if (res.needLogin) {
        router.push(`/giris?next=${encodeURIComponent(`/urun/${slug}`)}`);
      } else {
        setMessage({ ok: false, text: res.error });
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleClick}
        disabled={!inStock || pending}
        className="h-14 rounded-2xl bg-brand text-white text-lg font-semibold hover:bg-brand-dark disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {!inStock ? "Tükendi" : pending ? "Ekleniyor..." : "Sepete Ekle"}
      </button>
      {message && (
        <p role="status" className={`text-sm ${message.ok ? "text-green-700" : "text-red-700"}`}>
          {message.text}
          {message.ok && (
            <>
              {" · "}
              <Link href="/sepet" className="font-semibold underline">Sepete git</Link>
            </>
          )}
        </p>
      )}
    </div>
  );
}
