# Prompt untuk AI Antigravity — Fitur Keranjang (Cart) & QR Code dengan Logo

---

## MODUL A — Fitur Keranjang Sebelum Kirim ke WhatsApp

```
Saat ini di halaman katalog publik (QR Catalog Maker), tombol "Pesan via WhatsApp"
langsung mengirim SATU item per klik. Saya ingin ubah jadi sistem keranjang (cart)
sederhana, supaya pelanggan bisa pilih beberapa item dulu baru kirim SEMUA sekaligus
dalam satu pesan WhatsApp.

Spesifikasi:

1. UBAH TOMBOL ITEM
   Ganti tombol "Pesan via WhatsApp" di tiap card item menjadi tombol "+ Tambah"
   (atau ikon keranjang). Saat diklik, item masuk ke cart. Jika item sudah ada di
   cart, tombol berubah jadi stepper quantity (- 1 +) untuk atur jumlah.

2. STATE KERANJANG
   Simpan cart di React state (bukan localStorage dulu, cukup session saat
   halaman dibuka) berisi: item_id, name, price, quantity. Tidak perlu simpan ke
   database — ini murni sisi client untuk keperluan compose pesan WhatsApp.

3. FLOATING CART BUTTON
   Tambahkan tombol keranjang mengambang (floating action button) di pojok
   kanan bawah layar, muncul HANYA jika cart tidak kosong. Tampilkan badge
   jumlah total item di tombol tersebut.

4. CART DRAWER/MODAL
   Saat floating cart diklik, buka drawer/modal berisi:
   - List item yang dipilih (nama, harga satuan, quantity dengan stepper +/-,
     subtotal per item)
   - Total keseluruhan harga
   - Tombol "Kirim Pesanan via WhatsApp"
   - Tombol "Kosongkan Keranjang"

5. GENERATE PESAN WHATSAPP
   Saat "Kirim Pesanan via WhatsApp" diklik, buka wa.me dengan pesan otomatis
   berformat rapi, contoh:

   "Halo, saya mau pesan dari [Nama Usaha]:
   1. Nasgor goreng x2 - Rp 30.000
   2. Milkshake x1 - Rp 15.000
   Total: Rp 45.000"

   Gunakan nomor WhatsApp usaha yang sudah tersimpan di data catalog (kolom
   whatsapp_number yang sudah ada dari fitur sebelumnya).

6. ITEM DENGAN STATUS "HABIS"
   Pastikan item dengan status "Habis" tidak bisa ditambahkan ke cart — tombol
   "+ Tambah" untuk item tersebut disabled/disembunyikan.

7. RESPONSIVE
   Pastikan cart drawer berfungsi baik di mobile (drawer dari bawah/bottom sheet)
   maupun desktop (bisa modal di tengah atau sidebar kanan).

Jelaskan ke saya komponen baru apa saja yang dibuat, dan apakah pendekatan cart
state ini bisa dengan mudah saya kembangkan nanti kalau suatu saat ingin
disimpan ke database (misal untuk riwayat pesanan).
```

---

## MODUL B — QR Code dengan Logo di Tengah

```
Saat ini QR code yang digenerate di web app QR Catalog Maker masih polos (hitam
putih standar dari qrcode.js). Saya ingin upgrade supaya QR code menampilkan logo
usaha di tengah-tengahnya, biar terlihat lebih branded dan profesional.

Spesifikasi:

1. GANTI LIBRARY QR
   Ganti dari qrcode.js ke library yang mendukung logo di tengah, rekomendasi:
   `qr-code-styling` (npm package, mendukung custom logo, warna, dan bentuk dot).
   Jelaskan ke saya kalau ada alternatif lain yang lebih ringan/lebih baik.

2. UPLOAD LOGO USAHA
   Di halaman edit katalog (pengaturan usaha), tambahkan field upload logo
   (selain foto item yang sudah ada). Simpan ke Supabase Storage, simpan URL-nya
   di kolom logo_url pada tabel catalogs.

3. GENERATE QR DENGAN LOGO
   Saat generate/download QR code, gunakan logo_url tersebut sebagai gambar di
   tengah QR. Pastikan:
   - Ukuran logo di tengah tidak terlalu besar (idealnya 20-25% dari total
     ukuran QR) supaya QR tetap bisa di-scan dengan baik.
   - Gunakan error correction level tinggi (level 'H') pada QR generation supaya
     QR tetap valid meski sebagian tertutup logo.
   - Jika usaha belum upload logo, fallback ke QR polos seperti sebelumnya
     (jangan error/kosong).

4. WARNA QR MENGIKUTI TEMA (opsional, kalau memungkinkan)
   Jika usaha sudah pilih tema warna (dari fitur branding sebelumnya), coba
   sesuaikan warna dot QR code dengan warna tema tersebut (tetap dengan kontras
   yang cukup terhadap background supaya tetap terbaca scanner).

5. DOWNLOAD
   Pastikan tombol "Download QR Code" tetap menghasilkan file PNG resolusi
   tinggi (minimal 512x512px) yang siap dicetak, sudah termasuk logo & warna
   custom di dalamnya.

Setelah selesai, jelaskan ke saya cara testing bahwa QR dengan logo ini masih
bisa di-scan dengan baik oleh kamera HP biasa (bukan cuma terlihat bagus tapi
gagal di-scan).
```

