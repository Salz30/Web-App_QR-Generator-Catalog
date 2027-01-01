"use client";

import { useEffect, useState } from "react";
import {
  X,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  QrCode,
  PlusCircle,
  UtensilsCrossed,
  Share2,
  BarChart3,
  Store,
  MessageCircle,
  ImagePlus,
  Smartphone,
  Sparkles,
  Lightbulb,
} from "lucide-react";

export type GuideMode = "dashboard" | "builder";

type GuideStep = {
  title: string;
  description: string;
  tip: string;
  icon: typeof QrCode;
  tone: string;
};

const DASHBOARD_STEPS: GuideStep[] = [
  {
    title: "Selamat Datang di QR Catalog Maker!",
    description:
      "Aplikasi ini membantu Anda membuat daftar menu atau katalog produk digital yang bisa dibuka pelanggan cukup dengan scan QR code dari HP.",
    tip: "Tenang, Anda tidak perlu mengerti hal teknis. Cukup ikuti 4 langkah singkat ini.",
    icon: Sparkles,
    tone: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "1. Buat Katalog Pertama Anda",
    description:
      "Tekan tombol hitam 'Buat Katalog Baru' di kanan atas dashboard untuk mulai membuat halaman toko atau menu usaha Anda.",
    tip: "Satu akun bisa membuat lebih dari satu katalog, misalnya untuk cabang toko yang berbeda.",
    icon: PlusCircle,
    tone: "bg-sky-100 text-sky-700",
  },
  {
    title: "2. Isi Produk, Harga & Foto",
    description:
      "Masukkan nama usaha, nomor WhatsApp, lalu daftar barang/menu beserta harganya. Anda juga bisa menambah foto dan menandai produk 'Habis' kapan saja.",
    tip: "Kalau harga berubah, cukup edit di sini — tidak perlu cetak ulang QR code.",
    icon: UtensilsCrossed,
    tone: "bg-amber-100 text-amber-700",
  },
  {
    title: "3. Bagikan QR Code & Link",
    description:
      "Setelah disimpan, tekan 'Download QR' untuk menyimpan gambar QR berlogo lalu tempel di meja, etalase, atau kirim link katalog lewat WhatsApp.",
    tip: "Pelanggan bisa langsung memilih banyak barang dan mengirim pesan pesanan ke WhatsApp Anda.",
    icon: Share2,
    tone: "bg-violet-100 text-violet-700",
  },
  {
    title: "4. Pantau Kunjungan di Dashboard",
    description:
      "Kembali ke halaman ini kapan saja untuk melihat jumlah orang yang membuka katalog (Views), klik pesan WhatsApp (Klik WA), serta grafik 7 hari terakhir.",
    tip: "Kalau bingung lagi nanti, tekan tombol '? Panduan' di pojok kanan atas kapan saja.",
    icon: BarChart3,
    tone: "bg-rose-100 text-rose-700",
  },
];

const BUILDER_STEPS: GuideStep[] = [
  {
    title: "1. Lengkapi Info Usaha & Tema",
    description:
      "Isi Nama Usaha (maks. 45 karakter), pilih Jenis Usaha, lalu unggah Logo (opsional) dan pilih Tema Warna sesuai selera usaha Anda.",
    tip: "Logo yang diunggah akan otomatis tampil di tengah gambar QR code Anda.",
    icon: Store,
    tone: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "2. Nomor WhatsApp & Link Khusus",
    description:
      "Masukkan nomor WhatsApp pakai format biasa (0812...), sistem akan otomatis mengubahnya. Kolom 'Link Khusus' boleh dikosongkan — jika diisi, itu akan jadi alamat katalog Anda di aplikasi ini.",
    tip: "Sistem otomatis mengecek agar link aman dan belum dipakai usaha lain.",
    icon: MessageCircle,
    tone: "bg-sky-100 text-sky-700",
  },
  {
    title: "3. Tambah Produk & Atur Urutan",
    description:
      "Isi nama produk dan harga jual (angka saja, sistem otomatis menampilkan format Rp 18.000). Gunakan tombol panah untuk menggeser urutan atau 'Duplikat' untuk menambah item mirip dengan cepat.",
    tip: "Isi 'Harga Coret' hanya jika barang sedang diskon/promo.",
    icon: ImagePlus,
    tone: "bg-amber-100 text-amber-700",
  },
  {
    title: "4. Cek Tampilan HP lalu Simpan",
    description:
      "Lihat kotak 'Preview Live' di samping untuk memastikan tampilan katalog rapi. Jika sudah pas, tekan tombol hitam 'Generate Katalog' / 'Simpan Perubahan' di bar bawah.",
    tip: "Anda juga bisa menekan tombol 'Cetak PDF' di kanan atas untuk mencetak versi kertas A4.",
    icon: Smartphone,
    tone: "bg-violet-100 text-violet-700",
  },
];

type Props = {
  open: boolean;
  mode: GuideMode;
  onClose: () => void;
  onPrimaryAction?: () => void;
  primaryActionLabel?: string;
};

export function GuideModal({
  open,
  mode,
  onClose,
  onPrimaryAction,
  primaryActionLabel,
}: Props) {
  const steps = mode === "dashboard" ? DASHBOARD_STEPS : BUILDER_STEPS;
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (open) setStepIndex(0);
  }, [open, mode]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && stepIndex < steps.length - 1) {
        setStepIndex((prev) => prev + 1);
      }
      if (e.key === "ArrowLeft" && stepIndex > 0) {
        setStepIndex((prev) => prev - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, stepIndex, steps.length, onClose]);

  if (!open) return null;

  const step = steps[stepIndex];
  const Icon = step.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;
  const progressPct = ((stepIndex + 1) / steps.length) * 100;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden animate-slideUp">
        {/* Progress bar */}
        <div className="h-1.5 bg-slate-100 w-full">
          <div
            className="h-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Header */}
        <div className="px-6 pt-5 pb-3 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
            {mode === "dashboard" ? "Panduan Dashboard" : "Panduan Isi Katalog"}
            <span className="text-slate-400">•</span>
            <span>
              {stepIndex + 1} / {steps.length}
            </span>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step body */}
        <div className="px-6 py-4">
          <div
            className={`h-14 w-14 rounded-2xl grid place-items-center mb-4 ${step.tone}`}
          >
            <Icon className="h-7 w-7" />
          </div>

          <h2
            id="guide-modal-title"
            className="text-xl font-bold text-slate-900 leading-snug"
          >
            {step.title}
          </h2>
          <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
            {step.description}
          </p>

          {/* Practical Tip box */}
          <div className="mt-4 rounded-2xl bg-amber-50 border border-amber-200/70 p-3.5 flex items-start gap-2.5">
            <Lightbulb className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              <strong>Tips:</strong> {step.tip}
            </p>
          </div>

          {/* Step dots */}
          <div className="mt-5 flex items-center justify-center gap-2">
            {steps.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-label={`Lihat langkah ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === stepIndex
                    ? "w-7 bg-emerald-600"
                    : "w-2 bg-slate-200 hover:bg-slate-300"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          {isFirst ? (
            <button
              type="button"
              onClick={onClose}
              className="text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
            >
              Lewati panduan
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => prev - 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Sebelumnya
            </button>
          )}

          {isLast ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onPrimaryAction) onPrimaryAction();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-emerald-700 transition-colors"
            >
              <CheckCircle2 className="h-4 w-4" />
              {primaryActionLabel || "Selesai & Mengerti"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => prev + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-slate-800 transition-colors"
            >
              Lanjut
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
