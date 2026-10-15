"use client";

import { useState } from "react";

type Product = {
  id: number;
  nama: string;
  harga: number;
  stok: number;
  deskripsi: string;
  warna: string[] | null;
  ukuran: string[] | null;
  gambar_url: string | null;
  gambar_urls: string[] | null;
};

type Props = {
  product: Product;
  updateProduk: (data: FormData) => void | Promise<void>;
};

export default function EditProductForm({
  product,
  updateProduk,
}: Props) {
  const urls =
    product.gambar_urls?.length
      ? product.gambar_urls
      : product.gambar_url
        ? [product.gambar_url]
        : [];

  const defaultVariants = urls.map(
    (url: string, i: number) => ({
      id: crypto.randomUUID(),
      warna:
        product.warna?.[i] &&
        product.warna[i] !== "-"
          ? product.warna[i]
          : "",
      existingUrl: url,
    })
  );

  const [variants, setVariants] = useState(
    defaultVariants.length > 0
      ? defaultVariants
      : [
          {
            id: crypto.randomUUID(),
            warna: "",
            existingUrl: "",
          },
        ]
  );

  const addVariant = () => {
    setVariants((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        warna: "",
        existingUrl: "",
      },
    ]);
  };

  const removeVariant = (id: string) => {
    setVariants((previous) =>
      previous.filter((variant) => variant.id !== id)
    );
  };

  return (
    <form action={updateProduk} className="flex flex-col gap-4">
      {/* Hidden input untuk mengirim ID produk ke Server Action */}
      <input type="hidden" name="id" value={product.id} />

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Nama Produk</label>
        <input name="nama" type="text" defaultValue={product.nama} required className="border p-2 rounded" />
      </div>
      
      {/* BAGIAN DINAMIS: VARIAN WARNA DAN GAMBAR */}
      <div className="border p-4 rounded-lg bg-gray-50 flex flex-col gap-3">
        <label className="text-sm font-bold text-gray-700">Edit Warna & Gambar Produk</label>
        <p className="text-xs text-gray-500 mb-2">Kosongkan file gambar jika tidak ingin mengubah foto untuk warna tersebut.</p>
        
        {variants.map((v, index) => (
          <div key={v.id} className="flex flex-col md:flex-row gap-2 items-start md:items-center bg-white p-3 border rounded shadow-sm">
            <span className="font-bold text-gray-400 w-6">{index + 1}.</span>
            
            {/* Input Warna */}
            <input 
              name="warna" type="text" defaultValue={v.warna} placeholder="Warna (Opsional)" 
              className="border p-2 rounded text-sm w-full md:w-1/4" 
            />
            
            {/* Tampilkan foto lama (jika ada) & input hidden untuk menampung URL lama */}
            {v.existingUrl && (
              <div className="flex items-center gap-2">
                <img src={v.existingUrl} alt="old" className="w-10 h-10 object-cover rounded border" />
                <input type="hidden" name="existing_gambar" value={v.existingUrl} />
              </div>
            )}
            {!v.existingUrl && <input type="hidden" name="existing_gambar" value="" />}
            
            {/* Input File Baru (Dibuat opsional karena mungkin admin hanya mau edit harga/nama) */}
            <input 
              name="gambar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="border p-1.5 rounded text-sm w-full md:w-1/3" 
            />
            
            {variants.length > 1 && (
              <button type="button" onClick={() => removeVariant(v.id)} className="bg-red-100 text-red-600 px-3 py-2 rounded font-bold hover:bg-red-200">
                X
              </button>
            )}
          </div>
        ))}
        
        <button type="button" onClick={addVariant} className="bg-gray-200 text-gray-700 font-bold py-2 rounded mt-2 hover:bg-gray-300">
          + Tambah Warna/Gambar Baru
        </button>
      </div>

      <div className="flex gap-4">
        <div className="flex flex-col gap-1 w-1/3">
          <label className="text-sm font-medium">Harga (Rp)</label>
          <input name="harga" type="number" defaultValue={product.harga} required min="0" className="border p-2 rounded" />
        </div>
        <div className="flex flex-col gap-1 w-1/3">
          <label className="text-sm font-medium">Stok</label>
          <input name="stok" type="number" defaultValue={product.stok} required min="0" className="border p-2 rounded" />
        </div>
        <div className="flex flex-col gap-1 w-1/3">
          <label className="text-sm font-medium">Ukuran</label>
          <input name="ukuran" type="text" defaultValue={product.ukuran?.join(', ')} placeholder="S, M, L" className="border p-2 rounded uppercase text-sm" />
        </div>
      </div>
      
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Deskripsi Lengkap</label>
        <textarea name="deskripsi" defaultValue={product.deskripsi} required rows={3} className="border p-2 rounded"></textarea>
      </div>

      <button type="submit" className="w-full bg-yellow-500 text-white font-bold p-3 rounded mt-2 hover:bg-yellow-600 transition">
        Simpan Perubahan
      </button>
    </form>
  )
}