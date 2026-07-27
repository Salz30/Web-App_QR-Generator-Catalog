# QR Catalog Maker

Web app yang membantu pelaku UMKM (F&B, retail, jasa) membuat, mengelola, dan mengembangkan katalog digital produk/menu mereka — lengkap dengan QR code branded, sistem keranjang pesanan via WhatsApp, dan analytics kunjungan.


---

## ✨ Fitur Utama

### Core
- Buat katalog digital dari form sederhana (nama usaha, jenis usaha, daftar item)
- Generate QR code otomatis yang mengarah ke halaman katalog publik
- Download QR code (PNG) & copy link katalog

### Akun & Manajemen
- Autentikasi (login/register) untuk pemilik usaha
- Dashboard multi-katalog — satu akun bisa kelola beberapa katalog/cabang
- Duplikasi katalog untuk usaha dengan menu/cabang mirip
- Edit item kapan saja tanpa perlu generate ulang

### Branding & Tampilan
- Pilihan tema warna katalog sesuai branding usaha
- Preview mode tampilan HP
- Icon otomatis sesuai jenis usaha
- QR code dengan logo usaha di tengah (tetap scannable)
- Tampilan katalog dengan sticky category navigation, skeleton loading, dan efek hover halus

### Manajemen Item
- Toggle status ketersediaan item (Tersedia / Habis)
- Badge produk (Best Seller, Baru, Promo)

### Interaksi Pelanggan
- Keranjang pesanan — pelanggan pilih beberapa item sebelum kirim satu pesan WhatsApp sekaligus
- Tombol "Pesan via WhatsApp" per item dengan pesan otomatis terformat

### Lainnya
- Multi-bahasa (Indonesia/English) pada tampilan publik
- Export katalog ke PDF untuk kebutuhan cetak
- Analytics sederhana: jumlah kunjungan per katalog

---

## 🧱 Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | React + Vite |
| Styling | Tailwind CSS |
| Database & Auth | Supabase (PostgreSQL + Auth) |
| Storage | Supabase Storage (foto item & logo usaha) |
| QR Code | `qr-code-styling` (mendukung logo & custom warna) |
| Export PDF | `html2pdf.js` |
| Chart Analytics | `recharts` |
| Hosting | Vercel / Cloudflare |

---

## 📁 Struktur Folder (Ringkas)

```
src/
├── components/
│   ├── catalog/          # Komponen tampilan katalog publik (card item, badge, dll.)
│   ├── cart/              # Komponen keranjang (drawer, floating button)
│   ├── dashboard/         # Komponen dashboard pemilik usaha
│   └── shared/            # Komponen umum (button, input, dll.)
├── pages/
│   ├── Home.jsx
│   ├── Login.jsx / Register.jsx
│   ├── Dashboard.jsx
│   ├── CatalogEditor.jsx  # Form buat/edit katalog & item
│   └── CatalogPublic.jsx  # Halaman publik /catalog/:slug
├── lib/
│   └── supabaseClient.js
├── i18n/                  # Terjemahan label UI (ID/EN)
└── App.jsx
```

---

## 🗄️ Skema Database (Supabase)

```
catalogs (id, owner_id, business_name, business_type, theme_color, language,
          whatsapp_number, logo_url, slug, created_at, updated_at)

items (id, catalog_id, name, price, category, description, photo_url,
       status ['available' | 'sold_out'], badge ['none' | 'best_seller' | 'new' | 'promo'],
       created_at, updated_at)

catalog_views (id, catalog_id, viewed_at)
```

RLS Policy singkat:
- `catalogs` & `items`: hanya owner yang bisa insert/update/delete; publik hanya bisa `SELECT`.
- `catalog_views`: publik (anon) bisa `INSERT`; hanya owner katalog terkait yang bisa `SELECT`.

---

## 🗺️ Roadmap Pengembangan

| Modul | Status |
|---|---|
| Core Katalog Builder | ✅ Selesai |
| Autentikasi & Multi-Katalog | ✅ Selesai |
| Branding & Presentasi | ✅ Selesai |
| Manajemen Item Lanjutan (stok & badge) | ✅ Selesai |
| Duplikasi Katalog | ✅ Selesai |
| Tombol Pesan via WhatsApp | ✅ Selesai |
| Multi-Bahasa & Export PDF | ✅ Selesai |
| Analytics Kunjungan | ✅ Selesai |
| Keranjang Pesanan (Cart) | 🔄 Dalam pengembangan |
| QR Code dengan Logo | 🔄 Dalam pengembangan |
| Perbaikan Tampilan Katalog | 🔄 Dalam pengembangan |

> Sesuaikan status di atas dengan progress terbaru kamu.

---

## 📌 Catatan Pengembangan

Proyek ini dibangun dengan pendekatan *vibe coding* — dikembangkan bertahap per modul menggunakan bantuan AI (Bolt.new / Antigravity) berdasarkan dokumen PRD. Detail prompt yang digunakan untuk tiap modul tersedia di:
- `Prompt_Build_Side_Hustle_Matcher_Platform.md` _(jika relevan)_
- `Prompt_Antigravity_QR_Catalog_Update.md`
- `Prompt_Antigravity_Cart_QR_Tampilan.md`

---

## 👤 Author

Salman Azhar Latisio — Program Magang Vibe Coding
