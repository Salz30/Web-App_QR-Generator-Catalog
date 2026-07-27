# Prompt untuk AI Antigravity — Update QR Catalog Maker (Versi Ambisius, Per Modul)

Kerjakan berurutan sesuai nomor modul. **Modul 1 & 2 wajib selesai dan tervalidasi dulu** sebelum lanjut ke modul lain, karena semua modul berikutnya bergantung pada database & autentikasi.

---

## MODUL 1 — Migrasi Core Builder ke Database

```
Saya sedang mengembangkan web app "QR Catalog Maker" yang sebelumnya berjalan tanpa
database (data katalog disimpan sebagai halaman statis/local storage). Saya ingin
migrasikan ke Supabase (Postgres) supaya data katalog tersimpan permanen dan bisa
diedit kapan saja.

Tolong bantu saya:
1. Buat struktur tabel Supabase:
   - catalogs (id, owner_id, business_name, business_type, theme_color, language,
     slug, created_at, updated_at)
   - items (id, catalog_id, name, price, category, description, photo_url,
     status ['available'/'sold_out'], badge ['none'/'best_seller'/'new'/'promo'],
     created_at, updated_at)
2. Ubah alur "Generate Katalog" yang sebelumnya membuat halaman statis, menjadi:
   insert data ke tabel catalogs & items, lalu halaman katalog publik
   (misal route /catalog/:slug) mengambil data dari database secara real-time.
3. Pastikan perubahan ini tidak merusak fitur yang sudah ada (form input,
   generate QR code, download QR, copy link) — hanya sumber datanya yang pindah
   dari statis ke database.

Jelaskan ke saya struktur file/folder yang berubah, dan environment variable
Supabase apa saja yang perlu saya set di .env dan di Vercel.
```

---

## MODUL 2 — Autentikasi & Multi-Katalog

```
Tambahkan sistem autentikasi ke web app QR Catalog Maker menggunakan Supabase Auth
(email & password). Setelah login, user diarahkan ke Dashboard yang menampilkan
daftar semua katalog miliknya (bisa lebih dari satu, untuk usaha dengan banyak
cabang atau owner dengan beberapa usaha).

Spesifikasi:
1. Halaman Register & Login sederhana.
2. Tabel catalogs perlu kolom owner_id (foreign key ke auth.users) — pastikan RLS
   policy: user hanya bisa melihat/mengedit katalog miliknya sendiri.
3. Dashboard menampilkan card per katalog (nama usaha, thumbnail/ikon, tombol
   Edit, Lihat, dan Hapus).
4. Tombol "Buat Katalog Baru" di dashboard mengarah ke form input katalog
   (Modul 1) yang sekarang otomatis terhubung ke owner_id user yang sedang login.
5. Halaman katalog publik (/catalog/:slug) TETAP bisa diakses tanpa login oleh
   pelanggan — hanya dashboard & edit yang butuh login.

Jelaskan struktur RLS policy yang kamu buat dan cara saya test bahwa user A tidak
bisa mengakses/edit katalog milik user B.
```

---

## MODUL 3 — Branding & Presentasi

```
Tambahkan fitur berikut ke halaman edit katalog dan halaman katalog publik:

1. Pilihan tema warna: sediakan minimal 5 preset tema warna (misal: Warm, Fresh
   Green, Ocean Blue, Elegant Dark, Pastel Pink). Simpan pilihan tema di kolom
   theme_color pada tabel catalogs, terapkan sebagai CSS variable di halaman
   publik katalog.
2. Preview mode HP: tambahkan toggle di halaman edit yang menampilkan preview
   katalog dalam frame menyerupai layar HP (max-width sekitar 375px dengan
   border rounded), supaya user tahu persis tampilan yang dilihat pelanggan.
3. Icon/emoji otomatis per jenis usaha: buat mapping business_type ke icon
   (misal F&B → 🍽️, Bunga → 💐, Mainan → 🧸, Pakaian → 👕, Jasa → 🛠️), tampilkan
   di header halaman katalog publik sesuai business_type yang dipilih user.

Jelaskan file mana yang berisi daftar tema warna dan mapping icon, supaya saya
bisa menambah/mengubahnya sendiri nanti.
```

---

## MODUL 4 — Manajemen Item Lanjutan

```
Tambahkan fitur berikut pada manajemen item di halaman edit katalog:

1. Status ketersediaan: tambahkan toggle switch "Tersedia" / "Habis" pada tiap
   item (kolom status di tabel items). Saat status "Habis", tampilkan badge/label
   visual "Habis" di halaman katalog publik dan buat item terlihat sedikit
   pudar/disabled (tidak perlu menghapus dari tampilan).
2. Highlight/badge produk: tambahkan dropdown pilihan badge per item (None,
   Best Seller, Baru, Promo). Tampilkan sebagai label kecil berwarna di pojok
   card item pada halaman publik, dengan warna berbeda per jenis badge.
3. Pastikan perubahan status/badge tersimpan otomatis ke database (tidak perlu
   klik "Generate" ulang) — gunakan update langsung ke Supabase saat toggle
   diubah.

Jelaskan bagaimana perubahan ini realtime tercermin di halaman publik (apakah
perlu refresh manual atau otomatis update).
```

