
"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import AddToCartButton from "@/components/AddToCartButton";

// ====================================
// 1. TIPE DATA PRODUK
// ====================================

type Product = {
  id: number;
  nama: string;
  deskripsi: string | null;
  harga: number;
  stok: number;
  gambar_url: string | null;
  gambar_urls: string[] | null;
  warna: string[] | null;
  ukuran: string[] | null;
};

type ProductDetailProps = {
  params: Promise<{ id: string }>;
};

// ====================================
// 2. KOMPONEN DETAIL PRODUK
// ====================================

export default function ProductDetail({
  params,
}: ProductDetailProps) {
  const { id } = use(params);

  // Data produk dari Supabase
  const [product, setProduct] = useState<Product | null>(
    null
  );

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);

  // Pilihan pelanggan
  const [activeImage, setActiveImage] = useState("");
  const [pilihanWarna, setPilihanWarna] = useState("");
  const [pilihanUkuran, setPilihanUkuran] = useState("");
  const [qty, setQty] = useState(1);

  // ====================================
  // 3. AMBIL PRODUK DARI SUPABASE
  // ====================================

  useEffect(() => {
    let cancelled = false;

    async function getProduct() {
      setLoading(true);
      setErrorMessage("");
      setIsNotFound(false);
      setProduct(null);

      // Reset pilihan ketika ID produk berubah
      setActiveImage("");
      setPilihanWarna("");
      setPilihanUkuran("");
      setQty(1);

      // ID dari URL harus berupa angka positif
      if (!/^[1-9]\d*$/.test(id)) {
        setIsNotFound(true);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("products")
          .select(
            "id,nama,deskripsi,harga,stok,gambar_url,gambar_urls,warna,ukuran"
          )
          .eq("id", id)
          .maybeSingle();

        // Abaikan respons permintaan lama
        if (cancelled) return;

        if (error) {
          throw new Error(error.message);
        }

        if (!data) {
          setIsNotFound(true);
          return;
        }

        const foundProduct = data as Product;

        setProduct(foundProduct);

        // Gambar pertama sebagai gambar utama
        const firstImage =
          foundProduct.gambar_urls?.[0] ||
          foundProduct.gambar_url ||
          "";

        setActiveImage(firstImage);
      } catch (err) {
        if (cancelled) return;

        console.error("Gagal mengambil produk:", err);

        setErrorMessage(
          "Gagal memuat data produk. Silakan coba lagi."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void getProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // ====================================
  // 4. LOADING DAN ERROR
  // ====================================

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-lg font-semibold text-gray-600">
          Memuat data produk...
        </p>
      </main>
    );
  }

  if (errorMessage || isNotFound || !product) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-3">
          {isNotFound
            ? "Produk Tidak Ditemukan"
            : "Terjadi Kesalahan"}
        </h1>

        <p className="text-gray-500 mb-6">
          {isNotFound
            ? "Produk yang kamu cari tidak tersedia."
            : errorMessage || "Data produk tidak tersedia."}
        </p>

        <Link
          href="/"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Kembali ke Katalog
        </Link>
      </main>
    );
  }

  // ====================================
  // 5. DATA DAN VALIDASI PRODUK
  // ====================================

  const stok = Math.max(0, Number(product.stok) || 0);
  const harga = Number(product.harga) || 0;

  const daftarWarna = (product.warna ?? []).filter(
    (warna) => warna.trim() !== "" && warna !== "-"
  );

  const daftarUkuran = (product.ukuran ?? []).filter(
    (ukuran) => ukuran.trim() !== ""
  );

  const daftarGambar =
    product.gambar_urls?.length
      ? product.gambar_urls
      : product.gambar_url
        ? [product.gambar_url]
        : [];

  const hasWarna = daftarWarna.length > 0;
  const hasUkuran = daftarUkuran.length > 0;

  const isVariantComplete =
    (!hasWarna || pilihanWarna !== "") &&
    (!hasUkuran || pilihanUkuran !== "");

  const jumlahValid = qty >= 1 && qty <= stok;

  const totalHarga = harga * qty;

  const productToCart = {
    ...product,
    gambar_url: product.gambar_url ?? "",
    gambar_urls: product.gambar_urls ?? [],
    warna: product.warna ?? [],
    ukuran: product.ukuran ?? [],
    deskripsi: product.deskripsi ?? "",
    selectedWarna: pilihanWarna,
    selectedUkuran: pilihanUkuran,
    quantity: qty,
  };

  // ====================================
  // 6. FUNGSI INTERAKSI
  // ====================================

  function pilihWarna(warna: string, index: number) {
    setPilihanWarna(warna);

    const gambarWarna = product?.gambar_urls?.[index];

    if (gambarWarna) {
      setActiveImage(gambarWarna);
    }
  }

  function tambahJumlah() {
    setQty((previous) => Math.min(stok, previous + 1));
  }

  function kurangiJumlah() {
    setQty((previous) =>
      Math.max(1, previous - 1)
    );
  }

  // ====================================
  // 7. TAMPILAN HALAMAN
  // ====================================

  return (
    <main className="min-h-screen bg-gray-50 px-3 py-4 sm:px-5 sm:py-6 md:p-12">

      {/* TOMBOL KEMBALI */}

      <div className="max-w-6xl mx-auto mb-3 md:mb-6">
        <Link
          href="/"
          className="text-gray-500 hover:text-blue-600 font-medium"
        >
          ← Kembali ke Katalog
        </Link>
      </div>

      <div className="max-w-6xl mx-auto bg-white rounded-xl md:rounded-2xl shadow-sm md:shadow-lg border overflow-hidden">

        <div className="grid grid-cols-1 md:grid-cols-2">

          {/* ============================= */}
          {/* GALERI PRODUK */}
          {/* ============================= */}

          <div className="flex flex-col p-3 sm:p-5 md:p-6">

            {/* FOTO UTAMA */}

            <div className="aspect-square max-h-[340px] sm:max-h-[400px] md:aspect-auto md:h-[400px] md:max-h-none w-full bg-gray-100 rounded-lg overflow-hidden border mb-3 md:mb-4">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={product.nama}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  Tidak ada gambar
                </div>
              )}
            </div>

            {/* THUMBNAIL */}

            {daftarGambar.length > 1 && (
              <div className="flex gap-2 md:gap-4 overflow-x-auto pb-1 md:pb-2">

                {daftarGambar.map((img, index) => (
                  <button
                    key={`${img}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    aria-label={`Lihat gambar ${index + 1}`}
                    className={`w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 flex-shrink-0 rounded-md overflow-hidden border-2 transition-all ${
                      activeImage === img
                        ? "border-blue-600 shadow-md"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.nama} - gambar ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}

              </div>
            )}

          </div>

          {/* ============================= */}
          {/* INFORMASI PRODUK */}
          {/* ============================= */}

          <div className="p-4 sm:p-6 md:p-12 flex flex-col md:border-l">

            {/* NAMA PRODUK */}

            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 md:mb-2 leading-snug text-gray-900">
              {product.nama}
            </h1>

            {/* HARGA */}

            <p className="text-xl sm:text-2xl md:text-3xl text-blue-600 font-extrabold mb-5 md:mb-8">
              Rp {harga.toLocaleString("id-ID")}
            </p>

            {/* PILIH WARNA */}

            {hasWarna && (
              <div className="mb-4 md:mb-6">

                <h3 className="font-semibold text-gray-700 mb-2">
                  Pilih Warna:{" "}
                  <span className="text-black font-bold">
                    {pilihanWarna || "Belum dipilih"}
                  </span>
                </h3>

                <div className="flex flex-wrap gap-1.5 sm:gap-2">

                  {daftarWarna.map((warna, index) => (
                    <button
                      key={`${warna}-${index}`}
                      type="button"
                      onClick={() => pilihWarna(warna, index)}
                      aria-pressed={pilihanWarna === warna}
                      className={`px-3 py-1.5 sm:px-4 sm:py-2 border rounded-full text-xs sm:text-sm font-medium transition-colors ${
                        pilihanWarna === warna
                          ? "bg-black text-white border-black"
                          : "bg-white text-gray-700 border-gray-300 hover:border-black"
                      }`}
                    >
                      {warna}
                    </button>
                  ))}

                </div>

              </div>
            )}

            {/* PILIH UKURAN */}

            {hasUkuran && (
              <div className="mb-5 md:mb-8">

                <h3 className="font-semibold text-gray-700 mb-2">
                  Pilih Ukuran:{" "}
                  <span className="text-black font-bold">
                    {pilihanUkuran || "Belum dipilih"}
                  </span>
                </h3>

                <div className="flex flex-wrap gap-1.5 sm:gap-2">

                  {daftarUkuran.map((ukuran, index) => (
                    <button
                      key={`${ukuran}-${index}`}
                      type="button"
                      onClick={() => setPilihanUkuran(ukuran)}
                      aria-pressed={pilihanUkuran === ukuran}
                      className={`min-w-10 h-10 sm:min-w-12 sm:h-12 px-2 flex items-center justify-center border rounded-lg font-bold transition-colors ${
                        pilihanUkuran === ukuran
                          ? "bg-black text-white border-black"
                          : "bg-white text-gray-700 border-gray-300 hover:border-black"
                      }`}
                    >
                      {ukuran}
                    </button>
                  ))}

                </div>

              </div>
            )}

            {/* DESKRIPSI */}

            <div className="border-t py-4 md:py-6 mb-2 md:mb-4">
              <h3 className="text-base md:text-lg font-semibold mb-2">
                Deskripsi Produk
              </h3>

              <p className="text-sm md:text-base text-gray-600 leading-relaxed whitespace-pre-wrap">
                {product.deskripsi || "Tidak ada deskripsi."}
              </p>
            </div>

            {/* ============================= */}
            {/* JUMLAH BARANG */}
            {/* ============================= */}

            {stok > 0 && (
              <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">

                <span className="font-semibold text-gray-700">
                  Jumlah:
                </span>

                <div className="flex items-center border rounded-lg overflow-hidden">

                  <button
                    type="button"
                    onClick={kurangiJumlah}
                    disabled={qty <= 1}
                    aria-label="Kurangi jumlah"
                    className="px-3 py-1.5 md:px-4 md:py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-40 font-bold text-lg"
                  >
                    -
                  </button>

                  <span className="px-4 py-1.5 md:px-6 md:py-2 font-semibold text-center min-w-12 md:min-w-16">
                    {qty}
                  </span>

                  <button
                    type="button"
                    onClick={tambahJumlah}
                    disabled={qty >= stok}
                    aria-label="Tambah jumlah"
                    className="px-3 py-1.5 md:px-4 md:py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-40 font-bold text-lg"
                  >
                    +
                  </button>

                </div>

              </div>
            )}

            {/* TOTAL HARGA */}

            {stok > 0 && (
              <div className="mb-4 md:mb-6 bg-blue-50 rounded-lg p-3 md:p-4">
                <p className="text-sm text-gray-600">
                  Total Harga
                </p>

                <p className="text-lg md:text-xl font-bold text-blue-600">
                  Rp {totalHarga.toLocaleString("id-ID")}
                </p>
              </div>
            )}

            {/* ============================= */}
            {/* TOMBOL KERANJANG */}
            {/* ============================= */}

            <div className="mt-auto pt-4 md:pt-6 border-t">

              {/* INFORMASI STOK */}

              <p className="text-gray-600 font-medium mb-4">
                {stok > 0
                  ? `Sisa stok: ${stok} pcs`
                  : "Stok produk sedang habis"}
              </p>

              {/* VALIDASI PILIHAN */}

              {stok > 0 && !isVariantComplete && (
                <p className="text-red-500 text-sm mb-3 font-medium">
                  * Silakan pilih warna dan ukuran
                  yang tersedia terlebih dahulu.
                </p>
              )}

              {/* TOMBOL TAMBAH KE KERANJANG */}

              {stok <= 0 ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-2.5 md:py-3 text-sm md:text-base bg-red-100 text-red-500 font-bold rounded-lg cursor-not-allowed"
                >
                  Maaf, Stok Habis
                </button>
              ) : !isVariantComplete ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-2.5 md:py-3 text-sm md:text-base bg-gray-200 text-gray-500 font-bold rounded-lg cursor-not-allowed"
                >
                  Pilih Varian Terlebih Dahulu
                </button>
              ) : jumlahValid ? (
                <AddToCartButton
                  product={productToCart}
                  directAdd={true}
                />
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full py-2.5 md:py-3 text-sm md:text-base bg-gray-200 text-gray-500 font-bold rounded-lg cursor-not-allowed"
                >
                  Jumlah Tidak Tersedia
                </button>
              )}

            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
