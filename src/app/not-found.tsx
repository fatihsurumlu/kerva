import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center flex flex-col items-center gap-4">
      <p className="text-6xl font-extrabold text-brand">404</p>
      <h1 className="text-2xl font-bold">Aradığın sayfayı bulamadık</h1>
      <Link href="/" className="h-12 px-6 inline-flex items-center rounded-xl bg-brand text-white font-semibold">
        Ana sayfaya dön
      </Link>
    </div>
  );
}
