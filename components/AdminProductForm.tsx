'use client'

import { useState } from 'react'

export default function AdminProductForm({ tambahProduk }: { tambahProduk: (data: FormData) => void }) {
  // State untuk menyimpan daftar baris "Warna + Gambar"
  const [variants, setVariants] = useState([{ id: Date.now() }])

  const addVariant = () => setVariants([...variants, { id: Date.now() }])
  
  const removeVariant = (id: number) => {
    setVariants(variants.filter(v => v.id !== id))
  }

  return (
    <form action={tambahProduk} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Nama Produk</label>
        <input name="nama" type="text" required className="border p-2 rounded" />
      </div>
      
      {/* BAGIAN DINAMIS: VARIAN WARNA DAN GAMBAR */}
      <div className="border p-4 rounded-lg bg-gray-50 flex flex-col gap-3">
        <label className="text-sm font-bold text-gray-700">Warna & Gambar Produk</label>
        <p className="text-xs text-gray-500 mb-2">
          Ketik nama warna, lalu pilih gambar khusus untuk warna tersebut. Jika produk tidak memiliki warna, kosongkan saja teks warnanya.
        </p>
        
        {variants.map((v, index) => (
          <div key={v.id} className="flex flex-col md:flex-row gap-2 items-start md:items-center bg-white p-3 border rounded shadow-sm">
            <span className="font-bold text-gray-400 w-6">{index + 1}.</span>
            
            {/* Input Warna */}
            <input 
              name="warna" 
              type="text" 
              placeholder="Warna (misal: Merah)" 
              className="border p-2 rounded text-sm w-full md:w-1/3" 
            />
            
            {/* Input Gambar khusus untuk warna tersebut */}
            <input 
              name="gambar" 
              type="file" 
              accept="image/*" 
              required 
              className="border p-1.5 rounded text-sm w-full md:w-1/2" 
            />
            
            {/* Tombol Hapus Baris */}
            {variants.length > 1 && (
              <button 
                type="button" 
                onClick={() => removeVariant(v.id)} 
                className="bg-red-100 text-red-600 px-3 py-2 rounded font-bold hover:bg-red-200 w-full md:w-auto"
              >
                X
              </button>
            )}
          </div>
        ))}
        
        <button 
          type="button" 
          onClick={addVariant} 
          className="bg-gray-200 text-gray-700 font-bold py-2 rounded mt-2 hover:bg-gray-300"
        >
          + Tambah Warna & Gambar Lain
        </button>
      </div>

      <div className="flex gap-4">
        <div className="flex flex-col gap-1 w-1/3">
          <label className="text-sm font-medium">Harga (Rp)</label>
          <input name="harga" type="number" required min="0" className="border p-2 rounded" />
        </div>
        <div className="flex flex-col gap-1 w-1/3">
          <label className="text-sm font-medium">Stok</label>
          <input name="stok" type="number" required min="0" className="border p-2 rounded" />
        </div>
        <div className="flex flex-col gap-1 w-1/3">
          <label className="text-sm font-medium">Ukuran</label>
          <input name="ukuran" type="text" placeholder="S, M, L" className="border p-2 rounded uppercase text-sm" />
        </div>
      </div>
      
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Deskripsi Lengkap</label>
        <textarea name="deskripsi" required rows={3} className="border p-2 rounded"></textarea>
      </div>

      <button type="submit" className="w-full bg-blue-600 text-white font-bold p-3 rounded mt-2 hover:bg-blue-700 transition">
        Simpan Produk
      </button>
    </form>
  )
}