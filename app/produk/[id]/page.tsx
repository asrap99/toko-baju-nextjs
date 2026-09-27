import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import AddToCartButton from '@/components/AddToCartButton'
import { notFound } from 'next/navigation'

export default async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  // 1. Tangkap ID dari URL
  const { id } = await params

  // 2. Ambil data spesifik dari Supabase berdasarkan ID
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single() // Memastikan kita hanya mengambil 1 barang

  // Jika produk tidak ditemukan di database, tampilkan halaman 404
  if (error || !product) {
    notFound()
  }

  // 3. Render halaman detail
  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-12">
      {/* Navigasi kembali */}
      <div className="max-w-6xl mx-auto mb-6">
        <Link href="/" className="text-gray-500 hover:text-blue-600 flex items-center gap-2 font-medium w-fit">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Kembali ke Katalog
        </Link>
      </div>

      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg border overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* KOLOM KIRI: FOTO PRODUK */}
          <div className="h-[400px] md:h-[600px] bg-gray-100 flex items-center justify-center relative">
            {product.gambar_url ? (
              <img 
                src={product.gambar_url} 
                alt={product.nama} 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-gray-400">Tidak ada gambar</div>
            )}
            
            {/* Tanda jika stok habis */}
            {product.stok === 0 && (
              <div className="absolute top-4 left-4 bg-red-600 text-white px-4 py-1 rounded-full font-bold shadow-md">
                Stok Habis
              </div>
            )}
          </div>

          {/* KOLOM KANAN: INFORMASI PRODUK */}
          <div className="p-8 md:p-12 flex flex-col">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">{product.nama}</h1>
            <p className="text-3xl text-blue-600 font-extrabold mb-6">
              Rp {product.harga.toLocaleString('id-ID')}
            </p>

            <div className="border-t border-b py-6 mb-8">
              <h3 className="text-lg font-semibold mb-2">Deskripsi Produk</h3>
              {/* whitespace-pre-wrap agar enter/paragraf dari database tetap terbaca */}
              <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                {product.deskripsi}
              </p>
            </div>

            <div className="mt-auto">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-500 font-medium">Stok Tersedia:</span>
                <span className="font-bold text-lg">{product.stok} pcs</span>
              </div>
              
              {/* Menggunakan komponen tombol keranjang yang sudah kita buat sebelumnya */}
              <div className="w-full h-14">
                {product.stok > 0 ? (
                  <AddToCartButton product={product} />
                ) : (
                  <button disabled className="w-full h-full bg-gray-300 text-gray-500 font-bold rounded cursor-not-allowed">
                    Barang Kosong
                  </button>
                )}
              </div>
            </div>
            
          </div>
        </div>
      </div>
    </main>
  )
}