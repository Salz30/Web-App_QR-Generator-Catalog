import { useMemo, useState, useEffect } from "react";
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
  FileDown,
  Globe,
  Settings,
  AlertTriangle
} from "lucide-react";
import { supabase, type CatalogItem } from "../lib/supabase";
import { THEMES, getTheme } from "../lib/themes";
import { BUSINESS_TYPES, getBusinessType } from "../lib/businessTypes";

type Props = {
  editId?: string;
  onPublished: (id: string) => void;
  onHome: () => void;
};

type BuilderItem = {
  id?: string;
  name: string;
  price: string;
  category: string;
  description: string;
  photo: string;
  status: "available" | "sold_out";
  badge: "none" | "best_seller" | "new" | "promo";
};

const emptyItem = (): BuilderItem => ({
  name: "",
  price: "",
  category: "",
  description: "",
  photo: "",
  status: "available",
  badge: "none",
});

export function Builder({ editId, onPublished, onHome }: Props) {
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("F&B");
  const [theme, setTheme] = useState("fresh-green");
  const [language, setLanguage] = useState("id");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [slug, setSlug] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [items, setItems] = useState<BuilderItem[]>([emptyItem()]);
  const [previewMode, setPreviewMode] = useState<"phone" | "tablet">("phone");
  const [submitting, setSubmitting] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const themeObj = getTheme(theme);
  const bizType = getBusinessType(businessType);
  const BizIcon = bizType.icon;

  // Load existing catalog if editing
  useEffect(() => {
    if (!editId) return;
    let active = true;
    (async () => {
      setLoadingCatalog(true);
      const { data, error } = await supabase
        .from("catalogs")
        .select("*, items(*)")
        .eq("id", editId)
        .maybeSingle();

      if (!active) return;
      setLoadingCatalog(false);
      
      if (error) {
        setError("Gagal memuat detail katalog.");
        return;
      }

      if (data) {
        setBusinessName(data.business_name || "");
        setBusinessType(data.business_type || "F&B");
        setTheme(data.theme_color || "fresh-green");
        setLanguage(data.language || "id");
        setWhatsappNumber(data.whatsapp_number || "");
        setSlug(data.slug || "");
        setLogoUrl(data.logo_url || "");
        if (data.items && data.items.length > 0) {
          setItems(
            data.items.map((it: any) => ({
              id: it.id,
              name: it.name,
              price: it.price,
              category: it.category || "Lainnya",
              description: it.description || "",
              photo: it.photo_url || "",
              status: it.status || "available",
              badge: it.badge || "none",
            }))
          );
        } else {
          setItems([emptyItem()]);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [editId]);

  const grouped = useMemo(() => {
    const map = new Map<string, BuilderItem[]>();
    items.forEach((it) => {
      if (!it.name.trim()) return;
      const cat = it.category.trim() || "Lainnya";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(it);
    });
    return Array.from(map.entries());
  }, [items]);

  const updateItem = (i: number, patch: Partial<BuilderItem>) => {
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

    // Validate WhatsApp number (only format check if provided)
    const cleanWA = whatsappNumber.trim();
    if (cleanWA && !/^62\d{9,13}$/.test(cleanWA)) {
      setError("Nomor WhatsApp harus berformat internasional diawali dengan 62 (contoh: 6281234567890) tanpa spasi atau tanda hubung.");
      setSubmitting(false);
      return;
    }

    // Validate unique slug
    let finalSlug = slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    if (!finalSlug) {
      // Auto-generate unique slug
      const cleanName = businessName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      finalSlug = `${cleanName}-${Math.random().toString(36).substring(2, 6)}`;
    }

    // Check if slug already exists (excluding current catalog if editing)
    const slugQuery = supabase
      .from("catalogs")
      .select("id")
      .eq("slug", finalSlug);
    
    if (editId) {
      slugQuery.neq("id", editId);
    }
    
    const { data: existingSlug } = await slugQuery.maybeSingle();
    if (existingSlug) {
      setError("Slug sudah digunakan oleh usaha lain. Silakan pilih slug/nama link lain.");
      setSubmitting(false);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Pengguna tidak terautentikasi.");

      let catalogId = editId;

      if (editId) {
        // Update catalog
        const { error: catError } = await supabase
          .from("catalogs")
          .update({
            business_name: businessName.trim(),
            business_type: businessType,
            theme_color: theme,
            language,
            whatsapp_number: cleanWA || null,
            slug: finalSlug,
            logo_url: logoUrl || null,
          })
          .eq("id", editId);

        if (catError) throw catError;

        // Delete old items
        const { error: deleteError } = await supabase
          .from("items")
          .delete()
          .eq("catalog_id", editId);

        if (deleteError) throw deleteError;
      } else {
        // Insert catalog
        const { data: newCat, error: catError } = await supabase
          .from("catalogs")
          .insert({
            owner_id: user.id,
            business_name: businessName.trim(),
            business_type: businessType,
            theme_color: theme,
            language,
            whatsapp_number: cleanWA || null,
            slug: finalSlug,
            logo_url: logoUrl || null,
          })
          .select("id")
          .single();

        if (catError || !newCat) throw catError || new Error("Gagal membuat katalog.");
        catalogId = newCat.id;
      }

      // Insert new items
      const cleanItems = items
        .filter((it) => it.name.trim())
        .map((it) => ({
          catalog_id: catalogId!,
          name: it.name.trim(),
          price: it.price.trim(),
          category: it.category.trim() || "Lainnya",
          description: it.description.trim(),
          photo_url: it.photo,
          status: it.status,
          badge: it.badge,
        }));

      if (cleanItems.length > 0) {
        const { error: itemsError } = await supabase.from("items").insert(cleanItems);
        if (itemsError) throw itemsError;
      }

      setSubmitting(false);
      onPublished(finalSlug);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat menyimpan.");
      setSubmitting(false);
    }
  };

  const exportPDF = () => {
    // Load html2pdf dynamically from CDN
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
    script.onload = () => {
      const element = document.getElementById("pdf-content");
      if (!element) return;
      const opt = {
        margin: 10,
        filename: `katalog-${businessName.replace(/\s+/g, "-").toLowerCase()}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };
      // @ts-ignore
      window.html2pdf().from(element).set(opt).save();
    };
    document.head.appendChild(script);
  };

  if (loadingCatalog) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-slate-700" />
          <p className="text-slate-500 text-sm">Memuat katalog...</p>
        </div>
      </div>
    );
  }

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
            Kembali
          </button>
          <div className="flex items-center gap-3">
            {editId && (
              <button
                onClick={exportPDF}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
              >
                <FileDown className="h-4 w-4" />
                Cetak PDF
              </button>
            )}
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-slate-900 text-white grid place-items-center">
                <QrCode className="h-4 w-4" />
              </div>
              <span className="font-semibold text-slate-900 text-sm">
                {editId ? "Edit Katalog" : "Katalog Baru"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 grid lg:grid-cols-[1fr_minmax(0,420px)] gap-8">
        {/* Form column */}
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {editId ? "Edit katalog Anda" : "Isi detail katalog"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Lengkapi data usaha dan daftar item. Preview akan diperbarui otomatis.
            </p>
          </div>

          {/* Business info */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Settings className="h-4 w-4 text-slate-400" />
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

            {/* Advanced Settings: WA Number, Custom Link, Default Language */}
            <div className="grid sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-100">
              <Field label="Nomor WhatsApp Usaha">
                <input
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="628123456789"
                  className={inputCls}
                />
              </Field>
              <Field label="Custom Link / Slug (Opsional)">
                <div className="relative">
                  <input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.replace(/[^a-zA-Z0-9-]/g, ""))}
                    placeholder="warung-rina"
                    className={inputCls}
                  />
                </div>
              </Field>
              <Field label="Bahasa Default Katalog">
                <div className="relative">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className={`${inputCls} appearance-none pr-9`}
                  >
                    <option value="id">Bahasa Indonesia</option>
                    <option value="en">English (Inggris)</option>
                  </select>
                  <Globe className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </Field>
            </div>

            {/* Logo upload field */}
            <div className="mt-4 pt-4 border-t border-slate-100">
              <Field label="Logo Usaha (Opsional, maks 1MB)">
                <LogoInput
                  value={logoUrl}
                  onChange={(url) => setLogoUrl(url || "")}
                />
              </Field>
            </div>

            {/* Theme picker */}
            <div className="mt-5 border-t border-slate-100 pt-4">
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
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 relative"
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
                  <div className="grid sm:grid-cols-3 gap-3 mt-3">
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
                    
                    {/* Item status switch */}
                    <Field label="Ketersediaan Stok">
                      <div className="relative">
                        <select
                          value={it.status}
                          onChange={(e) => updateItem(i, { status: e.target.value as any })}
                          className={inputCls}
                        >
                          <option value="available">Tersedia</option>
                          <option value="sold_out">Habis</option>
                        </select>
                      </div>
                    </Field>

                    {/* Item badge dropdown */}
                    <Field label="Badge Highlight">
                      <div className="relative">
                        <select
                          value={it.badge}
                          onChange={(e) => updateItem(i, { badge: e.target.value as any })}
                          className={inputCls}
                        >
                          <option value="none">None (Tanpa Badge)</option>
                          <option value="best_seller">Best Seller</option>
                          <option value="new">Baru</option>
                          <option value="promo">Promo</option>
                        </select>
                      </div>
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
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-755 text-rose-700 flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{error}</span>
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
                  Menyimpan...
                </>
              ) : (
                <>
                  <QrCode className="h-4 w-4" />
                  {editId ? "Simpan Perubahan" : "Generate Katalog"}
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
                  Preview Live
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
                  className={`h-[460px] overflow-y-auto bg-gradient-to-b ${themeObj.gradient} ${
                    theme === "elegant-dark" ? "text-slate-100" : "text-slate-900"
                  }`}
                >
                  {/* Catalog header */}
                  <div className="px-5 pt-5 pb-3 text-center">
                    <div
                      className={`mx-auto h-12 w-12 rounded-2xl ${themeObj.accentBg} text-white grid place-items-center shadow-md overflow-hidden`}
                    >
                      {logoUrl ? (
                        <img src={logoUrl} alt="Logo" className="h-full w-full object-cover" />
                      ) : (
                        <BizIcon className="h-6 w-6" />
                      )}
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
              Tampilan HP pelanggan saat scan QR
            </p>
          </div>
        </div>
      </div>

      {/* Hidden printable A4 content for html2pdf */}
      <div id="pdf-content" className="hidden p-8 bg-white text-slate-800 font-sans" style={{ width: "210mm" }}>
        <div className="text-center pb-6 border-b-2 border-slate-200">
          <h1 className="text-3xl font-bold">{businessName || "Nama Usaha"}</h1>
          <p className="text-sm text-slate-500 mt-1">{bizType.label}</p>
          {whatsappNumber && <p className="text-xs text-slate-400">WhatsApp: +{whatsappNumber}</p>}
        </div>
        <div className="mt-8 space-y-6">
          {grouped.map(([cat, list]) => (
            <div key={cat} style={{ pageBreakInside: "avoid" }}>
              <h2 className="text-lg font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-1 mb-3">{cat}</h2>
              <div className="space-y-4">
                {list.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-start gap-4 py-2 border-b border-slate-100 last:border-0">
                    <div className="flex gap-3">
                      {it.photo && (
                        <img src={it.photo} alt={it.name} className="h-12 w-12 rounded object-cover shrink-0" />
                      )}
                      <div>
                        <h3 className="text-sm font-semibold text-slate-850 text-slate-800">{it.name}</h3>
                        {it.description && <p className="text-xs text-slate-500 mt-0.5">{it.description}</p>}
                      </div>
                    </div>
                    <span className="text-sm font-bold text-slate-900 whitespace-nowrap">
                      {it.price ? `Rp ${formatPrice(it.price)}` : "Rp -"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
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
  item: BuilderItem;
  theme: ReturnType<typeof getTheme>;
}) {
  const isSoldOut = item.status === "sold_out";

  return (
    <div className={`flex gap-2.5 rounded-xl bg-white p-2.5 shadow-sm border border-slate-100 transition-opacity relative overflow-hidden ${
      isSoldOut ? "opacity-50" : ""
    }`}>
      {/* Badge highlight */}
      {item.badge && item.badge !== "none" && (
        <span className={`absolute top-0 right-0 text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-bl-lg text-white ${
          item.badge === "best_seller" ? "bg-amber-500" :
          item.badge === "new" ? "bg-sky-500" : "bg-rose-500"
        }`}>
          {item.badge === "best_seller" ? "Best Seller" :
           item.badge === "new" ? "Baru" : "Promo"}
        </span>
      )}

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
        <div className="flex items-start justify-between gap-2 pr-12">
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
        
        {isSoldOut && (
          <span className="inline-block mt-1 text-[8px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-1 py-0.25 rounded">
            Habis
          </span>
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

function LogoInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string | undefined) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  
  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1.0 * 1024 * 1024) {
      setError("Ukuran logo maksimal 1MB.");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex items-center gap-3">
      <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
        <ImagePlus className="h-4 w-4" />
        {value ? "Ganti Logo" : "Unggah Logo"}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </label>
      {value ? (
        <div className="flex items-center gap-2">
          <img
            src={value}
            alt="logo preview"
            className="h-10 w-10 rounded-lg object-cover border border-slate-200 bg-slate-55 bg-slate-50"
          />
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="text-xs text-rose-600 hover:underline font-semibold"
          >
            Hapus
          </button>
        </div>
      ) : (
        <span className="text-xs text-slate-400">JPG/PNG, maks 1MB (Ditampilkan di tengah QR)</span>
      )}
      {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}
    </div>
  );
}
