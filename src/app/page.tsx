import Link from "next/link";
import { redirect } from "next/navigation";
import {
  QrCode,
  UtensilsCrossed,
  Flower2,
  Shirt,
  Sparkles,
  ArrowRight,
  Smartphone,
  Palette,
  Download,
  Check,
  MessageCircle,
  BarChart3,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { LegacyHashRedirect } from "@/components/LegacyHashRedirect";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let user = null;
  try {
    user = await getSessionUser();
  } catch {
    user = null;
  }

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-white">
      <LegacyHashRedirect />

      {/* Nav */}
      <nav className="sticky top-0 z-30 backdrop-blur-md bg-white/80 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-slate-900 text-white grid place-items-center">
              <QrCode className="h-5 w-5" />
            </div>
            <span className="font-bold text-slate-900 tracking-tight">
              QR Catalog Maker
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[420px] w-[820px] rounded-full bg-gradient-to-br from-emerald-100 via-teal-50 to-sky-100 blur-3xl opacity-70" />
        </div>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-16 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-slate-600 mb-6">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            Katalog digital + QR code untuk UMKM Indonesia
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-slate-900 leading-[1.1]">
            Buat Katalog Digital
            <br className="hidden sm:block" /> Usahamu dalam{" "}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              5 menit
            </span>
          </h1>
          <p className="mt-5 max-w-xl mx-auto text-lg text-slate-600 leading-relaxed">
            Kelola produk atau menu usahamu, lengkap dengan QR code berlogo,
            keranjang pesanan via WhatsApp, dan analytics kunjungan — tanpa
            cetak ulang tiap ganti harga.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              className="group inline-flex items-center gap-2 rounded-xl bg-slate-900 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-slate-900/10 hover:bg-slate-800 transition-all hover:shadow-xl hover:-translate-y-0.5"
            >
              Mulai Gratis Sekarang
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#cara"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Lihat Cara Kerja
            </a>
          </div>

          {/* Hero preview */}
          <div className="mt-14 max-w-3xl mx-auto">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/5 overflow-hidden">
              <div className="flex items-center gap-1.5 px-4 h-9 border-b border-slate-100 bg-slate-50">
                <div className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 text-[11px] text-slate-400 font-mono">
                  /katalog/warung-bu-rina
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-0">
                <div className="p-6 text-left border-b sm:border-b-0 sm:border-r border-slate-100">
                  <div className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">
                    Warung Bu Rina
                  </div>
                  <div className="mt-3 space-y-3">
                    <HeroItem name="Nasi Goreng Spesial" price="18.000" />
                    <HeroItem name="Mie Ayam Bakso" price="15.000" />
                    <HeroItem name="Es Jeruk Segar" price="5.000" />
                  </div>
                </div>
                <div className="p-6 flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-emerald-50/50">
                  <div className="h-32 w-32 rounded-xl bg-white border border-slate-200 grid place-items-center shadow-inner">
                    <QrCode className="h-20 w-20 text-slate-800" />
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    Scan untuk lihat katalog & pesan
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Cara Kerja */}
      <section id="cara" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Tiga langkah, langsung siap pakai
            </h2>
            <p className="mt-3 text-slate-600">
              Daftar akun gratis sekali untuk mengelola satu atau banyak cabang
              katalog dari dashboard.
            </p>
          </div>
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            <Step
              n="1"
              icon={UtensilsCrossed}
              title="Buat akun & isi katalog"
              desc="Masukkan nama usaha, logo, nomor WhatsApp, dan daftar produk/menu lengkap dengan harga."
            />
            <Step
              n="2"
              icon={Palette}
              title="Pilih tema & generate QR"
              desc="Sesuaikan 5 pilihan tema warna dengan branding usahamu dan langsung dapatkan QR code berlogo."
            />
            <Step
              n="3"
              icon={Download}
              title="Bagikan & pantau hasil"
              desc="Download QR PNG, terima pesanan via WhatsApp, dan pantau statistik kunjungan 7 hari terakhir."
            />
          </div>
        </div>
      </section>

      {/* Fleksibilitas */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Untuk semua jenis usaha
              </h2>
              <p className="mt-3 text-slate-600">
                Fleksibel untuk F&B maupun non-F&B. Kategori, badge produk, dan
                status stok bisa diubah kapan saja tanpa cetak ulang QR.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Warung, cafe, kedai — menu makanan & minuman",
                  "Toko bunga — buket, rangkaian, vas",
                  "Toko mainan, pakaian, aksesoris",
                  "Jasa — laundry, salon, servis",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3 text-slate-700">
                    <span className="mt-0.5 h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center flex-shrink-0">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <BizCard icon={UtensilsCrossed} title="F&B" desc="Menu makanan" tone="bg-amber-50 text-amber-700" />
              <BizCard icon={Flower2} title="Bunga" desc="Buket & rangkaian" tone="bg-rose-50 text-rose-700" />
              <BizCard icon={Shirt} title="Pakaian" desc="Koleksi busana" tone="bg-sky-50 text-sky-700" />
              <BizCard icon={Sparkles} title="Jasa" desc="Laundry, salon" tone="bg-violet-50 text-violet-700" />
            </div>
          </div>
        </div>
      </section>

      {/* Fitur */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight">
              Semua yang kamu butuh
            </h2>
            <p className="mt-3 text-slate-300">
              Fitur lengkap untuk membuat, mengelola, dan mengembangkan katalog
              digital usahamu.
            </p>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <Feature icon={QrCode} title="QR Code Berlogo" desc="Generate QR code PNG resolusi tinggi dengan logo usahamu di tengah." />
            <Feature icon={Palette} title="5 Tema Warna" desc="Warm, Fresh Green, Ocean Blue, Elegant Dark, dan Pastel Pink." />
            <Feature icon={Smartphone} title="Preview Live HP & Tablet" desc="Lihat tampilan katalog persis seperti yang dilihat pelanggan." />
            <Feature icon={MessageCircle} title="Keranjang WhatsApp" desc="Pelanggan pilih banyak item lalu kirim satu pesan pesanan terformat." />
            <Feature icon={BarChart3} title="Analytics Kunjungan" desc="Pantau jumlah views dan klik pesanan WhatsApp per katalog." />
            <Feature icon={Download} title="Multi-Katalog & Duplikat" desc="Kelola beberapa cabang dalam satu akun, duplikat katalog sekali klik." />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 px-8 py-14 text-center text-white shadow-2xl shadow-emerald-900/20">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Siap membuat katalog digitalmu?
            </h2>
            <p className="mt-3 text-emerald-50 max-w-lg mx-auto">
              Buat akun gratis dalam 30 detik. Katalogmu langsung punya link
              bersih, preview WhatsApp otomatis, dan QR code siap cetak.
            </p>
            <Link
              href="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-semibold text-emerald-700 shadow-lg hover:bg-emerald-50 transition-all hover:-translate-y-0.5"
            >
              Mulai Sekarang
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <div className="h-7 w-7 rounded-lg bg-slate-900 text-white grid place-items-center">
              <QrCode className="h-4 w-4" />
            </div>
            QR Catalog Maker
          </div>
          <p className="text-sm text-slate-400">
            Dibuat untuk pelaku UMKM Indonesia.
          </p>
        </div>
      </footer>
    </div>
  );
}

