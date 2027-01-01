# QR Catalog Maker v3

Web app **Next.js (App Router) + Neon PostgreSQL** yang membantu pelaku UMKM (F&B, retail, jasa) membuat, mengelola, dan mengembangkan katalog digital produk/menu mereka — lengkap dengan QR code berlogo, keranjang pesanan via WhatsApp, Open Graph preview otomatis, dan analytics kunjungan & klik pesanan.

---

## ✨ Fitur Utama

### Core & Branding
- Katalog publik dengan URL bersih `/katalog/[slug]` + **Open Graph metadata** otomatis untuk preview di WhatsApp/Instagram
- Kompatibilitas link QR lama (`/#/katalog/[slug]` otomatis di-redirect ke `/katalog/[slug]`)
- **QR Code berlogo** (`qrcode.react`) dengan download PNG resolusi tinggi
- 5 pilihan tema warna (`Warm`, `Fresh Green`, `Ocean Blue`, `Elegant Dark`, `Pastel Pink`)
- Sticky category navigation, pencarian item, filter badge (`Best Seller`, `Promo`, `Baru`), dan shimmer loading skeleton
- Harga promo / harga coret (`compare_at_price`)

### Akun & Dashboard
- Auth mandiri di Neon (`users` + `bcryptjs` + `jose` HTTP-only JWT cookie)
- Dashboard multi-katalog dengan **single-query agregasi** (total item, views, klik WA, dan grafik kunjungan 7 hari aktual)
- Duplikasi katalog (termasuk logo & semua item) & modal konfirmasi hapus
- Live preview HP/Tablet di Builder & export katalog ke PDF (A4)

### Interaksi Pelanggan
- Keranjang belanja (bottom sheet drawer) dengan input nama pembeli, catatan pesanan, dan dukungan QR per-meja (`?meja=1`)
- Checkout terformat langsung ke WhatsApp + tracking klik pesanan ke `order_events`
- Multi-bahasa (Indonesia / English)

---

## 🧱 Tech Stack

| Layer | Teknologi |
|---|---|
| Framework | Next.js 14 (App Router) + React 18 + TypeScript |
| Styling | Tailwind CSS 3.4 + Lucide Icons |
| Database | Neon PostgreSQL (`@neondatabase/serverless`) |
| Auth | Mandiri (`bcryptjs` + `jose` HTTP-only cookie) |
| Validation | `zod` |
| QR Code | `qrcode.react` |
| Hosting | Vercel |

---

## 🚀 Setup Lokal

1. Salin `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Isi variabel environment:
   - `DATABASE_URL` — connection string dari Neon Dashboard
   - `AUTH_SECRET` — string acak minimal 32 karakter (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
3. Jalankan skema database di **Neon SQL Editor** menggunakan file [db/schema.sql](db/schema.sql).
4. Install dependency & jalankan dev server:
   ```bash
   npm install
   npm run dev
   ```

---

## ☁️ Deploy ke Vercel

1. Di Vercel → **Project Settings → General → Build & Development Settings**, pastikan **Framework Preset** = **Next.js**.
2. Di **Environment Variables**, hapus env Supabase lama dan tambahkan:
   - `DATABASE_URL`
   - `AUTH_SECRET`
3. Push perubahan ke GitHub — Vercel akan otomatis build dan deploy.

---

## 📁 Struktur Folder

```
db/
└── schema.sql                       # Skema PostgreSQL Neon
src/
├── app/
│   ├── api/
│   │   ├── auth/                    # login, register, logout, me
│   │   ├── catalogs/                # CRUD, duplicate, toggle item status
│   │   └── public/catalogs/[slug]/  # public fetch, view & order-event tracking
│   ├── buat/page.tsx                # Builder buat/edit katalog
│   ├── dashboard/page.tsx           # Dashboard pemilik usaha
│   ├── katalog/[slug]/page.tsx      # Halaman publik SSR + OG metadata
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── layout.tsx
│   └── page.tsx                     # Landing page + redirect hash lama
├── components/
│   ├── ErrorBoundary.tsx
│   └── LegacyHashRedirect.tsx
├── lib/
│   ├── auth.ts                      # bcryptjs + jose session cookie
│   ├── businessTypes.ts
│   ├── catalogQueries.ts            # SQL query helpers
│   ├── db.ts                        # Neon client
│   ├── format.ts
│   ├── themes.ts
│   ├── types.ts
│   └── validation.ts                # Zod schemas
└── views/
    ├── Builder.tsx
    ├── CatalogView.tsx
    └── Dashboard.tsx
```
