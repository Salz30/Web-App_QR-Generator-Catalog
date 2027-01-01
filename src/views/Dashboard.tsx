"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  QrCode,
  Plus,
  ExternalLink,
  Edit2,
  Trash2,
  Copy,
  LogOut,
  Eye,
  ShoppingBag,
  Loader2,
  User,
  TrendingUp,
  MessageCircle,
  Check,
  AlertTriangle,
  HelpCircle,
} from "lucide-react";
import type { CatalogWithStats } from "@/lib/types";
import { getBusinessType } from "@/lib/businessTypes";
import { GuideModal } from "@/components/GuideModal";

type Props = {
  userEmail: string;
  userName?: string | null;
};

export function Dashboard({ userEmail, userName }: Props) {
  const router = useRouter();
  const [catalogs, setCatalogs] = useState<CatalogWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CatalogWithStats | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  const guideStorageKey = `qr_catalog_guide_dashboard_${userEmail.toLowerCase()}`;

  const closeGuide = useCallback(() => {
    setGuideOpen(false);
    try {
      window.localStorage.setItem(guideStorageKey, "done");
    } catch {
      /* ignore */
    }
  }, [guideStorageKey]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const fetchCatalogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/catalogs", { cache: "no-store" });
      const data = await res.json();
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) throw new Error(data.error || "Gagal memuat katalog.");
      setCatalogs(data.catalogs || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat katalog.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchCatalogs();
  }, [fetchCatalogs]);

  // Auto-open interactive onboarding guide ONCE for new users
  useEffect(() => {
    if (loading || error) return;
    try {
      const done = window.localStorage.getItem(guideStorageKey);
      if (!done && catalogs.length === 0) {
        setGuideOpen(true);
      }
    } catch {
      /* ignore */
    }
  }, [loading, error, catalogs.length, guideStorageKey]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleDelete = async (catalog: CatalogWithStats) => {
    setActionLoading(catalog.id);
    try {
      const res = await fetch(`/api/catalogs/${catalog.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus katalog.");
      setCatalogs((prev) => prev.filter((c) => c.id !== catalog.id));
      setDeleteTarget(null);
      showToast("Katalog berhasil dihapus.");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus katalog.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDuplicate = async (catalog: CatalogWithStats) => {
    setActionLoading(catalog.id);
    try {
      const res = await fetch(`/api/catalogs/${catalog.id}/duplicate`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menduplikasi katalog.");
      router.push(`/buat?edit=${data.id}`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Gagal menduplikasi katalog.");
      setActionLoading(null);
    }
  };

  const copyCatalogLink = async (catalog: CatalogWithStats) => {
    const url = `${window.location.origin}/katalog/${catalog.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(catalog.id);
      showToast("Link katalog disalin!");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast("Gagal menyalin link.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-semibold shadow-xl animate-slideUp">
          {toast}
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100">
            <div className="h-11 w-11 rounded-full bg-rose-50 text-rose-600 grid place-items-center mb-4">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Hapus Katalog?</h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Katalog <strong className="text-slate-700">{deleteTarget.business_name}</strong> beserta seluruh item dan riwayat kunjungannya akan dihapus permanen.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteTarget)}
                disabled={actionLoading === deleteTarget.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {actionLoading === deleteTarget.id && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Onboarding Guide */}
      <GuideModal
        open={guideOpen}
        mode="dashboard"
        onClose={closeGuide}
        onPrimaryAction={() => router.push("/buat")}
        primaryActionLabel="Mulai Buat Katalog"
      />

      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 shadow-sm backdrop-blur-md bg-white/95">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-slate-900 text-white grid place-items-center">
              <QrCode className="h-5 w-5" />
            </div>
            <span className="font-bold text-slate-900 text-base tracking-tight">
              QR Catalog Maker
            </span>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-800 transition-colors"
            >
              <HelpCircle className="h-4 w-4" />
              <span>Panduan</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/60">
              <User className="h-3.5 w-3.5 text-slate-500" />
              <span className="text-xs font-medium text-slate-600">
                {userName || userEmail}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-rose-600 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Dashboard Anda
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Kelola katalog dan pantau statistik performa usaha Anda.
            </p>
          </div>
          <Link
            href="/buat"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 hover:bg-slate-800 hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            <Plus className="h-4 w-4" />
            Buat Katalog Baru
          </Link>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
            <p className="text-slate-400 text-sm">Memuat katalog...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700 max-w-lg mx-auto">
            <p className="font-semibold mb-2">Gagal Memuat Data</p>
            <p className="text-sm">{error}</p>
            <button
              onClick={fetchCatalogs}
              className="mt-4 px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700 transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        ) : catalogs.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/70 p-6 sm:p-10 shadow-sm max-w-2xl mx-auto text-center">
            <div className="h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-700 grid place-items-center mx-auto mb-4">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Selamat Datang! Yuk Buat Katalog Pertama Anda
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
              Hanya butuh 3 langkah mudah sampai QR code siap ditempel di meja
              atau etalase usaha Anda.
            </p>

            <div className="mt-6 grid sm:grid-cols-3 gap-3 text-left">
              {[
                { n: "1", title: "Isi Info Toko", desc: "Nama usaha, logo, dan nomor WA." },
                { n: "2", title: "Tambah Produk", desc: "Menu/barang, harga, dan foto." },
                { n: "3", title: "Unduh QR Code", desc: "Siap dicetak & dibagikan." },
              ].map((s) => (
                <div
                  key={s.n}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <span className="inline-flex h-6 w-6 rounded-full bg-slate-900 text-white text-xs font-bold items-center justify-center">
                    {s.n}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-slate-800">{s.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/buat"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors shadow-md"
              >
                <Plus className="h-4 w-4" />
                Buat Katalog Pertama Anda
              </Link>
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                <HelpCircle className="h-4 w-4" />
                Lihat Panduan Interaktif
              </button>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {catalogs.map((cat) => {
              const bizInfo = getBusinessType(cat.business_type);
              const BizIcon = bizInfo.icon;
              const maxCount = Math.max(
                ...cat.views_last_7_days.map((p) => p.count),
                1
              );
              const hasViews = cat.views_last_7_days.some((p) => p.count > 0);

              return (
                <div
                  key={cat.id}
                  className="bg-white rounded-3xl border border-slate-200/70 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                >
                  {/* Card Header */}
                  <div className="p-6 border-b border-slate-100 flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-slate-100 text-slate-800 grid place-items-center shrink-0 overflow-hidden">
                      {cat.logo_url ? (
                        <img
                          src={cat.logo_url}
                          alt={cat.business_name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <BizIcon className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-base font-bold text-slate-900 truncate">
                          {cat.business_name}
                        </h2>
                        <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                          {bizInfo.label}
                        </span>
                      </div>
                      <button
                        onClick={() => copyCatalogLink(cat)}
                        className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 font-mono transition-colors"
                      >
                        <span>/katalog/{cat.slug}</span>
                        {copiedId === cat.id ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="px-6 py-4 bg-slate-50/60 grid grid-cols-3 gap-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 grid place-items-center shrink-0">
                        <ShoppingBag className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                          Item
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {cat.item_count}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-sky-50 text-sky-600 grid place-items-center shrink-0">
                        <Eye className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                          Views
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {cat.view_count}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 grid place-items-center shrink-0">
                        <MessageCircle className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                          Klik WA
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {cat.order_click_count}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 7-day chart */}
                  <div className="p-6 border-b border-slate-100">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-4">
                      <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
                      <span>Tren Kunjungan (7 Hari Terakhir)</span>
                    </div>

                    {hasViews ? (
                      <div className="flex items-end justify-between h-20 px-1 gap-2 pt-2">
                        {cat.views_last_7_days.map((point) => {
                          const heightPct = (point.count / maxCount) * 100;
                          return (
                            <div
                              key={point.date}
                              className="flex-1 flex flex-col items-center group relative h-full justify-end"
                            >
                              <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-10">
                                {point.count} views
                              </div>
                              <div
                                style={{ height: `${point.count > 0 ? Math.max(heightPct, 10) : 4}%` }}
                                className={`w-full rounded-t-sm transition-all duration-300 ${
                                  point.count > 0
                                    ? "bg-slate-900 group-hover:bg-emerald-600"
                                    : "bg-slate-200"
                                }`}
                              />
                              <span className="text-[9px] text-slate-400 mt-1.5 font-medium whitespace-nowrap">
                                {point.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="h-20 flex items-center justify-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                        <p className="text-[11px] text-slate-400">
                          Belum ada aktivitas kunjungan 7 hari terakhir.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="p-5 mt-auto flex flex-wrap gap-2">
                    <Link
                      href={`/katalog/${cat.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Lihat Halaman
                    </Link>
                    <Link
                      href={`/buat?edit=${cat.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-bold text-white transition-colors"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDuplicate(cat)}
                      disabled={actionLoading === cat.id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors disabled:opacity-50"
                    >
                      {actionLoading === cat.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Duplikat
                    </button>
                    <button
                      onClick={() => setDeleteTarget(cat)}
                      disabled={actionLoading === cat.id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 hover:border-rose-300 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-700 transition-colors ml-auto disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
