# PRD – QR Catalog Maker
## Versi 2 — Pengembangan Ambisius (Per Modul)

---

## 0. Riwayat Revisi
| Versi | Perubahan |
|---|---|
| v1 | MVP: katalog digital + QR code, pendekatan teknis Level Medium (tanpa database, tanpa login) |
| **v2 (dokumen ini)** | Ditambahkan 9 fitur baru, disusun jadi 8 modul pengembangan. Karena kompleksitas fitur meningkat (multi-katalog, analytics, edit pasca-generate), pendekatan teknis naik ke **Level Advanced** (database + autentikasi) |

---

## 1. Ringkasan Produk
**Nama Project:** QR Catalog Maker
**Kategori:** UMKM / Productivity Tool
**Tagline:** Buat, kelola, dan kembangkan katalog digital usahamu — lengkap dengan QR code, status stok, tombol pesan WhatsApp, dan analytics.

QR Catalog Maker berkembang dari sekadar generator katalog+QR sekali-jadi, menjadi **platform pengelolaan katalog digital** yang bisa terus diupdate, dianalisis performanya, dan dipakai untuk mendorong penjualan langsung lewat WhatsApp.

## 2. Latar Belakang & Masalah
*(tidak berubah dari v1)*
UMKM kecil lintas sektor masih banyak yang pakai daftar harga/menu fisik yang mahal dicetak ulang dan tidak praktis diupdate. Versi v2 menambahkan kebutuhan baru yang muncul setelah MVP divalidasi: UMKM juga butuh cara mudah **mengelola stok**, **mendorong penjualan**, dan **melihat performa katalog mereka** — bukan cuma sekadar punya versi digital.

## 3. Target User (Persona)
Tidak berubah dari v1: Pemilik UMKM skala kecil (F&B, retail, jasa) — namun sekarang ditambah kebutuhan: mereka juga ingin **mengelola katalog secara berkelanjutan**, bukan cuma generate sekali lalu selesai.

## 4. Perubahan Pendekatan Teknis: Medium → Advanced

| Level | Kondisi v1 | Kondisi v2 |
|---|---|---|
| Data | Local/file statis, generate halaman sekali jadi | **Database (Supabase/Firebase)** — tiap usaha punya akun & katalog tersimpan permanen |
| Login | Tidak ada | **Ada** — dibutuhkan agar user bisa edit katalog kapan saja, duplikat katalog, dan lihat analytics |
| Edit pasca-generate | Tidak bisa, harus generate ulang | **Bisa** — update item, harga, status stok langsung tersimpan ke database |

> Kenaikan level ini konsekuensi logis dari fitur-fitur baru (analytics, duplikasi katalog, edit stok real-time) yang tidak mungkin dibangun tanpa database persisten.

---

## 5. Modul Pengembangan

### Modul 1 — Core Katalog Builder *(fondasi, dari MVP v1)*
- Form input data usaha & daftar item (nama, harga, kategori, deskripsi, foto)
- Generate halaman katalog digital + QR code
- Download QR (PNG), copy link katalog

### Modul 2 — Autentikasi & Manajemen Akun *(baru, prasyarat modul lain)*
- Login/register untuk pemilik usaha
- Tiap akun bisa punya lebih dari satu katalog (multi-usaha/multi-cabang)
- Dashboard ringkas: daftar katalog milik user

### Modul 3 — Branding & Presentasi
- **Pilihan tema warna katalog** — sesuaikan dengan branding usaha
- **Preview mode HP** — lihat tampilan katalog persis seperti pelanggan
- **Icon/emoji otomatis per jenis usaha** — default visual sesuai kategori (F&B, retail, jasa)

### Modul 4 — Manajemen Item Lanjutan
- **Status ketersediaan item** — toggle Tersedia/Habis per item tanpa edit ulang seluruh katalog
- **Highlight/badge produk** — tag "Best Seller", "Baru", "Promo" pada item tertentu
- Edit item kapan saja (tersimpan ke database, tidak perlu generate ulang)

### Modul 5 — Duplikasi & Multi-Katalog
- **Duplikat/clone katalog** — untuk usaha dengan banyak cabang/menu mirip
- Kelola beberapa katalog dari satu dashboard akun

### Modul 6 — Interaksi Pelanggan
- **Tombol "Pesan via WhatsApp"** di tiap item — otomatis generate pesan WA terisi nama produk & (opsional) harga
- Nomor WhatsApp usaha diatur di pengaturan profil usaha

### Modul 7 — Lokalisasi & Export
- **Multi-bahasa katalog** — toggle Indonesia/English pada tampilan publik
- **Export katalog ke PDF** — untuk kebutuhan cetak fisik sesekali

### Modul 8 — Analytics Sederhana
- Hitung jumlah scan QR / kunjungan halaman katalog
- Tampilkan statistik dasar (total views, item paling sering dilihat) di dashboard usaha

---

## 6. User Flow (Diperbarui)
```
Register/Login → Dashboard (daftar katalog)
→ Buat Katalog Baru / Duplikat Katalog / Edit Katalog
→ isi & atur item (status stok, badge, foto) → pilih tema & bahasa
→ Generate/Update Katalog → tampil preview (mode HP tersedia) + QR code
→ download QR / copy link / export PDF
→ pelanggan scan → lihat katalog → klik "Pesan via WhatsApp"
→ (dashboard) lihat analytics jumlah kunjungan
```

## 7. Data Model (Entitas Utama)
- **User**: akun pemilik usaha (email, password, nomor WA usaha)
- **Catalog**: id, owner (User), nama usaha, jenis usaha, tema warna, bahasa aktif, slug/link
- **Item**: id, catalog_id, nama, harga, kategori, deskripsi, foto, status (tersedia/habis), badge
- **CatalogView** *(untuk analytics)*: catalog_id, timestamp, (opsional) item_id yang diklik

## 8. Scope

**Modul wajib (fondasi, tidak bisa jalan tanpa ini):**
- Modul 1 (Core Builder) & Modul 2 (Autentikasi)

**Modul pengembangan (semua tetap masuk scope sesuai keputusan build ambisius):**
- Modul 3–8 seluruhnya

**Tetap di luar scope:**
- Pembayaran/transaksi online di dalam app (order tetap lewat WhatsApp, bukan checkout in-app)
- Sistem review/rating pelanggan

## 9. Kriteria Sukses
- [ ] User bisa daftar/login dan kelola lebih dari 1 katalog
- [ ] Item bisa diedit kapan saja tanpa generate ulang seluruh katalog
- [ ] Status stok & badge tampil benar di halaman publik
- [ ] Tombol WhatsApp mengarah ke chat dengan pesan terisi otomatis
- [ ] Katalog bisa ditampilkan dalam 2 bahasa
- [ ] Export PDF menghasilkan file yang rapi dan sesuai tampilan katalog
- [ ] Dashboard menampilkan jumlah kunjungan katalog dengan akurat

## 10. Tools & Teknis
| Kebutuhan | Rekomendasi |
|---|---|
| Auth & Database | Supabase (Postgres + Auth) |
| QR Code | qrcode.js |
| Export PDF | library seperti `jsPDF` atau render halaman ke PDF via `html2pdf.js` |
| Rich preview/tema | CSS variables per tema, disimpan sebagai kolom di tabel Catalog |
| Hosting | Cloudflare / Vercel |
| Vibe coding tool | Bolt.new / Lovable |
