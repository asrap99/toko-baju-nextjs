'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import AdminProductForm from './AdminProductForm'
import DeleteButton from './DeleteButton'

type Product = {
  id: number
  nama: string
  deskripsi?: string | null
  harga: number
  stok: number
  gambar_url?: string | null
  gambar_urls?: string[] | null
  warna?: string[] | null
  ukuran?: string[] | null
}

type Props = {
  products: Product[]
  tambahProduk: (data: FormData) => Promise<void>
  hapusProduk: (data: FormData) => Promise<void>
  logout: () => Promise<void>
}

type Filter = 'semua' | 'tersedia' | 'menipis' | 'habis'
const rupiah = (value: number) => 'Rp ' + Number(value).toLocaleString('id-ID')
const stokLabel = (stok: number) => stok <= 0 ? 'Habis' : stok <= 5 ? 'Menipis' : 'Tersedia'
const stokClass = (stok: number) => stok <= 0
  ? 'bg-rose-50 text-rose-700 ring-rose-100'
  : stok <= 5
    ? 'bg-amber-50 text-amber-700 ring-amber-100'
    : 'bg-emerald-50 text-emerald-700 ring-emerald-100'

function ProductImage({ product }: { product: Product }) {
  const src = product.gambar_urls?.[0] || product.gambar_url
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={product.nama} className="h-16 w-16 shrink-0 rounded-xl border border-slate-100 bg-slate-50 object-cover sm:h-14 sm:w-14" />
  ) : (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-500 sm:h-14 sm:w-14">No image</div>
  )
}

function ProductActions({ product, hapusProduk }: { product: Product; hapusProduk: Props['hapusProduk'] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={`/admin/edit/${product.id}`} className="inline-flex min-h-10 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100">
        Edit produk
      </Link>
      <form action={hapusProduk}>
        <input type="hidden" name="id" value={product.id} />
        <DeleteButton />
      </form>
    </div>
  )
}

