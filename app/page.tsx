export const dynamic = "force-dynamic";

import { supabase } from '@/lib/supabase'
import AddToCartButton from '@/components/AddToCartButton'
import Link from 'next/link'

export default async function Home() {
  const { data: products } = await supabase.from('products').select('*').order('id', { ascending: false })

  return (
    <main className="p-8 pb-32 bg-gray-50 min-h-screen"> 
      <h1 className="text-3xl font-bold mb-8 text-center md:text-left">Katalog Baju Terbaru</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products?.map((product) => (
          <div key={product.id} className="border rounded-2xl shadow-sm hover:shadow-xl transition-shadow overflow-hidden bg-white flex flex-col">
            
            {/* GAMBAR PRODUK */}
            <div className="w-full h-64 bg-gray-100 overflow-hidden relative group">
              {product.gambar_url ? (
                <img src={product.gambar_url} alt={product.nama} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
              )}
            </div>
            
            {/* INFO PRODUK */}
            <div className="p-4 flex flex-col flex-grow">
              <h2 className="text-lg font-semibold mb-1 line-clamp-1">{product.nama}</h2>
              <p className="text-gray-500 mb-2 line-clamp-2 text-sm">{product.deskripsi}</p>
              <p className="text-blue-600 font-bold text-xl mt-auto pb-2">Rp {product.harga.toLocaleString('id-ID')}</p>
              <p className={`text-sm font-medium mb-3 ${Number(product.stok) > 0 ? 'text-green-700' : 'text-red-600'}`}>
                {Number(product.stok) > 0 ? `Stok tersedia: ${product.stok}` : 'Stok habis'}
              </p>
              
              {/* DUA TOMBOL: VIEW DETAIL & TAMBAH KERANJANG */}
              <div className="flex flex-col gap-2">
                <Link 
                  href={`/produk/${product.id}`} 
                  className="w-full text-center border-2 border-blue-600 text-blue-600 font-bold py-2 rounded hover:bg-blue-50 transition"
                >
                  View Detail
                </Link>
                
                {/* Tambah MT-0 agar margin top bawaan komponen hilang */}
                <div className="[&>button]:mt-0"> 
                  {Number(product.stok) > 0 ? (
                    <AddToCartButton product={product} />
                  ) : (
                    <button type="button" disabled className="w-full rounded bg-gray-300 px-4 py-2 font-bold text-gray-600 cursor-not-allowed">Stok Habis</button>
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