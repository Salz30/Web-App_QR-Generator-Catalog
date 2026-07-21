import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Plus,
  Trash2,
  ImagePlus,
  UtensilsCrossed,
  QrCode,
  Smartphone,
  Tablet,
  Check,
  Loader2,
  Store,
} from "lucide-react";
import { supabase, type CatalogItem } from "../lib/supabase";
import { THEMES, getTheme } from "../lib/themes";
import { BUSINESS_TYPES, getBusinessType } from "../lib/businessTypes";

type Props = {
  onPublished: (id: string) => void;
  onHome: () => void;
};

const emptyItem = (): CatalogItem => ({
  name: "",
  price: "",
  category: "",
  description: "",
  photo: "",
});

export function Builder({ onPublished, onHome }: Props) {
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("F&B");
  const [theme, setTheme] = useState("emerald");
  const [items, setItems] = useState<CatalogItem[]>([emptyItem()]);
  const [previewMode, setPreviewMode] = useState<"phone" | "tablet">("phone");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const themeObj = getTheme(theme);
  const bizType = getBusinessType(businessType);
  const BizIcon = bizType.icon;

  const grouped = useMemo(() => {
    const map = new Map<string, CatalogItem[]>();
    items.forEach((it) => {
      if (!it.name.trim()) return;
      const cat = it.category.trim() || "Lainnya";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(it);
    });
    return Array.from(map.entries());
  }, [items]);

  const updateItem = (i: number, patch: Partial<CatalogItem>) => {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  };
  const addItem = () => setItems((prev) => [...prev, emptyItem()]);
  const removeItem = (i: number) =>
    setItems((prev) => prev.filter((_, idx) => idx !== i));

  const handlePhoto = (i: number, file: File | undefined) => {
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setError("Ukuran foto maksimal 1.5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => updateItem(i, { photo: String(reader.result) });
    reader.readAsDataURL(file);
  };

  const valid =
    businessName.trim() && items.some((it) => it.name.trim() && it.price.trim());

  const publish = async () => {
    if (!valid || submitting) return;
    setSubmitting(true);
    setError(null);
    const cleanItems = items
      .filter((it) => it.name.trim())
      .map((it) => ({
        name: it.name.trim(),
        price: it.price.trim(),
        category: it.category.trim() || "Lainnya",
        description: it.description.trim(),
        photo: it.photo,
      }));
    const { data, error } = await supabase
      .from("catalogs")
      .insert({
        business_name: businessName.trim(),
        business_type: businessType,
        theme,
        items: cleanItems,
      })
      .select("id")
      .single();
    setSubmitting(false);
    if (error || !data) {
      setError("Gagal membuat katalog. Coba lagi sebentar.");
      return;
    }
    onPublished(data.id);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/80 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <button
            onClick={onHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Beranda
          </button>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-slate-900 text-white grid place-items-center">
              <QrCode className="h-4 w-4" />
            </div>
            <span className="font-semibold text-slate-900 text-sm hidden sm:inline">
              Buat Katalog
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 grid lg:grid-cols-[1fr_minmax(0,420px)] gap-8">
        {/* Form column */}
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Isi detail katalog
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Lengkapi data usaha dan daftar item. Preview akan diperbarui otomatis.
            </p>
          </div>

          {/* Business info */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">
              Informasi Usaha
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nama usaha/toko" required>
                <input
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Warung Bu Rina"
                  className={inputCls}
                />
              </Field>
              <Field label="Jenis usaha">
                <div className="relative">
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className={`${inputCls} appearance-none pr-9`}
                  >
                    {BUSINESS_TYPES.map((b) => (
                      <option key={b.key} value={b.key}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                  <Store className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </Field>
            </div>

            {/* Theme picker */}
            <div className="mt-5">
              <p className="text-xs font-medium text-slate-600 mb-2">
                Tema warna katalog
              </p>
              <div className="flex flex-wrap gap-2">
                {THEMES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTheme(t.key)}
                    className={`group flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
                      theme === t.key
                        ? "border-slate-900 ring-2 ring-slate-900/10"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded-full ${t.accentBg} ring-2 ring-white shadow`}
                    />
                    {t.label}
                    {theme === t.key && (
                      <Check className="h-3.5 w-3.5 text-slate-900" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Items */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-900">
                Daftar Item ({items.length})
              </h2>
              <button
                onClick={addItem}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Item
              </button>
            </div>

            <div className="space-y-4">
              {items.map((it, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400">
                      Item #{i + 1}
                    </span>
                    {items.length > 1 && (
                      <button
                        onClick={() => removeItem(i)}
                        className="text-slate-400 hover:text-rose-600 transition-colors"
                        aria-label="Hapus item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <Field label="Nama item" required>
                      <input
                        value={it.name}
                        onChange={(e) => updateItem(i, { name: e.target.value })}
                        placeholder="Nasi Goreng Spesial"
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Harga (Rp)" required>
                      <input
                        value={it.price}
                        onChange={(e) =>
                          updateItem(i, {
                            price: e.target.value.replace(/[^0-9.]/g, ""),
                          })
                        }
                        placeholder="18000"
                        inputMode="numeric"
                        className={inputCls}
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Kategori">
                      <input
                        value={it.category}
                        onChange={(e) =>
                          updateItem(i, { category: e.target.value })
                        }
                        placeholder="Makanan Berat"
                        className={inputCls}
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Deskripsi singkat (opsional)">
                      <textarea
                        value={it.description}
                        onChange={(e) =>
                          updateItem(i, { description: e.target.value })
                        }
                        placeholder="Pakai telur ayam, sayuran segar, dan sambal khas."
                        rows={2}
                        className={`${inputCls} resize-none`}
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Foto produk (opsional, maks 1.5MB)">
                      <PhotoInput
                        value={it.photo}
                        onChange={(f) => handlePhoto(i, f)}
                      />
                    </Field>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={addItem}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-3 text-sm font-medium text-slate-500 hover:border-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Tambah Item Baru
            </button>
          </section>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={publish}
              disabled={!valid || submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Membuat katalog…
                </>
              ) : (
                <>
                  <QrCode className="h-4 w-4" />
                  Generate Katalog
                </>
              )}
            </button>
            <button
              onClick={onHome}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
          </div>
          {!valid && (
            <p className="text-xs text-slate-400">
              Isi minimal nama usaha dan satu item dengan harga untuk generate.
            </p>
          )}
        </div>

        {/* Preview column */}
        <div className="lg:sticky lg:top-24 self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-slate-500" />
                <span className="text-xs font-semibold text-slate-700">
                  Preview Katalog
                </span>
              </div>
              <div className="flex rounded-lg border border-slate-200 overflow-hidden">
                <button
                  onClick={() => setPreviewMode("phone")}
                  className={`p-1.5 ${
                    previewMode === "phone"
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-500 hover:bg-slate-50"
                  } transition-colors`}
                  aria-label="Mode HP"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setPreviewMode("tablet")}
                  className={`p-1.5 ${
                    previewMode === "tablet"
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-500 hover:bg-slate-50"
                  } transition-colors`}
                  aria-label="Mode Tablet"
                >
                  <Tablet className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex justify-center">
              <div
                className={`rounded-[2rem] border-[6px] border-slate-900 bg-slate-900 overflow-hidden shadow-2xl ${
                  previewMode === "phone" ? "w-[280px]" : "w-[380px]"
                }`}
              >
                {/* notch */}
                <div className="h-5 bg-slate-900 flex justify-center items-end pb-1">
                  <div className="h-1 w-12 rounded-full bg-slate-700" />
                </div>
                <div
                  className={`h-[460px] overflow-y-auto bg-gradient-to-b ${themeObj.gradient}`}
                >
                  {/* Catalog header */}
                  <div className="px-5 pt-5 pb-3 text-center">
                    <div
                      className={`mx-auto h-12 w-12 rounded-2xl ${themeObj.accentBg} text-white grid place-items-center shadow-md`}
                    >
                      <BizIcon className="h-6 w-6" />
                    </div>
                    <h3 className={`mt-2 text-lg font-bold ${themeObj.accentText}`}>
                      {businessName || "Nama Usaha"}
                    </h3>
                    <p className="text-[10px] text-slate-400">{bizType.label}</p>
                  </div>
                  {/* Items */}
                  <div className="px-4 pb-5 space-y-4">
                    {grouped.length === 0 && (
                      <div className="text-center py-10 text-xs text-slate-400">
                        Item akan tampil di sini
                      </div>
                    )}
                    {grouped.map(([cat, list]) => (
                      <div key={cat}>
                        <div
                          className={`text-[11px] font-bold uppercase tracking-wide ${themeObj.accentText} mb-1.5 px-1`}
                        >
                          {cat}
                        </div>
                        <div className="space-y-2">
                          {list.map((it, idx) => (
                            <PreviewItem key={idx} item={it} theme={themeObj} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-[11px] text-slate-400">
              Tampilan ini dilihat pelanggan saat scan QR
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/10 outline-none transition-all";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-slate-600 mb-1.5">
        {label}
        {required && <span className="text-rose-500"> *</span>}
      </span>
      {children}
    </label>
  );
}

function PhotoInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (f: File | undefined) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
        <ImagePlus className="h-4 w-4" />
        {value ? "Ganti" : "Unggah"}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onChange(e.target.files?.[0])}
        />
      </label>
      {value ? (
        <div className="flex items-center gap-2">
          <img
            src={value}
            alt="preview"
            className="h-10 w-10 rounded-lg object-cover border border-slate-200"
          />
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="text-xs text-rose-600 hover:underline"
          >
            Hapus
          </button>
        </div>
      ) : (
        <span className="text-xs text-slate-400">JPG/PNG, maks 1.5MB</span>
      )}
    </div>
  );
}

function PreviewItem({
  item,
  theme,
}: {
  item: CatalogItem;
  theme: ReturnType<typeof getTheme>;
}) {
  return (
    <div className="flex gap-2.5 rounded-xl bg-white p-2.5 shadow-sm border border-slate-100">
      {item.photo ? (
        <img
          src={item.photo}
          alt={item.name}
          className="h-12 w-12 rounded-lg object-cover flex-shrink-0"
        />
      ) : (
        <div
          className={`h-12 w-12 rounded-lg ${theme.accentBgSoft} grid place-items-center flex-shrink-0`}
        >
          <UtensilsCrossed className="h-5 w-5 text-slate-300" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-semibold text-slate-800 leading-tight">
            {item.name || "Nama item"}
          </p>
          <span className={`text-xs font-bold ${theme.accentText} whitespace-nowrap`}>
            {item.price ? `Rp ${formatPrice(item.price)}` : "Rp -"}
          </span>
        </div>
        {item.description && (
          <p className="mt-0.5 text-[10px] text-slate-400 leading-snug line-clamp-2">
            {item.description}
          </p>
        )}
      </div>
    </div>
  );
}

function formatPrice(p: string) {
  const n = Number(p.replace(/\./g, ""));
  if (Number.isNaN(n)) return p;
  return n.toLocaleString("id-ID");
}
