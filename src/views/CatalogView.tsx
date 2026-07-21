import { useMemo, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  ArrowLeft,
  QrCode,
  Download,
  Copy,
  Check,
  Share2,
  Store,
} from "lucide-react";
import type { Catalog, CatalogItem } from "../lib/supabase";
import { getTheme } from "../lib/themes";
import { getBusinessType } from "../lib/businessTypes";

type Props = {
  catalog: Catalog;
  isOwner: boolean;  // true = baru saja publish (tampilkan QR Manager), false = akses via scan/link (tampilkan katalog bersih)
  onHome: () => void;
  onBuild: () => void;
};

export function CatalogView({ catalog, isOwner, onHome, onBuild }: Props) {
  const theme = getTheme(catalog.theme);
  const bizType = getBusinessType(catalog.business_type);
  const BizIcon = bizType.icon;
  const qrRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(isOwner);

  // URL murni untuk QR Code (tanpa query ?created=true agar saat pelanggan scan langsung ke tampilan pelanggan)
  const url = useMemo(() => {
    const base = `${window.location.origin}${window.location.pathname}`;
    // Pastikan hash bersih tanpa query param
    const cleanHash = window.location.hash.split("?")[0];
    return `${base}${cleanHash}`;
  }, [catalog.id]);

  const grouped = useMemo(() => {
    const map = new Map<string, CatalogItem[]>();
    (catalog.items ?? []).forEach((it) => {
      const cat = it.category?.trim() || "Lainnya";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(it);
    });
    return Array.from(map.entries());
  }, [catalog.items]);

  const downloadQR = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `qr-${catalog.business_name.replace(/\s+/g, "-").toLowerCase()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard may be blocked; ignore */
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Katalog ${catalog.business_name}`,
          text: `Lihat katalog ${catalog.business_name} di sini:`,
          url,
        });
      } catch {
        /* user cancelled */
      }
    } else {
      copyLink();
    }
  };

  // ─────────────────────────────────────────────────
  // TAMPILAN PELANGGAN (dengan opsi toggle QR untuk Pemilik)
  // ─────────────────────────────────────────────────
  if (!showQR) {
    return (
      <div className={`min-h-screen bg-gradient-to-b ${theme.gradient}`}>
        {/* Top bar untuk navigasi / buka QR */}
        <header className="sticky top-0 z-30 backdrop-blur-md bg-white/70 border-b border-white/60">
          <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
            <button
              onClick={onHome}
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Beranda
            </button>
            <button
              onClick={() => setShowQR(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <QrCode className="h-3.5 w-3.5" />
              Tampilkan QR Code
            </button>
          </div>
        </header>

        {/* Catalog display */}
        <div className="max-w-2xl mx-auto px-4 py-6">
          {/* Header toko */}
          <div className={`rounded-3xl ${theme.accentBg} text-white px-6 py-10 text-center shadow-xl mb-6`}>
            <div className="mx-auto h-16 w-16 rounded-2xl bg-white/20 backdrop-blur grid place-items-center shadow-lg">
              <BizIcon className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight">
              {catalog.business_name}
            </h1>
            <p className="mt-1 text-sm text-white/80">{bizType.label}</p>
          </div>

          {/* Items */}
          <div className="rounded-3xl bg-white shadow-lg border border-white overflow-hidden">
            <div className="px-5 sm:px-8 py-7">
              {grouped.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-10">
                  Belum ada item di katalog ini.
                </p>
              ) : (
                <div className="space-y-8">
                  {grouped.map(([cat, list]) => (
                    <div key={cat}>
                      <h2
                        className={`text-sm font-bold uppercase tracking-wide ${theme.accentText} pb-2 border-b ${theme.accentBorder}`}
                      >
                        {cat}
                      </h2>
                      <div className="mt-4 grid sm:grid-cols-2 gap-4">
                        {list.map((it, idx) => (
                          <CatalogItemCard key={idx} item={it} theme={theme} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer — ajak buat katalog */}
          <div className="mt-8 rounded-2xl bg-white/70 border border-white backdrop-blur px-5 py-5 text-center shadow-sm">
            <p className="text-sm text-slate-600 font-medium">
              Ingin punya katalog digital seperti ini?
            </p>
            <button
              onClick={onBuild}
              className={`mt-3 inline-flex items-center gap-2 rounded-xl ${theme.button} px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5`}
            >
              <QrCode className="h-4 w-4" />
              Buat Katalogmu — Gratis!
            </button>
            <p className="mt-3 text-xs text-slate-400">
              Dibuat dengan QR Catalog Maker
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────
  // TAMPILAN PEMILIK — setelah selesai generate katalog
  // ─────────────────────────────────────────────────
  return (
    <div className={`min-h-screen bg-gradient-to-b ${theme.gradient}`}>
      {/* Top bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/70 border-b border-white/60">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onHome}
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Beranda
            </button>
            <button
              onClick={() => setShowQR(false)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors border-l border-slate-200 pl-3"
            >
              Sembunyikan QR
            </button>
          </div>
          <button
            onClick={onBuild}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
          >
            <QrCode className="h-3.5 w-3.5" />
            Buat Katalog Baru
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8">
        {/* QR Manager card */}
        <section className="rounded-3xl bg-white shadow-xl shadow-slate-900/5 border border-white p-6 sm:p-8 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <div className={`h-8 w-8 rounded-lg ${theme.accentBg} text-white grid place-items-center`}>
              <QrCode className="h-4 w-4" />
            </div>
            <h2 className="font-bold text-slate-900">QR Manager</h2>
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-1 text-[11px] font-semibold">
              <Check className="h-3 w-3" strokeWidth={3} />
              Katalog berhasil dibuat
            </span>
          </div>

          <div className="grid sm:grid-cols-[auto_1fr] gap-6 items-start">
            {/* QR Code */}
            <div className="flex justify-center">
              <div
                ref={qrRef}
                className="p-4 rounded-2xl bg-white border border-slate-200 shadow-inner"
              >
                <QRCodeCanvas
                  value={url}
                  size={180}
                  level="H"
                  includeMargin={false}
                  fgColor="#0f172a"
                  bgColor="#ffffff"
                />
              </div>
            </div>

            {/* Info & Actions */}
            <div>
              <h1 className="text-xl font-bold text-slate-900">{catalog.business_name}</h1>
              <p className="mt-1 text-sm text-slate-500">{bizType.label}</p>

              {/* Link URL */}
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
                <span className="text-xs text-slate-500 truncate flex-1 font-mono">{url}</span>
              </div>

              {/* Action buttons */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={downloadQR}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download QR
                </button>
                <button
                  onClick={copyLink}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Tersalin!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Link
                    </>
                  )}
                </button>
                <button
                  onClick={share}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Bagikan
                </button>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                💡 Tempel QR code di meja, etalase, atau brosur usahamu.
                Pelanggan tinggal scan untuk melihat katalog.
              </p>
            </div>
          </div>
        </section>

        {/* Preview katalog (seperti yang dilihat pelanggan) */}
        <div className="mb-3 flex items-center gap-2">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs text-slate-400 font-medium px-2">
            Preview — seperti yang dilihat pelanggan
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <section className="rounded-3xl bg-white shadow-lg shadow-slate-900/5 border border-white overflow-hidden">
          {/* Header */}
          <div className={`${theme.accentBg} text-white px-6 sm:px-10 py-10 text-center`}>
            <div className="mx-auto h-16 w-16 rounded-2xl bg-white/20 backdrop-blur grid place-items-center shadow-lg">
              <BizIcon className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight">
              {catalog.business_name}
            </h2>
            <p className="mt-1 text-sm text-white/80">{bizType.label}</p>
          </div>

          {/* Items */}
          <div className="px-5 sm:px-10 py-8">
            {grouped.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-10">
                Belum ada item di katalog ini.
              </p>
            ) : (
              <div className="space-y-8">
                {grouped.map(([cat, list]) => (
                  <div key={cat}>
                    <h3
                      className={`text-sm font-bold uppercase tracking-wide ${theme.accentText} pb-2 border-b ${theme.accentBorder}`}
                    >
                      {cat}
                    </h3>
                    <div className="mt-4 grid sm:grid-cols-2 gap-4">
                      {list.map((it, idx) => (
                        <CatalogItemCard key={idx} item={it} theme={theme} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-400">
          Dibuat dengan QR Catalog Maker
        </p>
      </div>
    </div>
  );
}


function CatalogItemCard({
  item,
  theme,
}: {
  item: CatalogItem;
  theme: ReturnType<typeof getTheme>;
}) {
  return (
    <div className="flex gap-3 rounded-2xl border border-slate-100 bg-slate-50/40 p-3 hover:shadow-sm transition-shadow">
      {item.photo ? (
        <img
          src={item.photo}
          alt={item.name}
          className="h-16 w-16 rounded-xl object-cover flex-shrink-0"
        />
      ) : (
        <div
          className={`h-16 w-16 rounded-xl ${theme.accentBgSoft} grid place-items-center flex-shrink-0`}
        >
          <Store className="h-6 w-6 text-slate-300" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-800 leading-tight">
            {item.name}
          </h4>
          <span className={`text-sm font-bold ${theme.accentText} whitespace-nowrap`}>
            {item.price ? `Rp ${formatPrice(item.price)}` : "Rp -"}
          </span>
        </div>
        {item.description && (
          <p className="mt-1 text-xs text-slate-500 leading-snug">
            {item.description}
          </p>
        )}
      </div>
    </div>
  );
}

function formatPrice(p: string) {
  const n = Number(String(p).replace(/\./g, ""));
  if (Number.isNaN(n)) return String(p);
  return n.toLocaleString("id-ID");
}
