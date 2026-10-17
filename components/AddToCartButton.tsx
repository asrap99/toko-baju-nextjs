'use client'

import { useCartStore } from '../store/cartStore'
import { useState, useEffect } from 'react'

interface ProductType {
  id: number; nama: string; harga: number; stok: number;
  gambar_url: string; gambar_urls?: string[];
  warna?: string[]; ukuran?: string[];
  selectedWarna?: string; selectedUkuran?: string; quantity?: number;
}

export default function AddToCartButton({ product, directAdd = false }: { product: ProductType, directAdd?: boolean }) {
  const addItem = useCartStore((state) => state.addItem)
  const [animations, setAnimations] = useState<{ id: number; x: number; y: number; img: string }[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showVariantError, setShowVariantError] = useState(false)
  
  // State Varian & Kuantitas
  const [pilihanWarna, setPilihanWarna] = useState<string>('')
  const [pilihanUkuran, setPilihanUkuran] = useState<string>('')
  const [qty, setQty] = useState<number>(1)
  
  // State Gambar Aktif di Modal
  const [activeImage, setActiveImage] = useState<string>(product.gambar_urls?.[0] || product.gambar_url)

  const hasWarna = product.warna && product.warna.length > 0
  const hasUkuran = product.ukuran && product.ukuran.length > 0

  const handleInitialClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if ((hasWarna || hasUkuran) && !directAdd) {
      setIsModalOpen(true)
      setShowVariantError(false)
      setPilihanWarna('')
      setPilihanUkuran('')
      setActiveImage(product.gambar_urls?.[0] || product.gambar_url)
      setQty(1) // Reset qty tiap buka modal
    } else {
      executeAddToCart(e, product)
    }
  }

  const executeAddToCart = (e: React.MouseEvent<HTMLButtonElement>, productToSave: any) => {
    addItem(productToSave)
    const rect = e.currentTarget.getBoundingClientRect()
    setAnimations((prev) => [...prev, { id: Date.now(), x: rect.left + (rect.width / 2), y: rect.top + (rect.height / 2), img: activeImage }])
    
    setTimeout(() => { setAnimations((prev) => prev.slice(1)) }, 800)
    setIsModalOpen(false)
  }

  // FUNGSI BARU: Saat warna diklik, ubah state warna DAN ubah gambar
  const handleWarnaClick = (warna: string, index: number) => {
    setPilihanWarna(warna)
    if (product.gambar_urls && product.gambar_urls.length > index) {
      setActiveImage(product.gambar_urls[index])
    }
  }

  const handleConfirmAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    if ((hasWarna && !pilihanWarna) || (hasUkuran && !pilihanUkuran)) {
      setShowVariantError(true)
      return
    }
    setShowVariantError(false)
    executeAddToCart(e, { ...product, selectedWarna: pilihanWarna, selectedUkuran: pilihanUkuran, quantity: qty })
  }

  const warnaBelumDipilih = Boolean(hasWarna && !pilihanWarna)
  const ukuranBelumDipilih = Boolean(hasUkuran && !pilihanUkuran)
  const pesanVarian = warnaBelumDipilih && ukuranBelumDipilih
    ? "Pilih warna dan ukuran terlebih dahulu."
    : warnaBelumDipilih
      ? "Pilih warna terlebih dahulu."
      : ukuranBelumDipilih
        ? "Pilih ukuran terlebih dahulu."
        : ""

  return (
    <>
      <button
        type="button"
        onClick={handleInitialClick}
        disabled={product.stok <= 0}
        aria-label={product.stok > 0 ? "Tambah ke Keranjang" : "Stok Habis"}
        className="mt-2 w-full min-w-0 rounded-lg bg-blue-600 px-1.5 py-2.5 text-center text-[11px] font-bold leading-tight text-white transition-transform hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600 sm:mt-4 sm:px-4 sm:text-sm"
      >
        {product.stok <= 0 ? (
          "Stok Habis"
        ) : (
          <>
            <span className="sm:hidden">+ Keranjang</span>
            <span className="hidden sm:inline">Tambah ke Keranjang</span>
          </>
        )}
      </button>

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-60 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white text-gray-900 shadow-2xl">
            <div className="flex items-center gap-4 p-4 border-b bg-gray-50">
              <img src={activeImage} alt={product.nama} className="w-16 h-16 object-cover rounded-lg border" />
              <div className="flex-1">
                <h3 className="font-bold line-clamp-1">{product.nama}</h3>
                <p className="text-blue-600 font-bold">Rp {product.harga.toLocaleString('id-ID')}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 font-bold p-2 text-xl">✕</button>
            </div>

            <div className="p-6">
              {hasWarna && (
                <div className="mb-4">
                  <p className="text-sm font-semibold mb-2">Pilih Warna:</p>
                  <div className="flex flex-wrap gap-2">
                    {product.warna!.map((w, idx) => (
                      <button key={w} onClick={() => handleWarnaClick(w, idx)} className={`px-3 py-1.5 border rounded-full text-sm font-medium ${pilihanWarna === w ? 'bg-black text-white' : 'bg-white text-gray-900 hover:border-black'}`}>
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {hasUkuran && (
                <div className="mb-4">
                  <p className="text-sm font-semibold mb-2">Pilih Ukuran:</p>
                  <div className="flex flex-wrap gap-2">
                    {product.ukuran!.map((u) => (
                      <button key={u} onClick={() => setPilihanUkuran(u)} className={`w-10 h-10 border rounded-lg font-bold ${pilihanUkuran === u ? 'bg-black text-white' : 'bg-white text-gray-900 hover:border-black'}`}>
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* INPUT JUMLAH BARANG (QUANTITY) */}
              <div className="mb-6 flex items-center justify-between">
                <p className="text-sm font-semibold">Jumlah:</p>
                <div className="flex items-center border rounded-lg">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 font-bold">-</button>
                  <span className="px-4 font-semibold">{qty}</span>
                  <button onClick={() => setQty(Math.min(product.stok, qty + 1))} className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 font-bold">+</button>
                </div>
              </div>

              {showVariantError && pesanVarian && (
                <p role="alert" aria-live="polite" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                  {pesanVarian}
                </p>
              )}

              <button onClick={handleConfirmAdd} className="w-full py-3 rounded-lg font-bold text-white bg-blue-600 hover:bg-blue-700">
                Konfirmasi ({qty} barang)
              </button>
            </div>
          </div>
        </div>
      )}

      {animations.map((anim) => (
        <FlyingImage key={anim.id} startX={anim.x} startY={anim.y} imgUrl={anim.img} />
      ))}
    </>
  )
}

function FlyingImage({ startX, startY, imgUrl }: { startX: number; startY: number; imgUrl: string }) {
  const [isFlying, setIsFlying] = useState(false)
  useEffect(() => { const timer = setTimeout(() => setIsFlying(true), 10); return () => clearTimeout(timer) }, [])
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imgUrl} alt="Terbang" className="fixed z-[100] rounded-full object-cover border-2 border-blue-500 shadow-xl pointer-events-none" style={{ width: '40px', height: '40px', left: startX - 20, top: startY - 20, transition: 'transform 800ms cubic-bezier(0.25, 1, 0.5, 1), opacity 800ms ease-in', transform: isFlying ? `translate(calc(100vw - ${startX}px - 60px), calc(100vh - ${startY}px - 60px)) scale(0.2)` : 'translate(0px, 0px) scale(1)', opacity: isFlying ? 0 : 1 }} />
  )
}