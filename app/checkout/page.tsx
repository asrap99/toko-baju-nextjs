"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useCartStore } from "../../store/cartStore";
import AddressSelector, { type AddressData } from "../../components/AddressSelector";
import MapPicker from "../../components/MapPicker";

const STORE = { lat: -5.162303760082235, lng: 119.45603651663512 };
const PER_KM = 2500;
const MINIMUM = 10000;
const ADMIN_WA = "6282187314270"; // Ganti nomor admin

type Position = { lat: number; lng: number };
type Payment = "" | "cod" | "bsi" | "bni";
type Feature = { geometry?: { coordinates?: number[] }; properties?: Record<string, unknown> };
type Area = { position: Position; placeId: string | null; label: string };
type GeoOptions = { endpoint: "search" | "autocomplete"; text: string; type?: string; filter?: string; bias?: Position; limit?: number; signal?: AbortSignal };
const rp = (v: number) => `Rp ${v.toLocaleString("id-ID")}`;
const norm = (v: unknown) => String(v ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ").trim();
const placeName = (s: string) => norm(s.replace(/^(KOTA|KABUPATEN|KECAMATAN|KELURAHAN|DESA)\s+/i, ""));
const pos = (f: Feature): Position | null => {
  const p = f.properties ?? {};
  const lat = Number(f.geometry?.coordinates?.[1] ?? p.lat);
  const lng = Number(f.geometry?.coordinates?.[0] ?? p.lon);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
};
const label = (f: Feature) => String(f.properties?.formatted ?? f.properties?.address_line1 ?? f.properties?.name ?? "Alamat tanpa nama");
const fields = (f: Feature) => {
  const p = f.properties ?? {};
  return [p.name, p.suburb, p.neighbourhood, p.locality, p.village, p.district, p.city, p.county, p.formatted, p.address_line2].map(norm).filter(Boolean);
};
const contains = (items: string[], target: string) => items.some((s) => s === target || s.includes(target));
const matches = (f: Feature, a: AddressData) => {
  const values = fields(f);
  const regency = placeName(a.regencyName);
  const district = placeName(a.districtName);
  const village = placeName(a.villageName);
  // Tanpa batas place_id, hanya izinkan saran yang secara eksplisit cocok di kelurahan.
  return contains(values, village) && contains(values, district) && contains(values, regency);
};

async function geo(o: GeoOptions): Promise<Feature[]> {
  const q = new URLSearchParams({ endpoint: o.endpoint, text: o.text, limit: String(o.limit ?? 10), lang: "id", filter: o.filter ?? "countrycode:id" });
  if (o.type) q.set("type", o.type);
  if (o.bias) q.set("bias", `proximity:${o.bias.lng},${o.bias.lat}`);
  const response = await fetch(`/api/geocode?${q}`, { signal: o.signal });
  if (!response.ok) throw new Error(`Geoapify: ${response.status} ${await response.text()}`);
  const data = await response.json();
  return Array.isArray(data.features) ? data.features : [];
}

// Cari koordinat kelurahan dengan beberapa varian query.
// Jangan memilih koordinat yang tidak terverifikasi di kabupaten/kecamatan yang tepat.
async function findVillage(a: AddressData, signal: AbortSignal): Promise<Area | null> {
  const village = placeName(a.villageName);
  const district = placeName(a.districtName);
  const regency = placeName(a.regencyName);
  const variants = [
    `${a.villageName}, ${a.districtName}, ${regency}, Sulawesi Selatan`,
    `${a.villageName}, ${regency}, Indonesia`,
    `${a.villageName}, ${a.districtName}, Indonesia`,
  ];
  let best: { feature: Feature; position: Position; score: number } | null = null;
  for (const query of variants) {
    for (const endpoint of ["search", "autocomplete"] as const) {
      let results: Feature[] = [];
      try { results = await geo({ endpoint, text: query, filter: "countrycode:id", limit: 12, signal }); }
      catch (e) { if (signal.aborted) return null; console.warn("Cari kelurahan:", e); continue; }
      for (const f of results) {
        const p = pos(f);
        if (!p) continue;
        const v = fields(f);
        if (!contains(v, village) || !contains(v, regency)) continue;
        const score = 10 + (contains(v, district) ? 8 : 0) + (norm(f.properties?.state).includes("sulawesi selatan") ? 2 : 0);
        if (!best || score > best.score) best = { feature: f, position: p, score };
      }
      if (best && best.score >= 18) break;
    }
    if (best && best.score >= 18) break;
  }
  return best ? { position: best.position, placeId: best.feature.properties?.place_id ? String(best.feature.properties.place_id) : null, label: label(best.feature) } : null;
}

// Digunakan untuk memastikan Zustand persist dibaca setelah halaman aktif di browser.
// Tidak perlu membuat state mounted lalu mengubahnya melalui useEffect.
const subscribeToBrowser = () => () => {};

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const mounted = useSyncExternalStore(
    subscribeToBrowser,
    () => true,  // Browser: komponen boleh menampilkan data keranjang
    () => false, // Server: tunggu agar tidak terjadi hydration mismatch
  );
  const [nama, setNama] = useState("");
  const [noHp, setNoHp] = useState("");
  const [address, setAddress] = useState<AddressData | null>(null);
  const [area, setArea] = useState<Area | null>(null);
  const [areaBusy, setAreaBusy] = useState(false);
  const [alamat, setAlamat] = useState("");
  const [detail, setDetail] = useState("");
  const [suggestions, setSuggestions] = useState<Feature[]>([]);
  const [suggestBusy, setSuggestBusy] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(false);
  const [manualAddress, setManualAddress] = useState(false);
  const [mapCenter, setMapCenter] = useState<Position>(STORE);
  const [customerPos, setCustomerPos] = useState<Position | null>(null);
  const [locationStatus, setLocationStatus] = useState("");
  const [distance, setDistance] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [routeBusy, setRouteBusy] = useState(false);
  const [payment, setPayment] = useState<Payment>("");
  const [agreed, setAgreed] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const requestIdRef = useRef<string | null>(null);
  const routeSeq = useRef(0);

  function resetRoute() {
    routeSeq.current++;
    setDistance(0); setShipping(0); setRouteBusy(false);
  }
  function resetLocation() {
    setCustomerPos(null); setLocationStatus(""); resetRoute();
  }
  // Dipanggil ketika pembeli mengubah kabupaten/kecamatan/kelurahan.
  // Reset dilakukan dalam event handler, bukan langsung di dalam useEffect.
  function onRegionChanged(next: AddressData | null) {
    setAddress(next);
    setArea(null);
    setAreaBusy(Boolean(next));
    setAlamat("");
    setDetail("");
    setSelectedSuggestion(false);
    setManualAddress(false);
    setSuggestions([]);
    setSuggestBusy(false);
    setMapCenter(STORE);
    resetLocation();
  }

  // Efek 1: mengambil koordinat kelurahan dari layanan geocode.
  // setState dilakukan setelah hasil async tersedia (bukan pada awal effect).
  useEffect(() => {
    if (!address) return;

    const controller = new AbortController();

    void findVillage(address, controller.signal)
      .then((found) => {
        if (controller.signal.aborted) return;

        setArea(found);
        if (found) {
          setMapCenter(found.position);
          setLocationStatus(
            `Peta telah diarahkan ke wilayah ${address.villageName}. Lengkapi alamat lalu tentukan titik rumah.`,
          );
        } else {
          setLocationStatus(
            "Koordinat kelurahan belum ditemukan. Alamat tetap dapat diketik; gunakan pencarian atau pilih titik secara manual pada peta.",
          );
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error("Gagal mencari kelurahan:", error);
          setLocationStatus("Gagal mencari koordinat wilayah. Gunakan alamat dan titik peta manual.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setAreaBusy(false);
      });

    return () => controller.abort();
  }, [address]);

  // Daftar saran tidak ditampilkan saat alamat terlalu pendek atau sudah dipilih.
  // Derived state ini menggantikan setSuggestions([]) di awal useEffect.
  const canSearchSuggestions =
    Boolean(address) && !selectedSuggestion && alamat.trim().length >= 3;
  const visibleSuggestions = canSearchSuggestions ? suggestions : [];
  const isSearchingSuggestions = canSearchSuggestions && suggestBusy;

  // Efek 2: mencari saran alamat setelah pengguna berhenti mengetik 450 ms.
  // AbortController mencegah respons lama mengganti hasil pencarian terbaru.
  useEffect(() => {
    if (!address || !canSearchSuggestions) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSuggestBusy(true);

      try {
        const raw = alamat.trim();
        const villageQuery = `${raw}, ${address.villageName}, ${address.districtName}, ${address.regencyName}, Sulawesi Selatan`;
        const districtQuery = `${raw}, ${address.districtName}, ${address.regencyName}, Sulawesi Selatan`;

        // Gunakan beberapa pencarian, lalu saring sesuai wilayah terpilih.
        const candidates = await Promise.allSettled([
          geo({
            endpoint: "autocomplete",
            text: villageQuery,
            filter: area?.placeId ? `place:${area.placeId}` : "countrycode:id",
            bias: area?.position,
            limit: 20,
            signal: controller.signal,
          }),
          geo({
            endpoint: "search",
            text: villageQuery,
            filter: "countrycode:id",
            bias: area?.position,
            limit: 20,
            signal: controller.signal,
          }),
          geo({
            endpoint: "autocomplete",
            text: districtQuery,
            filter: "countrycode:id",
            bias: area?.position,
            limit: 20,
            signal: controller.signal,
          }),
        ]);

        if (controller.signal.aborted) return;

        const unique = new Map<string, Feature>();
        for (const result of candidates) {
          if (result.status !== "fulfilled") continue;

          for (const feature of result.value) {
            const point = pos(feature);
            if (!point) continue;

            const inVillage = matches(feature, address);
            const inPlace = Boolean(
              area?.placeId && String(feature.properties?.place_id ?? "") === area.placeId,
            );

            // Jangan tampilkan tempat di luar wilayah yang dipilih.
            if (!inVillage && !inPlace) continue;

            const key = `${norm(label(feature))}|${point.lat.toFixed(5)}|${point.lng.toFixed(5)}`;
            if (!unique.has(key)) unique.set(key, feature);
          }
        }

        setSuggestions([...unique.values()].slice(0, 20));
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Saran alamat:", error);
          setSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) setSuggestBusy(false);
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [address, area, alamat, canSearchSuggestions]);

  async function calculateRoute(p: Position) {
    resetRoute();
    const current = routeSeq.current;
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token) { setLocationStatus("Token Mapbox belum tersedia."); return; }
    setRouteBusy(true);
    try {
      const q = `${STORE.lng},${STORE.lat};${p.lng},${p.lat}`;
      const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${q}?overview=false&steps=false&access_token=${encodeURIComponent(token)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Mapbox status ${res.status}`);
      const json = await res.json();
      const route = json.routes?.[0];
      if (!route || !(route.distance > 0)) throw new Error("Rute jalan tidak ditemukan");
      if (current !== routeSeq.current) return;
      const km = route.distance / 1000;
      setDistance(km); setShipping(Math.max(MINIMUM, Math.ceil(km * PER_KM)));
    } catch (e) {
      if (current !== routeSeq.current) return;
      console.error("Routing:", e); setDistance(0); setShipping(0);
      setLocationStatus((s) => `${s} Rute jalan belum dapat dihitung; pilih titik lain jika perlu.`);
    } finally { if (current === routeSeq.current) setRouteBusy(false); }
  }
  function applyPosition(p: Position, status: string) {
    setMapCenter(p); setCustomerPos(p); setLocationStatus(status); resetRoute();
  }
  function onPinChanged(p: Position) {
    if (!address) { setLocationStatus("Pilih wilayah pengiriman terlebih dahulu."); return; }
    // Jika ada place ID, pencarian otomatis dibatasi. Untuk pin manual,
    // pengguna harus memastikan lokasi masih di kelurahan tujuan.
    applyPosition(p, "Titik dipilih secara manual. Pastikan pin masih dalam kelurahan yang dipilih.");
  }
  function onTyped(value: string) {
    setAlamat(value);
    setSelectedSuggestion(false);
    setManualAddress(false);
    setSuggestions([]);
    setSuggestBusy(false);
    resetLocation();
  }
  function pickSuggestion(f: Feature) {
    if (!address) return;
    const p = pos(f);
    if (!p) return;
    if (!area?.placeId && !matches(f, address)) return;
    setAlamat(label(f));
    setSelectedSuggestion(true);
    setManualAddress(false);
    setSuggestions([]);
    setSuggestBusy(false);
    applyPosition(p, "Alamat dipilih dari saran lokasi. Periksa dan geser pin bila perlu.");
  }
  function acceptManualAddress() {
    if (!address || !alamat.trim()) return;
    setSelectedSuggestion(true);
    setSuggestions([]);
    setSuggestBusy(false);
    setManualAddress(true);
    resetRoute();
    // Alamat teks tetap digunakan; lokasi dari kelurahan hanyalah estimasi awal.
    // Bila pin sebelumnya sudah dipilih manual, jangan menggesernya.
    if (!customerPos && area) {
      setMapCenter(area.position);
      setLocationStatus("Alamat manual diterima. Pin menggunakan titik perkiraan kelurahan; lokasi akan lebih akurat jika kamu memilih titik rumah pada peta opsional.");
    } else if (!customerPos) {
      setLocationStatus("Alamat manual diterima, tetapi koordinat wilayah belum ditemukan. Pilih titik pada peta agar ongkir dapat dihitung.");
    } else {
      setLocationStatus("Alamat manual diterima. Titik pengiriman yang sudah dipilih tetap digunakan.");
    }
  }

  // Ongkir dihitung hanya atas permintaan setelah data pengiriman lengkap.
  const deliveryComplete = nama.trim().length >= 3 && noHp.length >= 10 && noHp.length <= 15 &&
    !!address && alamat.trim().length > 0 && !!(customerPos || area?.position) && !isSearchingSuggestions;
  async function confirmShipping() {
    if (!deliveryComplete) {
      alert("Lengkapi nama, WhatsApp, wilayah, dan alamat. Jika titik wilayah tidak ditemukan, tentukan pin pada peta.");
      return;
    }
    const chosenPosition = customerPos ?? area?.position;
    if (!chosenPosition) return;
    await calculateRoute(chosenPosition);
  }

  const subtotal = items.reduce((sum, item) => sum + item.harga * item.quantity, 0);
  const grandTotal = subtotal + shipping;
  async function checkout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (nama.trim().length < 3 || noHp.length < 10 || noHp.length > 15) return alert("Nama atau nomor WhatsApp tidak valid.");
    if (!address || !alamat.trim()) return alert("Wilayah dan alamat wajib diisi.");
    if (!deliveryComplete || !shipping || routeBusy) return alert("Lengkapi data pengiriman lalu tekan Simpan Alamat terlebih dahulu.");
    if (!payment || !agreed) return alert("Pilih pembayaran dan setujui ketentuan terlebih dahulu.");
    if (savingOrder) return;
    const finalPosition = customerPos ?? area?.position;
    if (!finalPosition) return alert("Titik pengiriman belum tersedia. Pilih titik pada peta.");
    setSavingOrder(true);
    try {
      // Request ID stabil untuk menghindari duplikasi saat retry.
      if (!requestIdRef.current) requestIdRef.current = crypto.randomUUID();
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: requestIdRef.current,
          recipientName: nama.trim(), phone: noHp,
          regency: address.regencyName, district: address.districtName,
          village: address.villageName, addressText: alamat.trim(),
          addressNotes: detail.trim(), latitude: finalPosition.lat,
          longitude: finalPosition.lng, paymentMethod: payment,
          items: items.map((item) => ({
            id: item.id, quantity: item.quantity,
            color: item.selectedWarna ?? "", size: item.selectedUkuran ?? "",
          })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Gagal menyimpan pesanan");
      const saved = result.order;
      const mapLink = `https://www.google.com/maps?q=${finalPosition.lat},${finalPosition.lng}`;
    let message = `*HALO, SAYA INGIN MEMESAN:*\nNomor Pesanan: *${saved.number}*\n\n`;
    (saved.items as Array<{name:string;quantity:number;color:string;size:string;lineTotal:number}>).forEach((item, i) => {
      message += `${i + 1}. *${item.name}* (${item.quantity}x)\n`;
      if (item.color || item.size) message += `   Varian: ${item.color || ""} ${item.size || ""}\n`;
      message += `   Subtotal: ${rp(item.lineTotal)}\n`;
    });
    message += `\n*RINGKASAN BIAYA:*\n- Total Belanja: ${rp(saved.subtotal)}\n- Jarak Jalan: ${Number(saved.distanceKm).toFixed(1)} km\n- Ongkir: ${rp(saved.deliveryFee)}\n- *TOTAL BAYAR: ${rp(saved.total)}*\n\n`;
    const shortAddress = [
      `${alamat.trim()}${detail.trim() ? ` (${detail.trim()})` : ""}`,
      address.villageName,
      address.districtName,
      address.regencyName,
    ].filter(Boolean).join(", ");
    message += `*DATA PENGIRIMAN:*\n- Nama: ${nama.trim()}\n- HP: ${noHp}\n- Alamat: ${shortAddress}\n`;
    message += `- *Titik Peta:* ${mapLink}\n\n*METODE PEMBAYARAN:*\n`;
    if (payment === "cod") message += `- Metode: COD\n- Pembayaran dilakukan saat pesanan diterima.\n`;
    else message += `- Metode: Transfer Bank\n- Bank: ${payment.toUpperCase()}\n- Catatan: Nomor rekening akan diberikan oleh admin melalui WhatsApp setelah pesanan selesai diproses.\n`;
    message += `\nMohon info rekeningnya!`;
    const url = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;
    // Navigasi ke WhatsApp dilakukan hanya setelah DB berhasil menyimpan pesanan.
    // Hapus item checkout dari keranjang yang tersimpan (Zustand persist) hanya
    // setelah database mengonfirmasi pesanan. Jangan kosongkan saat request gagal.
    clearCart();
    requestIdRef.current = null;
    window.location.assign(url);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Pesanan gagal disimpan.");
    } finally {
      setSavingOrder(false);
    }
  }

  if (!mounted) return null;
  if (!items.length) return <main className="min-h-screen grid place-items-center"><Link href="/" className="rounded-lg bg-blue-600 p-3 text-white">Keranjang kosong — kembali belanja</Link></main>;
  const inputClass = "w-full rounded-lg border p-3 outline-none focus:ring-2 focus:ring-blue-500";
  const sectionClass = "border-t pt-5";
  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 lg:grid-cols-2">
        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold">Informasi Pengiriman</h1>
            <Link href="/" className="rounded-lg border px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100">← Kembali ke Belanja</Link>
          </div>
          <form id="checkout-form" onSubmit={checkout} className="space-y-5">
            <div>
              <h2 className="mb-3 font-bold text-blue-700">1. Data Penerima</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold">Nama Penerima<input className={`${inputClass} mt-1`} required minLength={3} value={nama} onChange={(e) => { setNama(e.target.value); resetRoute(); }} placeholder="Nama penerima" /></label>
                <label className="text-sm font-semibold">Nomor WhatsApp<input className={`${inputClass} mt-1`} required type="tel" value={noHp} onChange={(e) => { setNoHp(e.target.value.replace(/\D/g, "")); resetRoute(); }} placeholder="08123456789" /></label>
              </div>
            </div>
            <div className={sectionClass}>
              <h2 className="mb-3 font-bold text-blue-700">2. Pilih Wilayah Pengiriman</h2>
              <AddressSelector onChange={onRegionChanged} />
              {areaBusy && <p className="mt-2 text-xs text-blue-600">Mencari koordinat kelurahan… kolom alamat sudah bisa diisi.</p>}
              {address && !areaBusy && <p className="mt-2 text-xs text-gray-500">{area ? `Titik wilayah ditemukan: ${area.label}` : "Titik wilayah belum tersedia, pencarian alamat tetap bisa digunakan."}</p>}
            </div>
            <div className={sectionClass}>
              <h2 className="mb-3 font-bold text-blue-700">3. Masukkan Alamat Lengkap</h2>
              <label htmlFor="alamat-pengiriman" className="text-sm font-semibold">Alamat lengkap / nama jalan / nomor rumah / nama tempat</label>
              <div className="relative mt-1">
                <input
                  id="alamat-pengiriman"
                  className={`${inputClass} pr-14 disabled:bg-gray-100`}
                  disabled={!address}
                  value={alamat}
                  onChange={(e) => onTyped(e.target.value)}
                  placeholder="Contoh: Jl. Alauddin, Lorong 4, No. 12"
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (alamat.trim()) acceptManualAddress(); } }}
                />
                <button
                  type="button"
                  onClick={acceptManualAddress}
                  disabled={!address || !alamat.trim()}
                  aria-label="Gunakan alamat yang diketik secara manual"
                  title="Gunakan alamat ini jika saran tidak ditemukan"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-blue-600 p-2 text-white disabled:bg-gray-300"
                >
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l4 4L19 6" /></svg>
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-500">Pilih salah satu saran yang cocok. Jika tidak ditemukan, ketik alamat sendiri lalu klik ikon centang di ujung kolom.</p>
              {manualAddress && <p className="mt-2 text-sm text-green-700">Alamat manual telah dipakai. Pastikan alamat dan wilayah benar sebelum menyimpan.</p>}
              {isSearchingSuggestions && <p className="mt-2 text-xs text-blue-600">Mencari saran alamat, jalan, dan tempat…</p>}
              {visibleSuggestions.length > 0 && (
                <div className="mt-2 max-h-64 overflow-y-auto rounded-lg border">
                  {visibleSuggestions.map((s, i) => (
                    <button type="button" key={`${label(s)}-${i}`} onClick={() => pickSuggestion(s)} className="block w-full border-b p-3 text-left text-sm hover:bg-blue-50">
                      {label(s)}
                    </button>
                  ))}
                </div>
              )}
              <label htmlFor="detail-alamat" className="mt-4 block text-sm font-semibold">Detail Tambahan <span className="font-normal text-gray-500">(Opsional)</span></label>
              <textarea
                id="detail-alamat"
                className={`${inputClass} mt-1`}
                rows={2}
                value={detail}
                onChange={(e) => { setDetail(e.target.value); resetRoute(); }}
                placeholder="Patokan, pagar rumah, lantai, instruksi untuk kurir…"
              />
            </div>
            <div className={sectionClass}>
              <h2 className="mb-2 font-bold text-blue-700">4. Pilih Titik Lewat Peta <span className="text-sm font-normal text-gray-500">(Opsional)</span></h2>
              <p className="mb-3 text-xs text-gray-500">Jika saran alamat kurang tepat, klik atau geser pin ke titik rumah. Jika dilewati, sistem memakai perkiraan titik kelurahan (bila ditemukan). Titik peta yang tepat membantu kurir dan perhitungan ongkir.</p>
              <MapPicker position={mapCenter} setPosition={onPinChanged} />
              {locationStatus && <p className="mt-3 rounded-lg border bg-amber-50 p-3 text-sm">{locationStatus}</p>}
              {customerPos && <p className="mt-2 text-xs text-gray-500">Pin yang dipilih: {customerPos.lat.toFixed(6)}, {customerPos.lng.toFixed(6)}</p>}
            </div>
            <div className={sectionClass}>
              <button type="button" onClick={() => void confirmShipping()} disabled={!deliveryComplete || routeBusy || savingOrder} className="w-full rounded-xl bg-blue-600 p-3 font-bold text-white disabled:cursor-not-allowed disabled:bg-gray-400">
                {routeBusy ? "Menyimpan alamat & menghitung ongkir…" : shipping ? "Simpan Ulang Alamat" : "Simpan Alamat"}
              </button>
              <p className="mt-2 text-xs text-gray-500">Lengkapi nama, nomor WhatsApp, wilayah, dan alamat sebelum menyimpan. Ongkir ditampilkan setelah tombol ini ditekan. Jika alamat berubah, simpan ulang.</p>
              {shipping > 0 && <p className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">Alamat tersimpan untuk checkout ini · Jarak: {distance.toFixed(1)} km · Ongkir: {rp(shipping)}</p>}
            </div>
            <div className={sectionClass}>
              <h2 className="mb-3 font-bold text-blue-700">5. Metode Pembayaran</h2>
              <label
                className={`mb-3 flex gap-3 rounded-xl border p-4 ${
                  payment === "cod" ? "border-green-500 bg-green-50" : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={payment === "cod"}
                  onChange={() => setPayment("cod")}
                />
                <span>
                  <strong>COD</strong>
                  <br />
                  <small>Pembayaran saat pesanan diterima.</small>
                </span>
              </label>

              <div className="rounded-xl border p-4">
                <p className="mb-3 font-bold">Transfer Bank</p>
                <div className="space-y-2">
                  <label className="flex cursor-pointer gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={payment === "bsi"}
                      onChange={() => setPayment("bsi")}
                    />
                    BSI — Bank Syariah Indonesia
                  </label>
                  <label className="flex cursor-pointer gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={payment === "bni"}
                      onChange={() => setPayment("bni")}
                    />
                    BNI — Bank Negara Indonesia
                  </label>
                </div>
                {(payment === "bsi" || payment === "bni") && (
                  <p className="mt-3 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
                    Nomor rekening akan diberikan admin melalui WhatsApp setelah pesanan diproses.
                  </p>
                )}
              </div>


            </div>
          </form>
        </section>
        <aside className="h-fit rounded-2xl border bg-white p-5 shadow-sm lg:sticky lg:top-6">
          <h2 className="mb-4 border-b pb-3 text-xl font-bold">Ringkasan Pesanan</h2>
          {/* Produk yang akan dibeli */}
          <div className="mb-5 max-h-80 space-y-4 overflow-y-auto">
            {items.map((item) => (
              <div
                key={`${item.id}-${item.selectedWarna}-${item.selectedUkuran}`}
                className="flex gap-3 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <strong>{item.nama}</strong>
                  <p className="text-gray-500">
                    {item.quantity} x {rp(item.harga)} {item.selectedWarna || ""}{" "}
                    {item.selectedUkuran || ""}
                  </p>
                </div>
                <strong>{rp(item.harga * item.quantity)}</strong>
              </div>
            ))}
          </div>

          {/* Ongkir dihitung dari hasil Mapbox setelah menekan Simpan Alamat */}
          <div className="space-y-3 border-t pt-4 text-sm">
            <div className="flex justify-between">
              <span>Barang</span>
              <b>{rp(subtotal)}</b>
            </div>
            <div className="flex justify-between">
              <span>Jarak Jalan</span>
              <b>{distance ? `${distance.toFixed(1)} km` : "-"}</b>
            </div>
            <div className="flex justify-between">
              <span>Ongkir</span>
              <b>{shipping ? rp(shipping) : "Belum dihitung"}</b>
            </div>
            <div className="flex justify-between">
              <span>Pembayaran</span>
              <b>{payment === "cod" ? "COD" : payment ? `Transfer ${payment.toUpperCase()}` : "-"}</b>
            </div>
            <div className="flex justify-between border-t pt-4 text-lg font-bold">
              <span>Total Bayar</span>
              <span className="text-blue-600">
                {shipping ? rp(grandTotal) : "Menunggu ongkir"}
              </span>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <p className="font-semibold text-blue-900">Pesanan WhatsApp dibuat otomatis</p>
            <p className="mt-1 text-sm text-blue-800">
              Pesan memuat rincian produk, alamat, ongkir, peta, dan metode pembayaran.
              Mohon jangan mengubah isi pesan otomatis sebelum dikirim kepada admin.
            </p>
          </div>
          <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border bg-gray-50 p-4 text-sm">
            <input className="mt-1" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>Saya telah membaca dan menyetujui ketentuan pemesanan, metode pembayaran, serta ketentuan pesan WhatsApp di atas.</span>
          </label>
          <button type="submit" form="checkout-form" disabled={!deliveryComplete || !shipping || routeBusy || savingOrder || !payment || !agreed} className="mt-6 w-full rounded-xl bg-green-600 p-4 font-bold text-white disabled:cursor-not-allowed disabled:bg-gray-400">{savingOrder ? "Menyimpan pesanan…" : routeBusy ? "Menyimpan alamat…" : "Selesaikan & Kirim WA"}</button>
          <p className="mt-2 text-center text-xs text-gray-500">Keranjang dikosongkan setelah pesanan berhasil disimpan dan WhatsApp dibuka.</p>
        </aside>
      </div>
    </main>
  );
}
