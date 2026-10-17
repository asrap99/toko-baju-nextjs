export const dynamic = "force-dynamic";

import { supabase } from '@/lib/supabase'
import AddToCartButton from '@/components/AddToCartButton'
import Link from 'next/link'

export default async function Home() {
  const { data: products } = await supabase.from('products').select('*').order('id', { ascending: false })

  return (
    <main className="min-h-screen bg-gray-50 px-3 py-5 pb-32 text-gray-900 sm:px-5 md:p-8 md:pb-32"> 
      <h1 className="mb-5 text-center text-xl font-bold text-gray-900 sm:text-2xl md:mb-8 md:text-left md:text-3xl">Katalog Baju Terbaru</h1>
      
      <div className="grid grid-cols-2 items-stretch gap-3 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
        {products?.map((product) => (
          <div key={product.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-white text-gray-900 shadow-sm transition-shadow hover:shadow-lg md:rounded-2xl">
            
            {/* GAMBAR PRODUK */}
            <div className="group relative aspect-square w-full overflow-hidden bg-gray-100 md:aspect-auto md:h-64">
              {product.gambar_url ? (
                <img src={product.gambar_url} alt={product.nama} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
              )}
            </div>
            
            {/* INFO PRODUK */}
            <div className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-3 md:p-4">
              <h2 className="mb-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-gray-900 md:min-h-0 md:text-lg">{product.nama}</h2>
              <p className="mb-2 line-clamp-2 min-h-[2.25rem] text-xs leading-[1.125rem] text-gray-500 md:min-h-0 md:text-sm">{product.deskripsi}</p>
              <p className="mt-auto pb-1 text-sm font-bold text-blue-600 sm:text-base md:pb-2 md:text-xl">Rp {product.harga.toLocaleString('id-ID')}</p>
              <p className={`mb-3 text-[11px] font-medium sm:text-xs md:text-sm ${Number(product.stok) > 0 ? 'text-green-700' : 'text-red-600'}`}>
                {Number(product.stok) > 0 ? `Stok tersedia: ${product.stok}` : 'Stok habis'}
              </p>
              
              {/* DUA TOMBOL: VIEW DETAIL & TAMBAH KERANJANG */}
              <div className="flex flex-col gap-2">
                <Link 
                  href={`/produk/${product.id}`} 
                  className="flex min-h-10 w-full items-center justify-center rounded-lg border-2 border-blue-600 px-1 py-2 text-center text-xs font-bold leading-tight text-blue-600 transition hover:bg-blue-50 md:text-base"
                >
                  View Detail
                </Link>
                
                {/* Tambah MT-0 agar margin top bawaan komponen hilang */}
                <div className="[&>button]:mt-0"> 
                  {Number(product.stok) > 0 ? (
                    <AddToCartButton product={product} />
                  ) : (
                    <button type="button" disabled className="w-full min-h-10 rounded-lg bg-gray-300 px-1 py-2 text-xs font-bold text-gray-600 cursor-not-allowed md:text-base">Stok Habis</button>
                  )}
                </div>
              </div>
              
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}