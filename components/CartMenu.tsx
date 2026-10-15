'use client'

import { useCartStore } from '../store/cartStore'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation' 
import Link from 'next/link'

export default function CartMenu() {
  const [isClient, setIsClient] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const items = useCartStore((state) => state.items)
  const removeItem = useCartStore((state) => state.removeItem)
  const decreaseItem = useCartStore((state) => state.decreaseItem)
  const addItem = useCartStore((state) => state.addItem)
const pathname = usePathname();
  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient || pathname.startsWith('/admin') || pathname.startsWith('/login')) {
    return null
  }

  const totalHarga = items.reduce((total, item) => total + (item.harga * item.quantity), 0)
  const totalBarang = items.reduce((total, item) => total + item.quantity, 0)
if (pathname === "/checkout") {
  return null;
}
  return (
    <>
      {/* Tombol Keranjang Melayang */}
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-2xl hover:bg-blue-700 transition-transform hover:scale-105 z-50 flex items-center justify-center"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
        </svg>
        {totalBarang > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-white animate-bounce">
            {totalBarang}
          </span>
        )}
      </button>

      {/* Sidebar Keranjang */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-black bg-opacity-60" onClick={() => setIsOpen(false)}></div>
          
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
            
            <div className="flex items-center justify-between p-5 border-b bg-gray-50">
              <h2 className="text-xl font-bold text-gray-800">Keranjang Belanja</h2>
              <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-gray-200 rounded-full font-bold text-gray-500">
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
              {items.length === 0 ? (
                <div className="text-center text-gray-500 mt-20 flex flex-col items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-20 h-20 mb-4 text-gray-300">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                  </svg>
                  <p className="font-medium text-lg">Keranjang masih kosong</p>
                  <p className="text-sm">Yuk, mulai belanja dan penuhi keranjangmu!</p>
                </div>
              ) : (
                items.map((item) => {
                  
                  // --- LOGIKA MENCARI GAMBAR SESUAI WARNA ---
                  let itemImage = item.gambar_urls?.[0] || item.gambar_url;
                  if (item.selectedWarna && item.warna && item.gambar_urls) {
                    const colorIndex = item.warna.indexOf(item.selectedWarna);
                    // Jika warna ditemukan dan gambar di urutan tersebut ada, gunakan gambar tersebut
                    if (colorIndex !== -1 && item.gambar_urls[colorIndex]) {
                      itemImage = item.gambar_urls[colorIndex];
                    }
                  }

                  return (
                    <div key={`${item.id}-${item.selectedWarna}-${item.selectedUkuran}`} className="flex flex-col bg-white p-4 rounded-xl border gap-3 shadow-sm relative">
                      
                      <div className="flex items-start gap-4">
                        {/* FOTO PRODUK (Otomatis menyesuaikan warna) */}
                        <img src={itemImage} alt={item.nama} className="w-20 h-20 object-cover rounded-lg border bg-gray-50 shadow-sm" />
                        
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 leading-tight pr-6">{item.nama}</h3>
                          <p className="text-blue-600 font-bold mt-1">Rp {item.harga.toLocaleString('id-ID')}</p>
                          
                          {/* INFORMASI VARIAN */}
                          {(item.selectedWarna || item.selectedUkuran) && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {item.selectedWarna && (
                                <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded border font-medium">
                                  Warna: <span className="font-bold">{item.selectedWarna}</span>
                                </span>
                              )}
                              {item.selectedUkuran && (
                                <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded border font-medium">
                                  Ukuran: <span className="font-bold">{item.selectedUkuran}</span>
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* AREA KONTROL JUMLAH & HAPUS */}
                      <div className="flex items-center justify-between mt-1 pt-3 border-t">
                        <div className="flex items-center border rounded-lg bg-gray-50 overflow-hidden">
                          <button 
                            onClick={() => decreaseItem(item.id, item.selectedWarna, item.selectedUkuran)} 
                            className="px-3 py-1 bg-white hover:bg-gray-100 font-bold text-lg border-r"
                          >
                            -
                          </button>
                          <span className="px-4 font-bold text-sm min-w-[2rem] text-center">{item.quantity}</span>
                          <button 
                            onClick={() => addItem({...item, quantity: 1})} 
                            className="px-3 py-1 bg-white hover:bg-gray-100 font-bold text-lg border-l"
                          >
                            +
                          </button>
                        </div>
                        
                        <button 
                          onClick={() => removeItem(item.id, item.selectedWarna, item.selectedUkuran)}
                          className="text-red-500 hover:text-red-700 text-sm font-bold flex items-center gap-1 p-2 bg-red-50 rounded-lg hover:bg-red-100 transition"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                          Hapus
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Total & Checkout */}
            {items.length > 0 && (
              <div className="p-6 border-t bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <div className="flex justify-between items-center mb-4 text-lg">
                  <span className="font-semibold text-gray-700">Total Belanja:</span>
                  <span className="font-black text-blue-600 text-2xl">Rp {totalHarga.toLocaleString('id-ID')}</span>
                </div>
                <Link 
                  href="/checkout"
                  onClick={() => setIsOpen(false)} // Tutup menu keranjang saat pindah halaman
                  className="w-full bg-green-500 text-white font-bold py-4 rounded-xl hover:bg-green-600 transition shadow-lg text-lg flex items-center justify-center gap-2"
                >
                  Lanjut ke Pembayaran 
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </Link>
              </div>
            )}
            
          </div>
        </div>
      )}
    </>
  )
}