'use client'

import { useCartStore } from '../store/cartStore'
import { useState, useEffect } from 'react'

export default function AddToCartButton({ product }: { product: any }) {
  const addItem = useCartStore((state) => state.addItem)
  
  // State untuk menyimpan daftar animasi gambar yang sedang terbang
  // (Menggunakan array agar pembeli bisa klik berkali-kali dengan cepat)
  const [animations, setAnimations] = useState<{ id: number; x: number; y: number }[]>([])

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    // 1. Tambahkan data ke keranjang di background
    addItem(product)
    
    // 2. Dapatkan posisi koordinat tombol (X dan Y) tepat saat diklik
    const rect = e.currentTarget.getBoundingClientRect()
    const startX = rect.left + (rect.width / 2)
    const startY = rect.top + (rect.height / 2)
    
    const id = Date.now()
    
    // 3. Masukkan koordinat awal ke dalam state untuk memicu munculnya gambar
    setAnimations((prev) => [...prev, { id, x: startX, y: startY }])
    
    // 4. Hapus elemen tersebut dari layar setelah animasinya selesai berjalan (800ms)
    setTimeout(() => {
      setAnimations((prev) => prev.filter((anim) => anim.id !== id))
    }, 800)
  }

  return (
    <>
      {/* Tombol Utama */}
      <button 
        onClick={handleAdd} 
        className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded mt-4 hover:bg-blue-700 transition-transform active:scale-95"
      >
        Tambah ke Keranjang
      </button>

      {/* Me-render semua elemen gambar yang sedang terbang (jika ada) */}
      {animations.map((anim) => (
        <FlyingImage 
          key={anim.id} 
          startX={anim.x} 
          startY={anim.y} 
          imgUrl={product.gambar_url} 
        />
      ))}
    </>
  )
}

// ========================================================
// Komponen Pembantu: Mengurus satu buah gambar terbang
// ========================================================
function FlyingImage({ startX, startY, imgUrl }: { startX: number; startY: number; imgUrl: string }) {
  const [isFlying, setIsFlying] = useState(false)

  useEffect(() => {
    // Beri jeda 10 milidetik agar gambar dirender di posisi awal (kursor) terlebih dahulu, 
    // baru kemudian class CSS tujuan animasi (isFlying) dinyalakan.
    const timer = setTimeout(() => setIsFlying(true), 10)
    return () => clearTimeout(timer)
  }, [])

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img 
      src={imgUrl} 
      alt="Produk Terbang" 
      // Z-index 100 agar terbang di atas semua elemen lain, pointer-events-none agar tidak menghalangi klik
      className="fixed z-[100] rounded-full object-cover border-2 border-blue-500 shadow-xl pointer-events-none"
      style={{
        width: '40px',
        height: '40px',
        left: startX - 20, // Dikurangi 20 (setengah ukuran) agar posisinya pas di titik tengah tombol
        top: startY - 20,
        
        // Pengaturan durasi & kehalusan animasi
        transition: 'transform 800ms cubic-bezier(0.25, 1, 0.5, 1), opacity 800ms ease-in',
        
        // Logika Perpindahan:
        // Jika isFlying true, geser ke pojok kanan bawah (100vw, 100vh) dan ukurannya mengecil.
        transform: isFlying 
          ? `translate(calc(100vw - ${startX}px - 60px), calc(100vh - ${startY}px - 60px)) scale(0.2)` 
          : 'translate(0px, 0px) scale(1)',
          
        // Semakin dekat ke keranjang, semakin transparan
        opacity: isFlying ? 0 : 1, 
      }}
    />
  )
}