---

## MODUL 5 — Duplikasi Katalog

```
Tambahkan tombol "Duplikat" pada tiap card katalog di Dashboard. Saat diklik:
1. Buat entri baru di tabel catalogs dengan semua data sama seperti katalog asli
   (business_name ditambahkan " (Copy)", slug baru yang unique), owner_id tetap
   user yang sama.
2. Duplikat juga semua item terkait ke catalog_id yang baru.
3. Setelah proses selesai, arahkan user ke halaman edit katalog hasil duplikat
   supaya bisa langsung disesuaikan (ganti nama usaha, hapus/edit item yang
   tidak relevan).

Jelaskan bagaimana kamu menangani slug unik supaya tidak bentrok antar katalog.
```

---

## MODUL 6 — Tombol Pesan via WhatsApp

```
Tambahkan fitur berikut:
1. Di halaman edit katalog (pengaturan usaha), tambahkan field input nomor
   WhatsApp usaha, simpan di kolom whatsapp_number pada tabel catalogs.
2. Di halaman katalog publik, tambahkan tombol "Pesan via WhatsApp" pada tiap
   item. Saat diklik, buka link wa.me dengan format:
   https://wa.me/[nomor]?text=[pesan otomatis berisi nama produk, misal:
   "Halo, saya mau pesan [nama item] dari katalog [nama usaha]"]
3. Pastikan nomor WhatsApp divalidasi format internasional (contoh: 62812xxxx,
   bukan 0812xxxx) dan tampilkan pesan error jika format salah saat disimpan.
4. Jika nomor WhatsApp belum diisi oleh usaha, sembunyikan tombol ini di halaman
   publik (jangan tampilkan tombol rusak/kosong).

Jelaskan validasi format nomor yang kamu terapkan.
```

---

## MODUL 7 — Multi-Bahasa & Export PDF

```
Tambahkan dua fitur berikut:

1. MULTI-BAHASA: tambahkan toggle Indonesia/English di halaman katalog publik.
   Untuk label UI statis (misal "Pesan via WhatsApp", "Habis", "Kategori"),
   gunakan object terjemahan sederhana (i18n manual, tidak perlu library berat).
   Untuk konten yang diinput user (nama item, deskripsi), TIDAK perlu
   diterjemahkan otomatis — cukup label UI-nya saja yang berubah bahasa.

2. EXPORT PDF: tambahkan tombol "Export ke PDF" di halaman edit katalog, yang
   men-generate file PDF dari tampilan katalog (gunakan library html2pdf.js
   atau jsPDF) berisi nama usaha, logo/icon, dan daftar semua item dengan
   harga, dikelompokkan per kategori. Fokus pada layout yang rapi untuk dicetak.

Jelaskan library yang kamu pilih untuk PDF generation dan alasannya, serta
bagaimana cara saya menambah bahasa baru selain ID/EN nanti.
```

---

## MODUL 8 — Analytics Kunjungan

```
Tambahkan sistem analytics sederhana:
1. Buat tabel catalog_views (id, catalog_id, viewed_at) di Supabase.
2. Setiap kali halaman katalog publik (/catalog/:slug) diakses, insert satu baris
   baru ke tabel ini (gunakan useEffect saat halaman di-mount, hindari double
   insert saat re-render).
3. Di Dashboard, tampilkan statistik sederhana per katalog: total kunjungan
   (count dari catalog_views), dan jika memungkinkan, grafik kunjungan 7 hari
   terakhir (gunakan library chart ringan seperti recharts).
4. Pastikan insert ke catalog_views bisa dilakukan oleh anon/public (tanpa
   login), tapi SELECT/read data analytics hanya bisa oleh owner katalog
   (sesuaikan RLS policy).

Jelaskan RLS policy yang kamu buat untuk tabel catalog_views.
```

---

## Tips Pemakaian
- Setelah tiap modul, jalankan dan tes fiturnya sebelum lanjut ke prompt modul berikutnya (loop vibe coding: jelaskan → AI buat kode → jalankan & tes → perbaiki jika perlu).
- Modul 3–8 secara teknis bisa dikerjakan agak paralel/bebas urutan kalau kamu mau, **asalkan Modul 1 & 2 sudah solid** — tapi urutan di atas disusun dari yang paling sering saling bergantung (misal Modul 5 butuh struktur data dari Modul 1 & 2 sudah stabil).
- Simpan daftar environment variable (Supabase URL/key, dsb.) di satu tempat aman — jangan commit ke GitHub.
- Update Daily Report tiap modul selesai, sebutkan modul mana yang sudah jalan dan mana yang masih proses — ini bagus untuk menunjukkan progress bertahap ke PIC.