export default function AdminProductsPanel({ products, tambahProduk, hapusProduk, logout }: Props) {
  const [keyword, setKeyword] = useState('')
  const [filter, setFilter] = useState<Filter>('semua')
  const [showForm, setShowForm] = useState(false)

  const total = products.length
  const stokHabis = products.filter(p => Number(p.stok) <= 0).length
  const stokMenipis = products.filter(p => Number(p.stok) > 0 && Number(p.stok) <= 5).length
  const stokTersedia = total - stokHabis - stokMenipis
  const stockCount = products.reduce((sum, p) => sum + Math.max(0, Number(p.stok) || 0), 0)

  const filtered = useMemo(() => {
    const term = keyword.toLowerCase().trim()
    return products.filter(p => {
      const stok = Number(p.stok)
      const matchText = `${p.nama} ${p.deskripsi ?? ''} ${p.id}`.toLowerCase().includes(term)
      const matchFilter = filter === 'semua' ||
        (filter === 'tersedia' && stok > 5) ||
        (filter === 'menipis' && stok > 0 && stok <= 5) ||
        (filter === 'habis' && stok <= 0)
      return matchText && matchFilter
    })
  }, [products, keyword, filter])

  const cards = [
    { title: 'Total produk', value: total, note: 'Jenis produk aktif', badge: 'bg-indigo-100 text-indigo-700' },
    { title: 'Stok tersedia', value: stokTersedia, note: 'Produk stok > 5', badge: 'bg-emerald-100 text-emerald-700' },
    { title: 'Stok menipis', value: stokMenipis, note: 'Produk stok 1–5', badge: 'bg-amber-100 text-amber-700' },
    { title: 'Stok habis', value: stokHabis, note: `${stockCount} unit total stok`, badge: 'bg-rose-100 text-rose-700' },
  ]

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl font-black text-white">A</span>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-slate-900">Admin Toko</p>
              <p className="text-xs text-slate-500">Manajemen produk & pesanan</p>
            </div>
          </div>
          <nav className="flex flex-wrap items-center gap-2" aria-label="Navigasi admin">
            <Link href="/admin" aria-current="page" className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 sm:text-sm">Produk</Link>
            <Link href="/admin/pesanan" className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 sm:text-sm">Pesanan</Link>
            <Link href="/" target="_blank" rel="noopener noreferrer" className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 sm:text-sm">Lihat toko ↗</Link>
            <form action={logout}><button className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 sm:text-sm">Keluar</button></form>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-indigo-600">Dashboard / Produk</p>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Kelola Produk</h1>
            <p className="mt-1 text-sm text-slate-500">Pantau stok, cari produk, dan kelola katalog dari satu tempat.</p>
          </div>
          <button type="button" onClick={() => setShowForm(v => !v)} aria-expanded={showForm}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700">
            <span aria-hidden="true" className="text-lg leading-none">{showForm ? '−' : '+'}</span>
            {showForm ? 'Tutup Form' : 'Tambah Produk'}
          </button>
        </div>

        <section aria-label="Ringkasan stok" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {cards.map(card => (
            <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className={`mb-3 inline-flex h-2.5 w-2.5 rounded-full ${card.badge.split(' ')[0]}`} />
              <p className="text-xs font-semibold text-slate-500 sm:text-sm">{card.title}</p>
              <p className="mt-1 text-2xl font-black sm:text-3xl">{card.value.toLocaleString('id-ID')}</p>
              <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">{card.note}</p>
            </div>
          ))}
        </section>

        {showForm && (
          <section className="rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm sm:p-6" aria-label="Form tambah produk">
            <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div><h2 className="text-lg font-bold">Tambah Produk Baru</h2><p className="text-sm text-slate-500">Masukkan detail produk dan gambar variannya.</p></div>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Tutup formulir" className="rounded-lg bg-slate-100 px-3 py-1.5 font-bold text-slate-600">✕</button>
            </div>
            <div className="[&_input]:max-w-full [&_textarea]:max-w-full [&_input]:text-slate-900 [&_textarea]:text-slate-900 [&_label]:text-slate-800">
              <AdminProductForm tambahProduk={tambahProduk} />
            </div>
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold">Daftar Produk</h2>
                <p className="text-xs text-slate-500">Menampilkan {filtered.length} dari {total} produk</p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <label className="sr-only" htmlFor="cari-produk">Cari produk</label>
                <input id="cari-produk" type="search" placeholder="Cari nama atau ID produk..." value={keyword} onChange={e => setKeyword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-64" />
                <label className="sr-only" htmlFor="filter-stok">Filter stok</label>
                <select id="filter-stok" value={filter} onChange={e => setFilter(e.target.value as Filter)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 sm:w-40">
                  <option value="semua">Semua stok</option>
                  <option value="tersedia">Tersedia (&gt;5)</option>
                  <option value="menipis">Menipis (1–5)</option>
                  <option value="habis">Habis (0)</option>
                </select>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="px-4 py-16 text-center"><p className="font-semibold text-slate-700">Tidak ada produk ditemukan</p><p className="mt-1 text-sm text-slate-500">Ubah kata pencarian atau filter stok.</p></div>
          ) : (
            <>
              {/* Tampilan kartu, khusus mobile */}
              <div className="divide-y divide-slate-100 md:hidden">
                {filtered.map(product => (
                  <article key={product.id} className="space-y-3 p-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <ProductImage product={product} />
                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-bold text-slate-900">{product.nama}</h3>
                        <p className="mt-1 text-sm font-bold text-indigo-600">{rupiah(product.harga)}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${stokClass(product.stok)}`}>{stokLabel(product.stok)} · {product.stok} pcs</span>
                          <span className="text-xs text-slate-400">#{product.id}</span>
                        </div>
                      </div>
                    </div>
                    <p className="line-clamp-2 text-xs text-slate-500">{product.deskripsi || 'Tidak ada deskripsi'}</p>
                    <ProductActions product={product} hapusProduk={hapusProduk} />
                  </article>
                ))}
              </div>

              {/* Tabel desktop */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr><th className="px-5 py-4">Produk</th><th className="px-4 py-4">Harga</th><th className="px-4 py-4">Stok</th><th className="px-4 py-4 text-right">Tindakan</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map(product => (
                      <tr key={product.id} className="hover:bg-slate-50/80">
                        <td className="px-5 py-4"><div className="flex items-center gap-3"><ProductImage product={product} /><div className="min-w-0"><p className="font-semibold text-slate-900">{product.nama}</p><p className="line-clamp-1 max-w-80 text-xs text-slate-400">{product.deskripsi || `ID ${product.id}`}</p></div></div></td>
                        <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-800">{rupiah(product.harga)}</td>
                        <td className="px-4 py-4"><span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ring-1 ${stokClass(product.stok)}`}>{stokLabel(product.stok)} · {product.stok} pcs</span></td>
                        <td className="px-4 py-4"><div className="flex justify-end"><ProductActions product={product} hapusProduk={hapusProduk} /></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
        <p className="text-center text-xs text-slate-400">Data stok diperbarui ketika halaman admin dimuat ulang.</p>
      </div>
    </main>
  )
}