---

## MODUL C — Mempercantik Tampilan Katalog

```
Saya ingin memperbaiki tampilan visual halaman katalog publik di web app QR
Catalog Maker supaya terlihat lebih menarik dan profesional. Berikut perubahan
yang saya inginkan:

1. STICKY CATEGORY NAVIGATION
   Tambahkan navigasi kategori berbentuk pill/tab (misal "Makanan Berat",
   "Minuman", dst., diambil otomatis dari kategori unik pada item) yang nempel
   di bagian atas layar (sticky) saat user scroll ke bawah. Saat tab kategori
   diklik, halaman auto-scroll ke section kategori tersebut. Highlight tab yang
   sedang aktif sesuai posisi scroll.

2. KONSISTENSI FOTO PRODUK
   Pastikan semua foto item ditampilkan dengan aspect ratio seragam (1:1 square,
   dengan object-fit: cover) supaya grid terlihat rapi meskipun ukuran foto asli
   berbeda-beda. Untuk item tanpa foto, tampilkan placeholder yang konsisten
   (misal ikon sesuai kategori, bukan kotak kosong/broken image).

3. PERBAIKAN BADGE
   - Ubah format teks badge dari UPPER_SNAKE_CASE (misal "BEST_SELLER") menjadi
     Title Case natural ("Best Seller").
   - Sesuaikan palet warna badge (Best Seller, Baru, Promo) agar tetap kontras
     tapi lebih harmonis dengan warna tema yang dipilih usaha (dari fitur tema
     warna sebelumnya) — bukan warna hardcode yang sama untuk semua tema.

4. SPACING & HIERARKI VISUAL
   Tambahkan jarak (margin) yang lebih jelas antar section kategori, dan
   pastikan judul kategori punya visual hierarchy yang kuat (ukuran font lebih
   besar, sedikit letter-spacing, atau garis bawah tipis) supaya pemisah antar
   kategori terlihat jelas saat di-scroll.

5. LOADING SKELETON
   Saat halaman katalog pertama kali dimuat (fetch data dari Supabase), tampilkan
   skeleton loading (kotak abu-abu berbentuk card, dengan efek shimmer/pulse)
   alih-alih halaman blank/putih kosong.

6. HOVER & TAP EFFECT
   Tambahkan efek shadow halus dan sedikit scale-up (transform: scale(1.02))
   saat card item di-hover (desktop) atau di-tap (mobile), dengan transisi CSS
   yang smooth (transition: 200ms ease), supaya interaksi terasa lebih hidup.

7. EMPTY STATE
   Jika sebuah kategori tidak punya item (misal semua sedang di-set draft),
   sembunyikan section kategori tersebut sepenuhnya alih-alih menampilkan
   section kosong.

8. TIPOGRAFI HARGA
   Tampilkan harga dengan format Rupiah yang konsisten (misal "Rp 25.000",
   bukan "Rp25000" atau "25000"), gunakan warna aksen dari tema agar harga
   sedikit lebih menonjol dibanding teks deskripsi.

Pastikan semua perubahan ini tetap responsif dengan baik di mobile (karena
mayoritas pelanggan akan scan QR dan buka dari HP), dan tidak mengubah struktur
data yang sudah ada — ini murni perbaikan tampilan/UI.

Setelah selesai, jelaskan file/komponen CSS atau styling mana yang paling banyak
berubah, supaya saya bisa sesuaikan lagi manual kalau perlu.
```

---

## Tips Pemakaian
- Kerjakan **Modul A dulu**, karena tidak bergantung pada modul lain dan langsung terasa dampaknya di sisi pelanggan.
- Untuk **Modul B**, setelah AI generate kodenya, **wajib test scan manual** pakai HP asli (bukan cuma preview di browser) — QR dengan logo kadang terlihat oke di layar tapi gagal discan kalau logo terlalu besar atau error correction levelnya kurang tinggi.
- Kalau mau lebih aman, sediakan juga tombol "Download QR Polos (tanpa logo)" sebagai cadangan, untuk kondisi cetak berkualitas rendah yang berisiko QR susah dibaca.
- **Modul C** paling aman dikerjakan kapan saja (tidak bergantung Modul A/B), tapi disarankan setelah Modul A selesai supaya styling floating cart button ikut konsisten dengan pembaruan visual lainnya.
- Setelah Modul C, screenshot ulang tampilan katalog dan bandingkan sebelum-sesudah — bagus untuk dilampirkan di Daily Report sebagai bukti progress visual.
