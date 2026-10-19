"use client";

import { useState } from "react";

export default function LatihanForm() {
  const [form, setForm] = useState({
    nama: "",
    whatsapp: "",
    alamat: "",
  });

  return (
    <div className="mx-auto max-w-md p-6 text-gray-900">

      <h1 className="mb-5 text-2xl font-bold">
        Formulir Pelanggan
      </h1>

      {/* Input Nama */}
      <input
        type="text"
        placeholder="Nama penerima"
        value={form.nama}
        onChange={(e) =>
          setForm({
            ...form,
            nama: e.target.value,
          })
        }
        className="mb-3 w-full rounded-lg border p-3"
      />

      {/* Input WhatsApp */}
      <input
        type="tel"
        placeholder="Nomor WhatsApp"
        value={form.whatsapp}
        onChange={(e) =>
          setForm({
            ...form,
            whatsapp: e.target.value,
          })
        }
        className="mb-3 w-full rounded-lg border p-3"
      />

      {/* Input Alamat */}
      <textarea
        placeholder="Alamat lengkap"
        value={form.alamat}
        onChange={(e) =>
          setForm({
            ...form,
            alamat: e.target.value,
          })
        }
        className="mb-3 w-full rounded-lg border p-3"
      />

      {/* Menampilkan data */}
      <div className="mt-5 rounded-lg bg-gray-100 p-4">
        <h2 className="mb-2 font-bold">
          Data Pelanggan:
        </h2>

        <p>Nama: {form.nama}</p>
        <p>WhatsApp: {form.whatsapp}</p>
        <p>Alamat: {form.alamat}</p>
      </div>

    </div>
  );
}