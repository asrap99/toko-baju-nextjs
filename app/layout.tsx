import type { Metadata } from "next";
import { Inter } from "next/font/google"; // Tergantung font bawaan Next.js Anda, biarkan jika beda
import "./globals.css";
// IMPORT CartMenu DI SINI
import CartMenu from "@/components/CartMenu"; 

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Toko Baju Next.js",
  description: "Katalog baju terbaik",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={inter.className}>
        {/* SEMUA KONTEN HALAMAN AKAN MUNCUL DI BAWAH INI */}
        {children}
        
        {/* LETAKKAN CART MENU DI SINI AGAR SELALU ADA DI SETIAP HALAMAN */}
        <CartMenu />
      </body>
    </html>
  );
}