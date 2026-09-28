'use client'

import { useCartStore } from '../store/cartStore'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function CartMenu() {
  const { items, removeItem, addItem, decreaseItem } = useCartStore()
  const [mounted, setMounted] = useState(false)
  const [isOpen, setIsOpen] = useState(false) // State untuk buka/tutup laci keranjang
  const pathname = usePathname()

  useEffect(() => {setMounted(true)}, [])
  if (!mounted) return null
  
  if (pathname.startsWith('/admin') || pathname.startsWith('/login')) {
    return null
  }
  const totalHarga = items.reduce((total, item) => total + (item.harga * item.quantity), 0)
  const totalBarang = items.reduce((total, item) => total + item.quantity, 0)

  return (
    <>
      {/* 1. IKON KERANJANG MENGAMBANG DI POJOK KANAN BAWAH (ATAU ATAS) */}
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 md:bottom-10 md:right-10 bg-blue-600 text-white p-4 rounded-full shadow-2xl hover:bg-blue-700 transition-transform hover:scale-105 z-40 flex items-center justify-center"
      >
        {/* Ikon SVG Keranjang */}
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
        </svg>

        {/* Badge Angka Jumlah Barang (Hanya muncul jika ada barang) */}
        {totalBarang > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-white animate-bounce-short">
            {totalBarang}
          </span>
        )}
      </button>

      {/* 2. BACKGROUND GELAP (OVERLAY) SAAT LACI TERBUKA */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
          onClick={() => setIsOpen(false)} // Tutup laci jika area gelap diklik
        />
      )}

      {/* 3. LACI KERANJANG (MENGGESER DARI KANAN) */}
      <div 
        className={`fixed top-0 right-0 h-full w-full md:w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header Laci */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold">Keranjang Belanja</h2>
          <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-black">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
             </svg>
          </button>
        </div>

        {/* Isi Keranjang */}
        <div className="flex-grow overflow-y-auto p-6 flex flex-col gap-4">
          {items.length === 0 ? (
            <div className="text-center text-gray-500 mt-10">
              Keranjang Anda masih kosong.
            </div>
          ) : (
            items.map((item) => (
             <div key={`${item.id}-${item.selectedWarna}-${item.selectedUkuran}`} className="flex flex-col bg-gray-50 p-3 rounded-lg border gap-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <img src={item.gambar_url} alt={item.nama} className="w-12 h-12 object-cover rounded" />
                    <div>
                      <p className="font-semibold text-sm line-clamp-1">{item.nama}</p>
                      <p className="text-xs text-blue-600 font-bold">Rp {item.harga.toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-red-500 hover:bg-red-100 p-1 rounded transition" title="Hapus Semua">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>
                  </button>
                </div>
                
                {/* KONTROL -/+ */}
                <div className="flex justify-between items-center border-t pt-2">
                   <div className="text-sm font-medium text-gray-600">Subtotal: <span className="text-black">Rp {(item.harga * item.quantity).toLocaleString('id-ID')}</span></div>
                   <div className="flex items-center bg-white border rounded">
                      <button onClick={() => decreaseItem(item.id)} className="px-3 py-1 hover:bg-gray-100 font-bold text-lg">-</button>
                      <span className="px-3 font-semibold text-sm border-x">{item.quantity}</span>
                      {/* PENTING: Untuk fungsi tambah, kita kirim seluruh objek item karena fungsi addItem di store mengharapkan data lengkap */}
                      <button onClick={() => addItem(item)} className="px-3 py-1 hover:bg-gray-100 font-bold text-lg">+</button>
                   </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Keranjang (Total & Checkout) */}
        <div className="border-t p-6 bg-gray-50">
          <div className="flex justify-between font-bold text-lg mb-4">
            <span>Total Bayar:</span>
            <span className="text-blue-600">Rp {totalHarga.toLocaleString('id-ID')}</span>
          </div>
          <button 
            disabled={items.length === 0}
            className="w-full bg-green-500 text-white font-bold py-3 rounded-lg hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Beli Sekarang via WhatsApp
          </button>
        </div>
      </div>
    </>
  )
}