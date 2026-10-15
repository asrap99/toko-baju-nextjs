"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { browserClient } from "../lib/supabase/browser";

type OrderStatus = "new" | "processing" | "shipping" | "completed" | "cancelled";
type PaymentStatus = "unpaid" | "paid";
type OrderItem = {
  product_name: string;
  quantity: number;
  unit_price: number;
  color: string | null;
  size: string | null;
  line_total: number;
};
type Order = {
  id: string;
  order_number: string;
  created_at: string;
  recipient_name: string;
  phone: string;
  regency: string;
  district: string;
  village: string;
  address_text: string;
  address_notes: string | null;
  latitude: number;
  longitude: number;
  payment_method: string;
  payment_status: PaymentStatus;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total: number;
  distance_km: number;
  eta_minutes: number;
  order_items: OrderItem[];
};

type Props = { initialOrders: Order[] };

const statusLabels: Record<OrderStatus, string> = {
  new: "Baru", processing: "Diproses", shipping: "Dikirim",
  completed: "Selesai", cancelled: "Dibatalkan",
};
const statusClasses: Record<OrderStatus, string> = {
  new: "bg-amber-100 text-amber-800",
  processing: "bg-blue-100 text-blue-800",
  shipping: "bg-violet-100 text-violet-800",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};
const paymentLabel = (method: string) => method === "cod" ? "COD" : `Transfer ${method.toUpperCase()}`;
const rupiah = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
const waNumber = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits.startsWith("8") ? `62${digits}` : digits;
};

