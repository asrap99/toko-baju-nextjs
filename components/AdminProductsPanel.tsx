"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AdminProductForm from "./AdminProductForm";
import DeleteButton from "./DeleteButton";

type Product = {
  id: number;
  nama: string;
  harga: number;
  stok: number;
  gambar_url?: string | null;
  gambar_urls?: string[] | null;
  warna?: string[] | null;
  ukuran?: string[] | null;
};

type Props = {
  products: Product[];
  tambahProduk: (formData: FormData) => Promise<void>;
  hapusProduk: (formData: FormData) => Promise<void>;
};

const rupiah = (n: number) => `Rp ${Number(n).toLocaleString("id-ID")}`;

export default function AdminProductsPanel({ products, tambahProduk, hapusProduk }: Props) {
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");
  const [formOpen, setFormOpen] = useState(false);

  const lowStock = products.filter((p) => p.stok > 0 && p.stok <= 5).length;
  const outOfStock = products.filter((p) => p.stok <= 0).length;
  const filtered = useMemo(() => products.filter((p) => {
    const nameMatch = p.nama.toLowerCase().includes(search.trim().toLowerCase());
    const stockMatch = stockFilter === "all" || (stockFilter === "low" && p.stok > 0 && p.stok <= 5) || (stockFilter === "out" && p.stok <= 0);
    return nameMatch && stockMatch;
  }), [products, search, stockFilter]);

  return <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 lg:py-9">
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div><p className="text-sm font-semibold text-blue-600">MANAJEMEN TOKO</p><h1 className="mt-1 text-2xl font-black sm:text-3xl">Kelola Produk</h1><p className="mt-1 text-sm text-slate-500">Atur katalog, harga, stok, dan variasi produk.</p></div>
      <div className="flex flex-wrap gap-2"><Link href="/admin/pesanan" className="rounded-xl border bg-white px-4 py-3 text-center text-sm font-bold hover:bg-slate-50">Lihat Pesanan</Link><button type="button" onClick={() => setFormOpen((v) => !v)} className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700">{formOpen ? "Tutup Form" : "+ Tambah Produk"}</button></div>
    </div>
    <div className="mb-7 grid grid-cols-2 gap-3 xl:grid-cols-4">
      {[{name:"Total Produk",value:products.length,sub:"Produk tersedia di katalog"},{name:"Stok Menipis",value:lowStock,sub:"1–5 pcs tersisa"},{name:"Stok Habis",value:outOfStock,sub:"Perlu diisi ulang"},{name:"Total Unit Stok",value:products.reduce((a,p)=>a+Math.max(0,p.stok),0),sub:"Seluruh stok tercatat"}].map((stat)=><div key={stat.name} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs font-semibold text-slate-500">{stat.name}</p><p className="mt-2 text-2xl font-black">{stat.value}</p><p className="mt-1 text-xs text-slate-400">{stat.sub}</p></div>)}
    </div>
    {formOpen && <section id="form-produk" className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-bold">Tambah Produk Baru</h2><AdminProductForm tambahProduk={tambahProduk}/></section>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="font-bold">Daftar Produk</h2><p className="text-xs text-slate-500">{filtered.length} dari {products.length} produk</p></div>
        <div className="flex flex-col gap-2 sm:flex-row"><input aria-label="Cari produk" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Cari nama produk..." className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"/><select aria-label="Filter stok" value={stockFilter} onChange={(e)=>setStockFilter(e.target.value as "all"|"low"|"out")} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"><option value="all">Semua Stok</option><option value="low">Stok Menipis</option><option value="out">Stok Habis</option></select></div>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[660px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Produk</th><th className="px-4 py-3">Harga</th><th className="px-4 py-3">Stok</th><th className="px-4 py-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((p)=><tr key={p.id} className="hover:bg-slate-50"><td className="px-4 py-3"><div className="flex items-center gap-3">{(p.gambar_urls?.[0]||p.gambar_url) ? <img src={p.gambar_urls?.[0]||p.gambar_url||""} alt={p.nama} className="h-12 w-12 shrink-0 rounded-lg bg-slate-100 object-cover"/>:<div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-slate-100 text-lg">📦</div>}<div className="min-w-0"><p className="font-semibold">{p.nama}</p><p className="max-w-[260px] truncate text-xs text-slate-500">{[p.warna?.length ? `Warna: ${p.warna.join(", ")}` : "",p.ukuran?.length?`Ukuran: ${p.ukuran.join(", ")}`:""].filter(Boolean).join(" · ") || "Tanpa varian"}</p></div></div></td><td className="px-4 py-3 font-semibold">{rupiah(p.harga)}</td><td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${p.stok<=0?"bg-red-100 text-red-700":p.stok<=5?"bg-amber-100 text-amber-700":"bg-emerald-100 text-emerald-700"}`}>{p.stok} pcs</span></td><td className="px-4 py-3"><div className="flex items-center justify-end gap-2"><Link href={`/admin/edit/${p.id}`} className="rounded-lg bg-amber-50 px-3 py-2 font-semibold text-amber-800 hover:bg-amber-100">Edit</Link><form action={hapusProduk}><input type="hidden" name="id" value={p.id}/><DeleteButton/></form></div></td></tr>)}{filtered.length===0&&<tr><td colSpan={4} className="px-4 py-12 text-center text-slate-500">Tidak ada produk yang sesuai pencarian.</td></tr>}</tbody></table></div>
    </section>
  </div>;
}
