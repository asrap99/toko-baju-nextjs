'use client'

import { useCartStore } from '../../store/cartStore'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, clearCart } = useCartStore()
  const [isClient, setIsClient] = useState(false)

  // Form State
  const [nama, setNama] = useState('')
  const [noHp, setNoHp] = useState('')
  const [alamat, setAlamat] = useState('')

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) return null

  // Jika keranjang kosong, kembalikan ke beranda
  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <h1 className="text-2xl font-bold mb-4">Keranjang Anda Kosong</h1>
        <Link href="/" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700">
          Kembali Belanja
        </Link>
      </div>
    )
  }

  const totalHarga = items.reduce((total, item) => total + (item.harga * item.quantity), 0)

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault()

    // 1. GANTI DENGAN NOMOR WHATSAPP ANDA (Gunakan format 62 tanpa angka 0 di depan)
    const nomorWhatsApp = "6281234567890" 

    // 2. Format daftar pesanan
    let textPesanan = `Halo, saya ingin memesan:\n\n`
    items.forEach((item, index) => {
      textPesanan += `${index + 1}. *${item.nama}*\n`
      textPesanan += `   - Jumlah: ${item.quantity} pcs\n`
      if (item.selectedWarna) textPesanan += `   - Warna: ${item.selectedWarna}\n`
      if (item.selectedUkuran) textPesanan += `   - Ukuran: ${item.selectedUkuran}\n`
      textPesanan += `   - Harga Subtotal: Rp ${(item.harga * item.quantity).toLocaleString('id-ID')}\n\n`
    })

    textPesanan += `*Total Pembayaran: Rp ${totalHarga.toLocaleString('id-ID')}*\n\n`
    textPesanan += `*Data Pengiriman:*\n`
    textPesanan += `- Nama: ${nama}\n`
    textPesanan += `- No. HP: ${noHp}\n`
    textPesanan += `- Alamat: ${alamat}\n\n`
    textPesanan += `Mohon info ongkos kirim dan nomor rekening pembayarannya ya. Terima kasih!`

    // 3. Encode teks menjadi format URL yang dipahami WhatsApp
    const encodedText = encodeURIComponent(textPesanan)
    const waLink = `https://wa.me/${nomorWhatsApp}?text=${encodedText}`

    // 4. Buka WhatsApp di tab baru
    window.open(waLink, '_blank')

    // 5. Bersihkan keranjang dan arahkan kembali ke beranda
    clearCart()
    router.push('/')
  }

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* KOLOM KIRI: Form Data Pengiriman */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Data Pengiriman</h2>
          <form onSubmit={handleCheckout} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Nama Lengkap</label>
              <input 
                type="text" required value={nama} onChange={(e) => setNama(e.target.value)}
                className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                placeholder="Masukkan nama Anda"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Nomor WhatsApp</label>
              <input 
                type="tel" required value={noHp} onChange={(e) => setNoHp(e.target.value)}
                className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                placeholder="0812xxxx..."
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Alamat Lengkap</label>
              <textarea 
                required rows={4} value={alamat} onChange={(e) => setAlamat(e.target.value)}
                className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                placeholder="Nama Jalan, RT/RW, Kelurahan, Kecamatan, Kota, Kode Pos"
              ></textarea>
            </div>
            <button 
              type="submit" 
              className="w-full bg-green-500 text-white font-bold py-4 rounded-xl hover:bg-green-600 transition shadow-md mt-4 text-lg"
            >
              Kirim Pesanan ke WhatsApp
            </button>
          </form>
        </div>

        {/* KOLOM KANAN: Ringkasan Pesanan */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border h-fit">
          <h2 className="text-xl font-bold mb-6 text-gray-800 border-b pb-4">Ringkasan Pesanan</h2>
          <div className="flex flex-col gap-4 mb-6 max-h-[400px] overflow-y-auto pr-2">
            {items.map((item) => {
               // Logika cari gambar dari CartMenu
               let itemImage = item.gambar_urls?.[0] || item.gambar_url;
               if (item.selectedWarna && item.warna && item.gambar_urls) {
                 const colorIndex = item.warna.indexOf(item.selectedWarna);
                 if (colorIndex !== -1 && item.gambar_urls[colorIndex]) {
                   itemImage = item.gambar_urls[colorIndex];
                 }
               }

              return (
                <div key={`${item.id}-${item.selectedWarna}-${item.selectedUkuran}`} className="flex gap-4">
                  <img src={itemImage} alt={item.nama} className="w-16 h-16 object-cover rounded-lg border bg-gray-50" />
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-800 line-clamp-1">{item.nama}</h4>
                    <p className="text-sm text-gray-500">
                      {item.quantity} x Rp {item.harga.toLocaleString('id-ID')}
                    </p>
                    {(item.selectedWarna || item.selectedUkuran) && (
                      <p className="text-xs text-gray-400 mt-1">
                        {item.selectedWarna && `Warna: ${item.selectedWarna}`} 
                        {item.selectedWarna && item.selectedUkuran && ' | '}
                        {item.selectedUkuran && `Ukuran: ${item.selectedUkuran}`}
                      </p>
                    )}
                  </div>
                  <div className="font-bold text-gray-900">
                    Rp {(item.harga * item.quantity).toLocaleString('id-ID')}
                  </div>
                </div>
              )
            })}
          </div>
          <div className="border-t pt-4 flex justify-between items-center text-xl">
            <span className="font-bold text-gray-700">Total:</span>
            <span className="font-black text-blue-600">Rp {totalHarga.toLocaleString('id-ID')}</span>
          </div>
        </div>

      </div>
    </main>
  )
}