export default function OrderDashboard({ initialOrders }: Props) {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const selected = orders.find((o) => o.id === selectedId) ?? null;
  const counts = useMemo(() => ({
    all: orders.length,
    new: orders.filter((o) => o.status === "new").length,
    processing: orders.filter((o) => o.status === "processing").length,
    shipping: orders.filter((o) => o.status === "shipping").length,
    completed: orders.filter((o) => o.status === "completed").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
  }), [orders]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return orders.filter((o) =>
      (filter === "all" || o.status === filter) &&
      (!q || [o.order_number, o.recipient_name, o.phone, o.village, o.regency]
        .some((text) => String(text ?? "").toLowerCase().includes(q)))
    );
  }, [orders, filter, search]);

  async function updateOrder(id: string, field: "status" | "payment_status", value: string) {
    setBusy(id);
    setError("");
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      const result: { order?: Partial<Order>; error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error || "Gagal menyimpan perubahan.");
      // Sinkronkan hasil yang dikonfirmasi server, bukan update sebelum respons berhasil.
      setOrders((current) => current.map((o) => o.id !== id ? o : {
        ...o,
        [field]: result.order?.[field] ?? value,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui pesanan.");
    } finally {
      setBusy(null);
    }
  }

  async function logout() {
    setLoggingOut(true);
    setError("");
    try {
      const { error: signOutError } = await browserClient().auth.signOut();
      if (signOutError) throw signOutError;
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Logout gagal, silakan coba lagi.");
      setLoggingOut(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kelola Pesanan</h1>
          <p className="mt-1 text-sm text-slate-500">Pilih satu pesanan untuk melihat detail dan memperbarui status.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => router.refresh()} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Muat ulang</button>
          <button type="button" disabled={loggingOut} onClick={() => void logout()} className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">{loggingOut ? "Keluar..." : "Keluar"}</button>
        </div>
      </header>

      {error && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {([
          ["Semua Pesanan", counts.all, "all"],
          ["Pesanan Baru", counts.new, "new"],
          ["Diproses", counts.processing, "processing"],
          ["Dikirim", counts.shipping, "shipping"],
        ] as const).map(([name, total, status]) => (
          <button type="button" key={status} onClick={() => setFilter(status)} className={`rounded-xl border p-4 text-left shadow-sm transition hover:border-blue-400 ${filter === status ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white"}`}>
            <span className="block text-xs font-medium text-slate-500">{name}</span>
            <span className="mt-1 block text-2xl font-bold text-slate-900">{total}</span>
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Daftar Pesanan</h2>
            <p className="text-xs text-slate-500">{filtered.length} dari {orders.length} pesanan yang dimuat</p>
          </div>
          <input aria-label="Cari pesanan" type="search" placeholder="Cari nomor, penerima, WA, wilayah..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 sm:max-w-sm" />
        </div>
        <div className="flex gap-2 overflow-x-auto border-b px-4 py-3">
          {(["all", "new", "processing", "shipping", "completed", "cancelled"] as const).map((s) => (
            <button key={s} type="button" onClick={() => setFilter(s)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${filter === s ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
              {s === "all" ? "Semua" : statusLabels[s]} ({counts[s]})
            </button>
          ))}
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.map((o) => (
            <button key={o.id} type="button" onClick={() => setSelectedId(o.id)} className="flex w-full flex-col gap-3 px-4 py-4 text-left transition hover:bg-blue-50 sm:flex-row sm:items-center sm:justify-between" aria-label={`Lihat pesanan ${o.order_number}`}>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900">{o.order_number}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusClasses[o.status] ?? "bg-slate-100 text-slate-700"}`}>{statusLabels[o.status] ?? o.status}</span>
                </div>
                <p className="text-sm text-slate-700">{o.recipient_name} · {o.village}, {o.regency}</p>
                <p className="text-xs text-slate-500">{new Date(o.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })} · {paymentLabel(o.payment_method)}</p>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="text-left sm:text-right">
                  <p className="font-bold text-slate-900">{rupiah(o.total)}</p>
                  <p className={`text-xs ${o.payment_status === "paid" ? "text-emerald-700" : "text-amber-700"}`}>{o.payment_status === "paid" ? "Sudah dibayar" : "Belum dibayar"}</p>
                </div>
                <span className="rounded-lg border px-3 py-2 text-xs font-semibold text-blue-700">Detail →</span>
              </div>
            </button>
          ))}
          {filtered.length === 0 && <div className="px-4 py-12 text-center text-sm text-slate-500">Tidak ada pesanan yang sesuai pencarian atau filter.</div>}
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="order-detail-title" className="flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl">
            <header className="flex items-start justify-between gap-3 border-b px-5 py-4">
              <div><h2 id="order-detail-title" className="text-lg font-bold text-slate-900">{selected.order_number}</h2><p className="text-xs text-slate-500">{new Date(selected.created_at).toLocaleString("id-ID")}</p></div>
              <button type="button" onClick={() => setSelectedId(null)} aria-label="Tutup detail" className="rounded-lg border px-3 py-1.5 text-sm hover:bg-slate-50">Tutup ✕</button>
            </header>
            <div className="space-y-5 overflow-y-auto px-5 py-5 text-sm">
              <section className="grid gap-3 sm:grid-cols-2">
                <label className="block font-medium text-slate-700">Status Pesanan
                  <select value={selected.status} disabled={busy === selected.id} onChange={(e) => void updateOrder(selected.id, "status", e.target.value)} className="mt-1 block w-full rounded-lg border p-2.5 font-normal disabled:opacity-50">
                    {Object.entries(statusLabels).map(([value, title]) => <option key={value} value={value}>{title}</option>)}
                  </select>
                </label>
                <label className="block font-medium text-slate-700">Status Pembayaran
                  <select value={selected.payment_status} disabled={busy === selected.id} onChange={(e) => void updateOrder(selected.id, "payment_status", e.target.value)} className="mt-1 block w-full rounded-lg border p-2.5 font-normal disabled:opacity-50">
                    <option value="unpaid">Belum Dibayar</option><option value="paid">Sudah Dibayar</option>
                  </select>
                </label>
              </section>
              {busy === selected.id && <p className="text-blue-700">Menyimpan perubahan...</p>}
              <section className="rounded-lg bg-slate-50 p-4">
                <h3 className="mb-2 font-bold text-slate-900">Data Penerima & Pengiriman</h3>
                <p><b>Nama:</b> {selected.recipient_name}</p>
                <p><b>WhatsApp:</b> {selected.phone}</p>
                <p><b>Wilayah:</b> {selected.village}, {selected.district}, {selected.regency}</p>
                <p><b>Alamat:</b> {selected.address_text}</p>
                {selected.address_notes && <p><b>Patokan:</b> {selected.address_notes}</p>}
                <p><b>Jarak:</b> {Number(selected.distance_km).toFixed(1)} km · <b>Estimasi:</b> {selected.eta_minutes} menit</p>
                <p><b>Metode Pembayaran:</b> {paymentLabel(selected.payment_method)}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={`https://wa.me/${waNumber(selected.phone)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-green-600 px-3 py-2 font-semibold text-white">Chat WhatsApp</a>
                  <a href={`https://www.google.com/maps?q=${selected.latitude},${selected.longitude}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-blue-600 px-3 py-2 font-semibold text-white">Buka Peta</a>
                </div>
              </section>
              <section>
                <h3 className="mb-2 font-bold text-slate-900">Produk Dipesan</h3>
                <div className="divide-y rounded-lg border">
                  {(selected.order_items ?? []).map((item, i) => <div key={i} className="flex justify-between gap-3 p-3"><div><p className="font-semibold">{item.product_name}</p><p className="text-xs text-slate-500">{item.quantity} × {rupiah(item.unit_price)}{item.color ? ` · ${item.color}` : ""}{item.size ? ` · ${item.size}` : ""}</p></div><b className="whitespace-nowrap">{rupiah(item.line_total)}</b></div>)}
                </div>
              </section>
              <section className="space-y-1 rounded-lg bg-slate-50 p-4">
                <div className="flex justify-between"><span>Subtotal</span><span>{rupiah(selected.subtotal)}</span></div>
                <div className="flex justify-between"><span>Ongkos Kirim</span><span>{rupiah(selected.delivery_fee)}</span></div>
                <div className="flex justify-between border-t pt-2 text-base font-bold"><span>Total Bayar</span><span>{rupiah(selected.total)}</span></div>
              </section>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
