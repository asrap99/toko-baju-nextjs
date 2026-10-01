'use client'

import { useCartStore } from '../../store/cartStore'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
// Import khusus dari Google Maps
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api'
import MapPicker from '../../components/MapPicker'

// Wajib diletakkan di luar komponen agar tidak terjadi infinite loop
const libraries: ("places")[] = ["places"]

// LOKASI TOKO ANDA
const STORE_LOCATION = { lat:-5.162303760082235, lng: 119.45603651663512  } 
const BIAYA_PER_KM = 2500
const BIAYA_MINIMAL = 10000

function hitungJarak(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; const dLat = (lat2 - lat1) * Math.PI / 180; const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2)
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)))
}

export default function CheckoutPage() {
  const router = useRouter()
  const { items, clearCart } = useCartStore()
  const [isClient, setIsClient] = useState(false)

  const [nama, setNama] = useState('')
  const [noHp, setNoHp] = useState('')
  const [alamat, setAlamat] = useState('')
  
  const [customerPos, setCustomerPos] = useState(STORE_LOCATION)
  const [jarakKm, setJarakKm] = useState(0)
  const [ongkir, setOngkir] = useState(0)

  // --- MEMUAT GOOGLE MAPS API ---
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries: libraries,
    language: 'id',
    region: 'ID'
  })

  // Ref untuk fitur pencarian
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)

  useEffect(() => { setIsClient(true) }, [])

  useEffect(() => {
    const jarak = hitungJarak(STORE_LOCATION.lat, STORE_LOCATION.lng, customerPos.lat, customerPos.lng)
    setJarakKm(jarak)
    setOngkir(Math.max(BIAYA_MINIMAL, Math.round(jarak * BIAYA_PER_KM)))
  }, [customerPos])

  // --- FUNGSI SAAT ALAMAT DIPILIH DARI AUTOCOMPLETE GOOGLE ---
  const onPlaceChanged = () => {
    if (autocompleteRef.current) {
      const place = autocompleteRef.current.getPlace()
      if (place.geometry && place.geometry.location) {
        const lat = place.geometry.location.lat()
        const lng = place.geometry.location.lng()
        
        setCustomerPos({ lat, lng }) // Pindahkan pin
        // Masukkan alamat lengkap dari Google ke kolom alamat
        setAlamat(place.formatted_address || '')
      }
    }
  }

  if (!isClient) return null
  if (items.length === 0) return ( <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50"><Link href="/" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold">Kembali Belanja</Link></div> )

  const totalBelanja = items.reduce((total, item) => total + (item.harga * item.quantity), 0)
  const grandTotal = totalBelanja + ongkir

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault()
    if (noHp.length < 10) return alert("Nomor HP tidak valid.")
    if (alamat.length < 10) return alert("Alamat terlalu singkat.")
    
    const nomorWhatsApp = "6281234567890" 
    const mapLink = `https://www.google.com/maps?q=${customerPos.lat},${customerPos.lng}`

    let textPesanan = `*HALO, SAYA INGIN MEMESAN:*\n\n`
    items.forEach((item, i) => {
      textPesanan += `${i + 1}. *${item.nama}* (${item.quantity}x)\n`
      if (item.selectedWarna || item.selectedUkuran) textPesanan += `   Varian: ${item.selectedWarna || ''} ${item.selectedUkuran || ''}\n`
      textPesanan += `   Subtotal: Rp ${(item.harga * item.quantity).toLocaleString('id-ID')}\n`
    })

    textPesanan += `\n*RINGKASAN BIAYA:*\n- Total Belanja: Rp ${totalBelanja.toLocaleString('id-ID')}\n- Ongkir (${jarakKm.toFixed(1)} km): Rp ${ongkir.toLocaleString('id-ID')}\n- *TOTAL BAYAR: Rp ${grandTotal.toLocaleString('id-ID')}*\n\n`
    textPesanan += `*DATA PENGIRIMAN:*\n- Nama: ${nama}\n- HP: ${noHp}\n- Alamat: ${alamat}\n- *Titik Peta:* ${mapLink}\n\nMohon info rekeningnya!`

    window.open(`https://wa.me/${nomorWhatsApp}?text=${encodeURIComponent(textPesanan)}`, '_blank')
    clearCart()
    router.push('/')
  }

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* KIRI: Form & Peta */}
        <div className="bg-white p-6 rounded-2xl shadow border">
          <h2 className="text-2xl font-bold mb-6">Informasi Pengiriman</h2>
          <form id="checkout-form" onSubmit={handleCheckout} className="flex flex-col gap-4">
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Nama Penerima</label>
                <input type="text" required minLength={3} value={nama} onChange={(e) => setNama(e.target.value)} className="w-full border p-3 rounded-lg focus:ring-2 outline-none" placeholder="Budi Santoso" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Nomor WhatsApp</label>
                <input type="tel" required pattern="[0-9]{10,15}" value={noHp} onChange={(e) => setNoHp(e.target.value.replace(/\D/g, ''))} className="w-full border p-3 rounded-lg focus:ring-2 outline-none" placeholder="08123456789" />
              </div>
            </div>

            {/* --- FITUR GOOGLE AUTOCOMPLETE --- */}
            <div className="mt-2 border-t pt-4">
              <label className="block text-sm font-semibold text-blue-700 mb-1">1. Cari Kota / Kecamatan / Area Anda</label>
              {isLoaded ? (
                <Autocomplete
                  onLoad={(autocomplete) => { autocompleteRef.current = autocomplete }}
                  onPlaceChanged={onPlaceChanged}
                  options={{ componentRestrictions: { country: "id" } }} // Hanya cari di Indonesia
                >
                  <input 
                    type="text" 
                    className="w-full border-2 border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                    placeholder="Ketik nama tempat, jalan, atau patokan..." 
                    onKeyDown={(e) => { e.key === 'Enter' && e.preventDefault() }} // Cegah form tersubmit saat tekan Enter di pencarian
                  />
                </Autocomplete>
              ) : (
                <div className="w-full h-12 bg-gray-100 rounded-lg animate-pulse flex items-center px-4 text-gray-400">Memuat pencarian Google...</div>
              )}
            </div>

            {/* KOMPONEN PETA GOOGLE */}
            <div className="mt-1 relative z-0">
              <div className="flex justify-between items-end mb-2">
                <p className="text-xs text-gray-500">2. Pastikan titik (pin) sudah sesuai dengan lokasi rumah/tujuan Anda. Anda bisa menggesernya.</p>
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded font-bold whitespace-nowrap ml-2">Jarak: {jarakKm.toFixed(1)} km</span>
              </div>
              {isLoaded ? (
                <MapPicker position={customerPos} setPosition={setCustomerPos} />
              ) : (
                 <div className="w-full h-[300px] bg-gray-100 rounded-lg animate-pulse flex justify-center items-center">Memuat Peta...</div>
              )}
            </div>

            <div className="mt-2">
              <label className="block text-sm font-semibold mb-1">3. Detail Alamat / Patokan Lengkap</label>
              <textarea required minLength={10} rows={3} value={alamat} onChange={(e) => setAlamat(e.target.value)}
                className="w-full border p-3 rounded-lg focus:ring-2 outline-none" placeholder="Tuliskan nomor rumah, warna cat, atau patokan terdekat (wajib diisi)..."></textarea>
            </div>

          </form>
        </div>

        {/* KANAN: Ringkasan & Total */}
        <div className="bg-white p-6 rounded-2xl shadow border h-fit sticky top-6">
          <h2 className="text-xl font-bold mb-4 border-b pb-4">Ringkasan Pesanan</h2>
          <div className="flex flex-col gap-4 mb-6 max-h-[350px] overflow-y-auto">
            {items.map((item) => (
              <div key={`${item.id}-${item.selectedWarna}-${item.selectedUkuran}`} className="flex gap-4 items-center">
                <div className="w-12 h-12 bg-gray-100 rounded border overflow-hidden flex-shrink-0">
                   <img src={item.gambar_urls?.[item.warna?.indexOf(item.selectedWarna || '') ?? -1] || item.gambar_urls?.[0] || item.gambar_url} alt="img" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 text-sm">
                  <h4 className="font-bold line-clamp-1">{item.nama}</h4>
                  <p className="text-gray-500">{item.quantity} x Rp {item.harga.toLocaleString('id-ID')}</p>
                </div>
                <div className="font-bold text-sm">Rp {(item.harga * item.quantity).toLocaleString('id-ID')}</div>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 space-y-3">
            <div className="flex justify-between text-gray-600"><span>Total Harga Barang</span><span className="font-semibold">Rp {totalBelanja.toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between text-gray-600"><span>Ongkos Kirim ({jarakKm.toFixed(1)} km)</span><span className="font-semibold">Rp {ongkir.toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between items-center text-xl mt-4 border-t pt-4"><span className="font-bold text-gray-800">Total Bayar:</span><span className="font-black text-blue-600 text-2xl">Rp {grandTotal.toLocaleString('id-ID')}</span></div>
          </div>

          <button form="checkout-form" type="submit" className="w-full bg-green-500 text-white font-bold py-4 rounded-xl hover:bg-green-600 transition shadow-lg mt-6 text-lg">
            Selesaikan & Kirim WA
          </button>
        </div>

      </div>
    </main>
  )
}