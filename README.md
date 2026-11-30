# Toko Baju — E-Commerce Website

Aplikasi e-commerce berbasis web yang dikembangkan untuk mendukung proses penjualan produk fashion secara digital. Project ini dibangun sebagai personal project untuk menerapkan dan mengembangkan kemampuan Full-Stack Web Development menggunakan teknologi web modern.

## Overview

Toko Baju merupakan platform e-commerce yang menyediakan pengalaman berbelanja secara online, mulai dari melihat katalog produk, memilih varian produk, mengelola keranjang belanja, hingga melakukan checkout.

Aplikasi ini juga dilengkapi dengan dashboard admin untuk membantu pengelolaan produk dan pesanan, serta integrasi WhatsApp untuk mempermudah komunikasi antara pelanggan dan penjual.

Salah satu fokus pengembangannya adalah sistem pengiriman lokal yang memungkinkan pelanggan menentukan alamat pengiriman dan menghitung ongkos kirim berdasarkan jarak.

## Features

### Customer Features
- **Product Catalog:** Menampilkan daftar produk fashion beserta informasi produk.
- **Product Details:** Menampilkan detail produk dan pilihan varian seperti warna dan ukuran.
- **Shopping Cart:** Mengelola produk yang akan dibeli menggunakan Zustand.
- **Checkout System:** Mengelola informasi pelanggan, alamat pengiriman, dan pesanan.
- **Delivery Fee Calculation:** Mendukung perhitungan ongkos kirim berdasarkan jarak pengiriman.
- **Address Search:** Integrasi Geoapify untuk membantu pencarian alamat.
- **Payment Methods:** Mendukung pilihan pembayaran COD dan transfer bank.
- **WhatsApp Integration:** Mengarahkan pelanggan ke WhatsApp untuk konfirmasi pesanan.

### Admin Features
- **Product Management:** Mengelola informasi produk.
- **Order Management:** Melihat dan mengelola pesanan pelanggan.
- **Order Status:** Mengelola status pesanan seperti Baru, Diproses, Dikirim, dan Selesai.

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | React framework untuk pengembangan aplikasi web |
| React | Membangun antarmuka pengguna |
| TypeScript | Menambahkan type safety pada kode |
| Tailwind CSS | Styling dan responsive interface |
| Supabase | Database dan backend services |
| Zustand | State management untuk keranjang belanja |
| Geoapify | Pencarian dan geocoding alamat |

## Application Flow

1. Pelanggan membuka katalog dan memilih produk.
2. Pelanggan menentukan varian dan jumlah produk.
3. Produk dimasukkan ke keranjang belanja.
4. Pelanggan mengisi informasi checkout dan alamat pengiriman.
5. Sistem memproses informasi pesanan dan biaya pengiriman.
6. Data pesanan disimpan ke Supabase.
7. Pelanggan diarahkan ke WhatsApp untuk konfirmasi pesanan.
8. Admin mengelola pesanan melalui dashboard.

## Project Structure

Struktur utama project:

```text
toko-baju-nextjs/
├── app/
│   ├── admin/
│   │   └── pesanan/
│   ├── checkout/
│   └── page.tsx
│
├── components/
│   ├── AddressSelector.tsx
│   └── MapPicker.tsx
│
├── lib/
├── public/
├── package.json
├── package-lock.json
├── tsconfig.json
└── .gitignore
```

*Struktur di atas merupakan gambaran direktori utama. Beberapa folder dan file lain tidak ditampilkan.*

## Getting Started

Ikuti langkah berikut untuk menjalankan project secara lokal.

### 1. Clone Repository

```bash
git clone https://github.com/asrap99/toko-baju-nextjs.git
```

### 2. Navigate to Project Directory

```bash
cd toko-baju-nextjs
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Buat file `.env.local` di direktori utama project.

Contoh konfigurasi:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEOAPIFY_API_KEY=your_geoapify_api_key
```

Sesuaikan nama variabel dengan konfigurasi yang digunakan di dalam source code project.

Pastikan seluruh kredensial asli disimpan secara lokal dan tidak diunggah ke repository.

### 5. Run Development Server

```bash
npm run dev
```

Buka browser dan akses:

```text
http://localhost:3000
```

## Development Focus

Dalam proses pengembangan project ini, beberapa aspek yang menjadi fokus pembelajaran dan implementasi antara lain:

- Building responsive user interfaces.
- Component-based development menggunakan React.
- State management menggunakan Zustand.
- Database integration menggunakan Supabase.
- API integration untuk pencarian alamat.
- Implementasi alur checkout dan pengelolaan pesanan.
- Problem-solving dan debugging dalam pengembangan aplikasi web.

## Project Status

**Ongoing Development**

Project ini masih dalam tahap pengembangan dan penyempurnaan fitur. Pengembangan dilakukan secara bertahap untuk meningkatkan fungsionalitas, pengalaman pengguna, dan kualitas kode.

## Author

Developed as a personal project to explore and implement modern web development technologies.

**GitHub:** https://github.com/asrap99

---

*Built with Next.js, TypeScript, and Supabase.*