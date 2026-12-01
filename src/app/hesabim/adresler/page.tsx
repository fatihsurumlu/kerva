import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { deleteAddress } from "@/app/actions/address";
import AccountNav from "@/components/AccountNav";
import AddressForm from "@/components/AddressForm";

export const metadata: Metadata = { title: "Adreslerim" };

export default async function AddressesPage() {
  const session = await requireSession(undefined, "/hesabim/adresler");
  const addresses = await db.address.findMany({ where: { userId: session.userId }, orderBy: { id: "asc" } });

  return (
    <div>
      <h1 className="text-3xl font-extrabold mb-4">Hesabım</h1>
      <AccountNav active="/hesabim/adresler" />

      <div className="grid gap-6 lg:grid-cols-2 items-start">
        <section className="flex flex-col gap-3">
          <h2 className="font-bold text-lg">Kayıtlı adreslerim</h2>
          {addresses.length === 0 && <p className="text-muted text-sm">Henüz kayıtlı adresin yok.</p>}
          {addresses.map((a) => (
            <div key={a.id} className="bg-white rounded-2xl border border-line p-5 flex flex-col gap-1">
              <div className="flex justify-between items-start">
                <p className="font-semibold">{a.title}</p>
                <form action={deleteAddress.bind(null, a.id)}>
                  <button className="text-sm text-muted underline hover:text-red-700">Sil</button>
                </form>
              </div>
              <p className="text-sm">{a.fullName} · {a.phone}</p>
              <p className="text-sm text-muted">{a.line}, {a.district}/{a.city}</p>
            </div>
          ))}
        </section>

        <section className="bg-white rounded-2xl border border-line p-6">
          <h2 className="font-bold text-lg mb-4">Yeni adres ekle</h2>
          <AddressForm />
        </section>
      </div>
    </div>
  );
}
