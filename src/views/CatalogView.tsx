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
      <div className={`min-h-screen w-full overflow-x-hidden bg-gradient-to-b ${theme.gradient}`}>
        {/* Top bar untuk navigasi / buka QR */}
        <header className="sticky top-0 z-30 backdrop-blur-md bg-white/70 border-b border-white/60">
          <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
            <button
              onClick={onHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Beranda</span>
            </button>
            <button
              onClick={() => setShowQR(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>Tampilkan QR</span>
            </button>
          </div>
        </header>

        {/* Catalog display */}
        <main className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
          {/* Header toko */}
          <div className={`rounded-2xl sm:rounded-3xl ${theme.accentBg} text-white px-4 sm:px-6 py-8 sm:py-10 text-center shadow-xl mb-4 sm:mb-6`}>
            <div className="mx-auto h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-white/20 backdrop-blur grid place-items-center shadow-lg">
              <BizIcon className="h-7 w-7 sm:h-8 sm:w-8" />
            </div>
            <h1 className="mt-3 sm:mt-4 text-xl sm:text-3xl font-bold tracking-tight break-words">
              {catalog.business_name}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-white/80">{bizType.label}</p>
          </div>

          {/* Items */}
          <div className="rounded-2xl sm:rounded-3xl bg-white shadow-lg border border-white overflow-hidden">
            <div className="px-4 sm:px-8 py-5 sm:py-7">
              {grouped.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-10">
                  Belum ada item di katalog ini.
                </p>
              ) : (
                <div className="space-y-6 sm:space-y-8">
                  {grouped.map(([cat, list]) => (
                    <div key={cat}>
                      <h2
                        className={`text-xs sm:text-sm font-bold uppercase tracking-wide ${theme.accentText} pb-2 border-b ${theme.accentBorder}`}
                      >
                        {cat}
                      </h2>
                      <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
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
          <div className="mt-6 sm:mt-8 rounded-2xl bg-white/70 border border-white backdrop-blur px-4 py-5 text-center shadow-sm">
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              Ingin punya katalog digital seperti ini?
            </p>
            <button
              onClick={onBuild}
              className={`mt-3 inline-flex items-center gap-2 rounded-xl ${theme.button} px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5`}
            >
              <QrCode className="h-4 w-4" />
              Buat Katalogmu — Gratis!
            </button>
            <p className="mt-3 text-[11px] text-slate-400">
              Dibuat dengan QR Catalog Maker
            </p>
          </div>
        </main>
      </div>
    );
  }

  // ─────────────────────────────────────────────────
  // TAMPILAN PEMILIK — setelah selesai generate katalog
  // ─────────────────────────────────────────────────
  return (
    <div className={`min-h-screen w-full overflow-x-hidden bg-gradient-to-b ${theme.gradient}`}>
      {/* Top bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/70 border-b border-white/60">
        <div className="max-w-5xl mx-auto px-3 sm:px-8 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={onHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span className="hidden xs:inline">Beranda</span>
            </button>
            <button
              onClick={() => setShowQR(false)}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 transition-colors border-l border-slate-200 pl-2 sm:pl-3 shrink-0"
            >
              Sembunyikan QR
            </button>
          </div>
          <button
            onClick={onBuild}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>Katalog Baru</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-8 py-4 sm:py-8">
        {/* QR Manager card */}
        <section className="rounded-2xl sm:rounded-3xl bg-white shadow-xl shadow-slate-900/5 border border-white p-4 sm:p-8 mb-6 sm:mb-8 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-6">
            <div className="flex items-center gap-2">
              <div className={`h-8 w-8 rounded-lg ${theme.accentBg} text-white grid place-items-center shrink-0`}>
                <QrCode className="h-4 w-4" />
              </div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">QR Manager</h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-1 text-[11px] font-semibold">
              <Check className="h-3 w-3" strokeWidth={3} />
              Katalog Berhasil
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-4 sm:gap-6 items-start min-w-0">
            {/* QR Code */}
            <div className="flex justify-center shrink-0">
              <div
                ref={qrRef}
                className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-inner"
              >
                <QRCodeCanvas
                  value={url}
                  size={160}
                  level="H"
                  includeMargin={false}
                  fgColor="#0f172a"
                  bgColor="#ffffff"
                />
              </div>
            </div>

            {/* Info & Actions */}
            <div className="min-w-0 w-full">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 break-words">{catalog.business_name}</h1>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-500">{bizType.label}</p>

              {/* Link URL */}
              <div className="mt-3 sm:mt-4 flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 min-w-0 w-full">
                <span className="text-[11px] sm:text-xs text-slate-600 truncate min-w-0 block w-full font-mono select-all">
                  {url}
                </span>
              </div>

              {/* Action buttons */}
              <div className="mt-3 sm:mt-4 flex flex-wrap gap-2">
                <button
                  onClick={downloadQR}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download QR</span>
                </button>
                <button
                  onClick={copyLink}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
                <button
                  onClick={share}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Bagikan</span>
                </button>
              </div>

              <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">
                💡 Tempel QR code di meja, etalase, atau brosur usahamu.
                Pelanggan tinggal scan untuk melihat katalog.
              </p>
            </div>
          </div>
        </section>

        {/* Preview katalog (seperti yang dilihat pelanggan) */}
        <div className="mb-3 flex items-center gap-2">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] text-slate-400 font-medium px-1 text-center">
            Preview — Tampilan Pelanggan
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <section className="rounded-2xl sm:rounded-3xl bg-white shadow-lg shadow-slate-900/5 border border-white overflow-hidden min-w-0">
          {/* Header */}
          <div className={`${theme.accentBg} text-white px-4 sm:px-10 py-8 sm:py-10 text-center`}>
            <div className="mx-auto h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-white/20 backdrop-blur grid place-items-center shadow-lg">
              <BizIcon className="h-7 w-7 sm:h-8 sm:w-8" />
            </div>
            <h2 className="mt-3 sm:mt-4 text-xl sm:text-3xl font-bold tracking-tight break-words">
              {catalog.business_name}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-white/80">{bizType.label}</p>
          </div>

          {/* Items */}
          <div className="px-4 sm:px-10 py-6 sm:py-8">
            {grouped.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-10">
                Belum ada item di katalog ini.
              </p>
            ) : (
              <div className="space-y-6 sm:space-y-8">
                {grouped.map(([cat, list]) => (
                  <div key={cat}>
                    <h3
                      className={`text-xs sm:text-sm font-bold uppercase tracking-wide ${theme.accentText} pb-2 border-b ${theme.accentBorder}`}
                    >
                      {cat}
                    </h3>
                    <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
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
      </main>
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
    <div className="flex gap-2.5 sm:gap-3 rounded-2xl border border-slate-100 bg-slate-50/40 p-2.5 sm:p-3 hover:shadow-sm transition-shadow min-w-0">
      {item.photo ? (
        <img
          src={item.photo}
          alt={item.name}
          className="h-14 w-14 sm:h-16 sm:w-16 rounded-xl object-cover shrink-0"
        />
      ) : (
        <div
          className={`h-14 w-14 sm:h-16 sm:w-16 rounded-xl ${theme.accentBgSoft} grid place-items-center shrink-0`}
        >
          <Store className="h-5 w-5 sm:h-6 sm:w-6 text-slate-300" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-1.5 sm:gap-2">
          <h4 className="text-xs sm:text-sm font-semibold text-slate-800 leading-tight break-words min-w-0">
            {item.name}
          </h4>
          <span className={`text-xs sm:text-sm font-bold ${theme.accentText} shrink-0`}>
            {item.price ? `Rp ${formatPrice(item.price)}` : "Rp -"}
          </span>
        </div>
        {item.description && (
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500 leading-snug break-words">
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
