'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCartStore } from '../store/cartStore'

const formatRupiah = (value: number) => `Rp ${value.toLocaleString('id-ID')}`

export default function CartMenu() {
  const pathname = usePathname()
  const [isClient, setIsClient] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const touchStartY = useRef<number | null>(null)

  const items = useCartStore((state) => state.items)
  const removeItem = useCartStore((state) => state.removeItem)
  const decreaseItem = useCartStore((state) => state.decreaseItem)
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const hidden = pathname === '/checkout' || pathname.startsWith('/admin') || pathname.startsWith('/login')

  useEffect(() => {
    if (!isOpen || hidden) return

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, hidden])

  if (!isClient || hidden) return null

  const totalHarga = items.reduce((total, item) => total + item.harga * item.quantity, 0)
  const totalBarang = items.reduce((total, item) => total + item.quantity, 0)

  // Gestur hanya pada pegangan/header, agar scroll daftar produk tidak menutup panel.
  function handleTouchStart(event: React.TouchEvent<HTMLElement>) {
    touchStartY.current = event.touches[0]?.clientY ?? null
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLElement>) {
    if (touchStartY.current === null) return
    const endY = event.changedTouches[0]?.clientY ?? touchStartY.current
    if (endY - touchStartY.current > 80) setIsOpen(false)
    touchStartY.current = null
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Buka keranjang belanja, ${totalBarang} barang`}
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center rounded-full bg-blue-600 p-4 text-white shadow-2xl transition-transform hover:scale-105 hover:bg-blue-700"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
        </svg>
        {totalBarang > 0 && (
          <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-red-500 text-xs font-bold text-white">
            {totalBarang}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100]" role="presentation">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Tutup keranjang"
            className="absolute inset-0 h-full w-full cursor-default bg-black/50 cart-backdrop-in"
          />

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="cart-sheet-in absolute inset-x-0 bottom-0 flex max-h-[80dvh] flex-col overflow-hidden rounded-t-3xl bg-white text-gray-900 shadow-2xl md:inset-y-0 md:left-auto md:right-0 md:h-full md:max-h-none md:w-[420px] md:rounded-none"
          >
            {/* Drag handle dan header (khusus area ini menerima gestur tutup). */}
            <header
              className="shrink-0 select-none border-b border-gray-100 bg-white px-4 pb-3 pt-2 md:px-5 md:pt-5"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 md:hidden" aria-hidden="true" />
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 id="cart-title" className="text-lg font-bold text-gray-900 md:text-xl">Keranjang Belanja</h2>
                  <p className="text-xs text-gray-500">{totalBarang} barang di keranjang</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Tutup keranjang"
                  className="rounded-full p-2 text-xl font-bold text-gray-500 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
            </header>

            {/* Hanya daftar produk yang menggulir; total dan checkout tetap terlihat. */}
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-gray-50 px-3 py-4 md:px-5">
              {items.length === 0 ? (
                <div className="flex min-h-48 flex-col items-center justify-center px-4 text-center text-gray-500">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="mb-3 h-16 w-16 text-gray-300" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                  </svg>
                  <p className="font-semibold text-gray-700">Keranjang masih kosong</p>
                  <p className="mt-1 text-sm">Yuk, pilih produk yang kamu suka!</p>
                </div>
              ) : (
                items.map((item) => {
                  let itemImage = item.gambar_urls?.[0] || item.gambar_url
                  if (item.selectedWarna && item.warna && item.gambar_urls) {
                    const colorIndex = item.warna.indexOf(item.selectedWarna)
                    if (colorIndex >= 0 && item.gambar_urls[colorIndex]) itemImage = item.gambar_urls[colorIndex]
                  }

                  return (
                    <article key={`${item.id}-${item.selectedWarna ?? ''}-${item.selectedUkuran ?? ''}`} className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
                      <div className="flex items-start gap-3">
                        {itemImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={itemImage} alt={item.nama} className="h-16 w-16 shrink-0 rounded-lg border bg-gray-50 object-cover md:h-20 md:w-20" />
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">No Image</div>
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-2 text-sm font-bold text-gray-900">{item.nama}</h3>
                          <p className="mt-1 text-sm font-bold text-blue-600">{formatRupiah(item.harga)}</p>
                          {(item.selectedWarna || item.selectedUkuran) && (
                            <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-gray-600">
                              {item.selectedWarna && <span className="rounded bg-gray-100 px-2 py-1">Warna: {item.selectedWarna}</span>}
                              {item.selectedUkuran && <span className="rounded bg-gray-100 px-2 py-1">Ukuran: {item.selectedUkuran}</span>}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                        <div className="flex items-center overflow-hidden rounded-lg border border-gray-200 text-gray-900">
                          <button type="button" aria-label={`Kurangi jumlah ${item.nama}`} onClick={() => decreaseItem(item.id, item.selectedWarna, item.selectedUkuran)} className="px-3 py-1.5 text-lg font-bold hover:bg-gray-100">−</button>
                          <span className="min-w-8 px-1 text-center text-sm font-semibold">{item.quantity}</span>
                          <button type="button" aria-label={`Tambah jumlah ${item.nama}`} onClick={() => addItem({ ...item, quantity: 1 })} className="px-3 py-1.5 text-lg font-bold hover:bg-gray-100">+</button>
                        </div>
                        <button type="button" onClick={() => removeItem(item.id, item.selectedWarna, item.selectedUkuran)} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100">Hapus</button>
                      </div>
                    </article>
                  )
                })
              )}
            </div>

            {items.length > 0 && (
              <footer className="shrink-0 border-t border-gray-200 bg-white px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] md:px-5 md:py-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-700">Total Belanja</span>
                  <strong className="text-lg text-blue-600 md:text-xl">{formatRupiah(totalHarga)}</strong>
                </div>
                <Link href="/checkout" onClick={() => setIsOpen(false)} className="flex w-full items-center justify-center rounded-xl bg-green-600 px-4 py-3 text-sm font-bold text-white hover:bg-green-700 md:text-base">
                  Lanjut ke Pembayaran →
                </Link>
              </footer>
            )}
          </section>
        </div>
      )}

      <style jsx global>{`
        @keyframes cartSheetMobileIn {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes cartSheetDesktopIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes cartBackdropIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .cart-sheet-in { animation: cartSheetMobileIn 240ms ease-out both; }
        .cart-backdrop-in { animation: cartBackdropIn 200ms ease-out both; }
        @media (min-width: 768px) {
          .cart-sheet-in { animation-name: cartSheetDesktopIn; }
        }
        @media (prefers-reduced-motion: reduce) {
          .cart-sheet-in, .cart-backdrop-in { animation: none; }
        }
      `}</style>
    </>
  )
}
