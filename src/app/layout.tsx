import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QR Catalog Maker — Katalog Digital & QR Code untuk UMKM",
  description:
    "Buat katalog produk atau menu digital lengkap dengan QR code branded, keranjang pesanan WhatsApp, dan analytics kunjungan untuk UMKM Indonesia.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="antialiased bg-white text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
