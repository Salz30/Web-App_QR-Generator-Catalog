# 📦 QR Catalog Maker

Aplikasi web untuk pelaku **UMKM Indonesia** yang memungkinkan pembuatan katalog digital lengkap dengan **QR Code** siap cetak — tanpa perlu daftar akun, tanpa install apapun.

🔗 **Live Demo:** [Lihat di Vercel](#) *(ganti dengan URL Vercel Anda)*

---

## ✨ Fitur Utama

- 🏪 **Buat Katalog Digital** — Isi nama usaha, jenis usaha, dan daftar produk/menu
- 🎨 **6 Pilihan Tema Warna** — Emerald, Rose, Amber, Sky, Violet, Slate
- 📸 **Upload Foto Produk** — Mendukung JPG/PNG hingga 1.5MB per item
- 📱 **Preview Mode HP & Tablet** — Lihat tampilan sebelum publish
- 🔗 **QR Code Otomatis** — Generate QR Code resolusi tinggi, siap cetak & tempel
- ⬇️ **Download & Bagikan** — Download QR Code PNG atau copy link katalog
- 🌐 **Tanpa Login** — Siapapun bisa membuat dan melihat katalog

---

## 🏗️ Jenis Usaha yang Didukung

| Jenis | Kategori |
|---|---|
| 🍴 F&B | Makanan & Minuman (warung, cafe, kedai) |
| 🌸 Bunga | Toko bunga, buket, rangkaian |
| 🧸 Mainan | Toko mainan & hobi |
| 👕 Pakaian | Toko busana & aksesoris |
| ✨ Jasa | Laundry, salon, servis, dll |
| 🏪 Lainnya | Jenis usaha lainnya |

---

## 🛠️ Tech Stack

| Teknologi | Versi | Kegunaan |
|---|---|---|
| [React](https://react.dev) | ^18.3.1 | UI Framework |
| [TypeScript](https://typescriptlang.org) | ^5.5.3 | Type Safety |
| [Vite](https://vitejs.dev) | ^5.4.2 | Build Tool & Dev Server |
| [Tailwind CSS](https://tailwindcss.com) | ^3.4.1 | Styling |
| [Supabase](https://supabase.com) | ^2.57.4 | Database & Backend |
| [qrcode.react](https://www.npmjs.com/package/qrcode.react) | ^4.2.0 | Generate QR Code |
| [lucide-react](https://lucide.dev) | ^0.344.0 | Icon Library |

---

## 📁 Struktur Proyek

```
Web-App_QR-Generator-Catalog/
├── public/
├── src/
│   ├── components/
│   │   └── ErrorBoundary.tsx     # Penangkap error global
│   ├── lib/
│   │   ├── supabase.ts           # Supabase client & types
│   │   ├── themes.ts             # Definisi tema warna
│   │   └── businessTypes.ts     # Jenis usaha & icon
│   ├── views/
│   │   ├── Home.tsx              # Halaman landing
│   │   ├── Builder.tsx           # Form pembuatan katalog
│   │   └── CatalogView.tsx       # Tampilan katalog & QR code
│   ├── App.tsx                   # Root component & routing
│   ├── main.tsx                  # Entry point React
│   └── index.css                 # Tailwind base styles
├── supabase/
│   └── migrations/               # SQL schema database
├── .env.example                  # Template environment variables
├── vercel.json                   # Konfigurasi deploy Vercel
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

---

## 🗄️ Skema Database

### Tabel `catalogs`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | `uuid` | Primary key, digunakan sebagai URL slug katalog |
| `business_name` | `text` | Nama usaha/toko |
| `business_type` | `text` | Jenis usaha (F&B, Bunga, dll) |
| `theme` | `text` | Tema warna katalog (default: emerald) |
| `items` | `jsonb` | Array item katalog `[{ name, price, category, description, photo }]` |
| `created_at` | `timestamptz` | Waktu pembuatan |

---
## 📄 Lisensi

MIT License — bebas digunakan dan dimodifikasi.

---

<p align="center">Dibuat dengan ❤️ untuk pelaku UMKM Indonesia</p>