function HeroItem({ name, price }: { name: string; price: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-slate-700">{name}</span>
      <span className="text-sm font-semibold text-slate-900">Rp {price}</span>
    </div>
  );
}

function Step({
  n,
  icon: Icon,
  title,
  desc,
}: {
  n: string;
  icon: typeof UtensilsCrossed;
  title: string;
  desc: string;
}) {
  return (
    <div className="relative rounded-2xl border border-slate-200 bg-white p-6 hover:shadow-lg hover:-translate-y-1 transition-all">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-xl bg-slate-900 text-white grid place-items-center">
          <Icon className="h-5 w-5" />
        </div>
        <span className="text-4xl font-bold text-slate-100">{n}</span>
      </div>
      <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{desc}</p>
    </div>
  );
}

function BizCard({
  icon: Icon,
  title,
  desc,
  tone,
}: {
  icon: typeof UtensilsCrossed;
  title: string;
  desc: string;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 hover:shadow-md transition-shadow">
      <div className={`h-11 w-11 rounded-xl grid place-items-center ${tone}`}>
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3 font-semibold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500">{desc}</p>
    </div>
  );
}

function Feature({
  icon: Icon,
  title,
  desc,
}: {
  icon: typeof UtensilsCrossed;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition-colors">
      <div className="h-11 w-11 rounded-xl bg-white/10 grid place-items-center">
        <Icon className="h-5 w-5 text-emerald-400" />
      </div>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">{desc}</p>
    </div>
  );
}
