import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logout } from "@/app/actions/auth";

// Sunucu bileşeni: veritabanından ana kategorileri ve oturum bilgisini okur.
export default async function Header() {
  const [session, categories] = await Promise.all([
    getSession(),
    db.category.findMany({ where: { parentId: null }, orderBy: { sortOrder: "asc" } }),
  ]);
  const cartCount = session
    ? ((await db.cartItem.aggregate({ where: { userId: session.userId }, _sum: { quantity: true } }))._sum.quantity ?? 0)
    : 0;

  return (
    <header className="bg-white border-b border-line">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center gap-4">
        {/* Logo hazır olana kadar yazı logosu */}
        <Link href="/" className="text-3xl font-extrabold tracking-tight text-brand">
          kerva
        </Link>

        <form action="/ara" className="order-last w-full md:order-none md:w-auto md:flex-1">
          <label htmlFor="q" className="sr-only">Ürün ara</label>
          <div className="flex items-center h-12 rounded-xl border-2 border-brand bg-brand-soft/40 px-4 gap-2">
            <SearchIcon />
            <input
              id="q"
              name="q"
              placeholder="Ürün, marka veya kategori ara"
              className="flex-1 bg-transparent outline-none text-[15px]"
            />
            <button type="submit" className="text-sm font-semibold text-brand">Ara</button>
          </div>
        </form>

        <nav className="ml-auto flex items-center gap-2">
          {session ? (
            <>
              <Link href="/siparislerim" className="h-11 px-4 inline-flex items-center rounded-xl border border-line text-sm font-semibold hover:bg-page">
                Hesabım
              </Link>
              <form action={logout}>
                <button className="h-11 px-4 rounded-xl border border-line text-sm font-semibold hover:bg-page">
                  Çıkış
                </button>
              </form>
            </>
          ) : (
            <Link href="/giris" className="h-11 px-4 inline-flex items-center rounded-xl border border-line text-sm font-semibold hover:bg-page">
              Giriş Yap
            </Link>
          )}
          <Link href="/sepet" className="h-11 px-4 inline-flex items-center gap-2 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-dark">
            <CartIcon />
            Sepetim
            {cartCount > 0 && (
              <span className="min-w-6 h-6 px-1.5 rounded-full bg-white text-brand text-xs font-bold inline-flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
        </nav>
      </div>

      <div className="border-t border-line">
        <ul className="max-w-7xl mx-auto px-4 flex gap-6 overflow-x-auto text-sm font-medium whitespace-nowrap">
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/kategori/${c.slug}`} className="block py-3 hover:text-brand">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-brand" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 4h2l2.4 11h11L21 8H6.2" />
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
    </svg>
  );
}
