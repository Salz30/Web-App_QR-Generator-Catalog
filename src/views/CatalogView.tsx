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
  onHome: () => void;
  onBuild: () => void;
};

export function CatalogView({ catalog, onHome, onBuild }: Props) {
  const theme = getTheme(catalog.theme);
  const bizType = getBusinessType(catalog.business_type);
  const BizIcon = bizType.icon;
  const qrRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const url = useMemo(() => {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}#/katalog/${catalog.id}`;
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

  return (
    <div className={`min-h-screen bg-gradient-to-b ${theme.gradient}`}>
      {/* Top bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/70 border-b border-white/60">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between">
          <button
            onClick={onHome}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Beranda
          </button>
          <button
            onClick={onBuild}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
          >
            <QrCode className="h-3.5 w-3.5" />
            Buat Katalog
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8">
        {/* QR card */}
        <section className="rounded-3xl bg-white shadow-xl shadow-slate-900/5 border border-white p-6 sm:p-8 mb-8">
          <div className="grid sm:grid-cols-[auto_1fr] gap-6 items-center">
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
            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-1 text-[11px] font-semibold mb-2">
                <Check className="h-3 w-3" strokeWidth={3} />
                Katalog berhasil dibuat
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {catalog.business_name}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Scan QR code di samping atau bagikan link untuk melihat katalog.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 justify-center sm:justify-start">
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
                      Tersalin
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
            </div>
          </div>
        </section>

        {/* Catalog display */}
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
