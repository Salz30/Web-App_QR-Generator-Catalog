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

## 🚀 Cara Menjalankan Lokal

### Prasyarat
- [Node.js](https://nodejs.org) v18 atau lebih baru
- Akun [Supabase](https://supabase.com) (gratis)

### 1. Clone Repository

```bash
git clone https://github.com/username/Web-App_QR-Generator-Catalog.git
cd Web-App_QR-Generator-Catalog
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Salin file template dan isi dengan kredensial Supabase Anda:

```bash
cp .env.example .env
```

Edit file `.env`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
```

> 📍 Temukan kredensial di: **Supabase Dashboard → Project Settings → API**

### 4. Setup Database

Jalankan SQL berikut di **Supabase SQL Editor** (berurutan):

**Migration 1** — Buat tabel:
```sql
-- File: supabase/migrations/20260721063310_create_catalogs_table.sql
CREATE TABLE IF NOT EXISTS catalogs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  business_type text NOT NULL,
  theme text NOT NULL DEFAULT 'emerald',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE catalogs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_select_catalogs" ON catalogs FOR SELECT
  TO anon, authenticated USING (true);
CREATE POLICY "anon_insert_catalogs" ON catalogs FOR INSERT
  TO anon, authenticated WITH CHECK (true);
CREATE POLICY "anon_update_catalogs" ON catalogs FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "anon_delete_catalogs" ON catalogs FOR DELETE
  TO anon, authenticated USING (true);
```

**Migration 2** — Perketat keamanan RLS:
```sql
-- File: supabase/migrations/20260721063931_tighten_catalogs_rls_policies.sql
DROP POLICY IF EXISTS "anon_insert_catalogs" ON catalogs;
DROP POLICY IF EXISTS "anon_update_catalogs" ON catalogs;
DROP POLICY IF EXISTS "anon_delete_catalogs" ON catalogs;

CREATE POLICY "anon_insert_catalogs" ON catalogs FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    business_type IN ('F&B', 'Bunga', 'Mainan', 'Pakaian', 'Jasa', 'Lainnya')
  );
```

### 5. Jalankan Dev Server

```bash
npm run dev
```

Buka [http://localhost:5173](http://localhost:5173) di browser.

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

## 🌐 Deploy ke Vercel

### 1. Push ke GitHub

```bash
git add .
git commit -m "your commit message"
git push
```

### 2. Import di Vercel

1. Buka [vercel.com](https://vercel.com) → Login dengan GitHub
2. Klik **"Add New Project"** → Import repository ini
3. Tambahkan **Environment Variables**:

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | URL project Supabase Anda |
| `VITE_SUPABASE_ANON_KEY` | Anon key Supabase Anda |

4. Klik **"Deploy"**

> ✅ Setelah itu, setiap `git push` akan otomatis trigger re-deploy di Vercel.

---

## 🔒 Keamanan

- File `.env` **tidak pernah** di-commit ke GitHub (sudah ada di `.gitignore`)
- Row Level Security (RLS) aktif di semua tabel Supabase
- Katalog bersifat **publik read-only** setelah dibuat (tidak bisa diedit/dihapus via anon key)
- Validasi `business_type` di level database untuk mencegah data tidak valid

---

## 🔧 Scripts yang Tersedia

```bash
npm run dev        # Jalankan dev server (localhost:5173)
npm run build      # Build untuk production
npm run preview    # Preview hasil build
npm run lint       # Cek kode dengan ESLint
npm run typecheck  # Cek TypeScript tanpa compile
```

---

## 🐛 Troubleshooting

### Layar putih saat dibuka di browser
- Pastikan `.env` sudah diisi dengan benar (URL tanpa `/rest/v1/` di belakang)
- Restart dev server setelah mengubah `.env`: `Ctrl+C` lalu `npm run dev`
- Jika menggunakan ad blocker, tambahkan pengecualian untuk `localhost`

### QR code tidak bisa diakses dari ponsel
- Saat development, ponsel harus terhubung WiFi yang sama dengan PC
- Solusi terbaik: deploy ke Vercel agar QR code punya URL publik

### Error saat insert katalog
- Pastikan SQL migration sudah dijalankan di Supabase
- Cek tabel `catalogs` sudah ada di **Supabase → Table Editor**

---

## 📄 Lisensi

MIT License — bebas digunakan dan dimodifikasi.

---

<p align="center">Dibuat dengan ❤️ untuk pelaku UMKM Indonesia</p>
