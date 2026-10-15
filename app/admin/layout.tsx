import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "../../lib/admin-auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/login");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 lg:flex lg:min-h-screen lg:flex-col">
        <Link href="/admin" className="text-xl font-black tracking-tight text-slate-900">Toko <span className="text-blue-600">Admin</span></Link>
        <p className="mt-1 text-xs text-slate-500">Pusat pengelolaan toko</p>
        <nav aria-label="Navigasi admin" className="mt-9 space-y-2">
          <Link href="/admin" className="block rounded-xl px-4 py-3 font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700">📦 Kelola Produk</Link>
          <Link href="/admin/pesanan" className="block rounded-xl px-4 py-3 font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700">🧾 Kelola Pesanan</Link>
          <Link href="/" target="_blank" rel="noopener noreferrer" className="block rounded-xl px-4 py-3 font-semibold text-slate-700 hover:bg-slate-100">↗ Lihat Toko</Link>
        </nav>
        <div className="mt-auto rounded-xl bg-blue-50 p-4 text-xs text-blue-800">Kelola produk dan pantau pesanan melalui menu di atas.</div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="mb-3 flex items-center justify-between"><span className="font-extrabold">Toko Admin</span><Link href="/" className="text-xs font-semibold text-blue-600">Lihat Toko ↗</Link></div>
          <nav aria-label="Navigasi admin mobile" className="flex gap-2">
            <Link href="/admin" className="flex-1 rounded-lg bg-slate-100 px-3 py-2 text-center text-sm font-semibold">Produk</Link>
            <Link href="/admin/pesanan" className="flex-1 rounded-lg bg-slate-100 px-3 py-2 text-center text-sm font-semibold">Pesanan</Link>
          </nav>
        </header>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
