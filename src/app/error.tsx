"use client";

import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
      <div className="max-w-md w-full rounded-2xl border border-red-200 bg-white p-8 shadow-lg text-center">
        <div className="h-14 w-14 rounded-full bg-red-50 grid place-items-center mx-auto">
          <AlertTriangle className="h-7 w-7 text-red-500" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          Terjadi Kesalahan
        </h1>
        <p className="mt-2 text-slate-500 text-sm leading-relaxed">
          {error.message || "Gagal memuat halaman. Pastikan konfigurasi DATABASE_URL dan AUTH_SECRET sudah benar."}
        </p>
        <button
          onClick={reset}
          className="mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
        >
          Coba Lagi
        </button>
      </div>
    </div>
  );
}
