'use client' // WAJIB ADA karena butuh State (Pilih Ukuran/Warna/Gambar)

import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import AddToCartButton from '@/components/AddToCartButton'
import { notFound } from 'next/navigation'
import { useEffect, useState, use } from 'react' // Import 'use' untuk params

export default function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  // Gunakan hooks terbaru Next.js untuk params
  const { id } = use(params)
  
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // State interaktif pelanggan
  const [activeImage, setActiveImage] = useState<string>('')
  const [pilihanWarna, setPilihanWarna] = useState<string>('')
  const [pilihanUkuran, setPilihanUkuran] = useState<string>('')
  const [qty, setQty] = useState<number>(1)


  useEffect(() => {
    async function getProduct() {
      const { data, error } = await supabase.from('products').select('*').eq('id', id).single()
      if (error || !data) notFound()
      
      setProduct(data)
      
      // Default: Tampilkan gambar pertama atau gambar utama
      if (data.gambar_urls && data.gambar_urls.length > 0) {
        setActiveImage(data.gambar_urls[0])
      } else {
        setActiveImage(data.gambar_url)
      }

      setLoading(false)
    }
    getProduct()
  }, [id])

  if (loading) return <div className="p-20 text-center text-xl font-bold">Memuat data produk...</div>
  if (!product) return null

  // Membuat salinan objek produk baru yang sudah ditambahkan info warna & ukuran 
  // agar siap dikirim ke Zustand (keranjang)
  const productToCart = {
    ...product,
    selectedWarna: pilihanWarna,
    selectedUkuran: pilihanUkuran,
    quantity: qty
  }

  // Validasi: Apakah produk memiliki varian, dan apakah user sudah memilih?
  const hasWarna = product.warna && product.warna.length > 0
  const hasUkuran = product.ukuran && product.ukuran.length > 0
  const isVariantComplete = 
    (!hasWarna || pilihanWarna !== '') && 
    (!hasUkuran || pilihanUkuran !== '')

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-6xl mx-auto mb-6">
        <Link href="/" className="text-gray-500 hover:text-blue-600 font-medium">
          ← Kembali ke Katalog
        </Link>
      </div>

      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg border overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* GALERI FOTO */}
          <div className="flex flex-col p-6">
            {/* Foto Utama */}
            <div className="h-[400px] w-full bg-gray-100 rounded-lg overflow-hidden border mb-4">
               {activeImage ? (
                  <img src={activeImage} alt={product.nama} className="w-full h-full object-cover" />
               ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
               )}
            </div>
            
            {/* Foto Thumbnail Kecil (Bisa di-klik) */}
            {product.gambar_urls && product.gambar_urls.length > 0 && (
              <div className="flex gap-4 overflow-x-auto pb-2">
                {product.gambar_urls.map((img: string, idx: number) => (
                  <button 
                    key={idx} 
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-20 flex-shrink-0 rounded-md overflow-hidden border-2 transition-all ${activeImage === img ? 'border-blue-600 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* INFORMASI PRODUK & VARIAN */}
          <div className="p-8 md:p-12 flex flex-col border-l">
            <h1 className="text-3xl font-bold mb-2">{product.nama}</h1>
            <p className="text-3xl text-blue-600 font-extrabold mb-8">
              Rp {product.harga.toLocaleString('id-ID')}
            </p>

            {/* PILIHAN WARNA */}
                {hasWarna && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-700 mb-2">Pilih Warna: <span className="text-black font-bold">{pilihanWarna}</span></h3>
                    <div className="flex flex-wrap gap-2">
                      {/* PERHATIKAN PERUBAHAN DI SINI (tambah index) */}
                      {product.warna.map((w: string, index: number) => (
                        <button 
                          key={w}
                          onClick={() => {
                            setPilihanWarna(w)
                            // Ubah gambar utama sesuai urutan warna
                            if (product.gambar_urls && product.gambar_urls.length > index) {
                              setActiveImage(product.gambar_urls[index])
                            }
                          }}
                          className={`px-4 py-2 border rounded-full text-sm font-medium transition-colors ${pilihanWarna === w ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-300 hover:border-black'}`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
            {/* PILIHAN UKURAN */}
            {hasUkuran && (
              <div className="mb-8">
                <h3 className="font-semibold text-gray-700 mb-2">Pilih Ukuran: <span className="text-black font-bold">{pilihanUkuran}</span></h3>
                <div className="flex flex-wrap gap-2">
                  {product.ukuran.map((u: string) => (
                    <button 
                      key={u}
                      onClick={() => setPilihanUkuran(u)}
                      className={`w-12 h-12 flex items-center justify-center border rounded-lg font-bold transition-colors ${pilihanUkuran === u ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-300 hover:border-black'}`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t py-6 mb-4">
                <h3 className="text-lg font-semibold mb-2">Deskripsi Produk</h3>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{product.deskripsi}</p>
              </div>

              {/* TAMBAHKAN KOTAK QTY INI */}
              <div className="flex items-center gap-4 mb-6">
                <span className="font-semibold text-gray-700">Jumlah:</span>
                <div className="flex items-center border rounded-lg overflow-hidden">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 font-bold text-lg">-</button>
                  <span className="px-6 py-2 font-semibold text-center w-12">{qty}</span>
                  <button onClick={() => setQty(Math.min(product.stok, qty + 1))} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 font-bold text-lg">+</button>
                </div>
              </div>

            {/* TOMBOL BELI */}
            <div className="mt-auto pt-6 border-t">
              {/* Peringatan jika belum memilih varian lengkap */}
              {!isVariantComplete && product.stok > 0 && (
                <p className="text-red-500 text-sm mb-2 font-medium">* Silakan pilih varian (warna/ukuran) sebelum memasukkan ke keranjang.</p>
              )}
              
              <div className="flex items-center justify-between mb-4 text-gray-600 font-medium">
                Sisa stok: {product.stok} pcs
              </div>
              
              <div className="w-full">
                {product.stok > 0 ? (
                  // Jika stok ada, tapi varian belum dipilih lengkap, bungkus tombol dengan div mati
                 isVariantComplete ? (
                    <AddToCartButton product={productToCart} directAdd={true} />
                  ) : (
                    <button disabled className="w-full py-3 bg-gray-200 text-gray-500 font-bold rounded-lg cursor-not-allowed">
                      Pilih Varian Terlebih Dahulu
                    </button>
                  )
                ) : (
                  <button disabled className="w-full py-3 bg-red-100 text-red-500 font-bold rounded-lg cursor-not-allowed">
                    Maaf, Stok Habis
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