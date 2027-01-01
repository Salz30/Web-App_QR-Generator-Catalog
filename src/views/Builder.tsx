"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Copy,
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
  AlertTriangle,
  HelpCircle,
  Sun,
  Moon,
  Palette,
} from "lucide-react";
import { GuideModal } from "@/components/GuideModal";
import {
  COLOR_PRESETS,
  DEFAULT_LAYOUT_BY_BUSINESS_TYPE,
  LAYOUT_OPTIONS,
  getTheme,
  resolveCatalogPalette,
} from "@/lib/themes";
import { BUSINESS_TYPES, getBusinessType } from "@/lib/businessTypes";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  FORM_LIMITS,
  checkSlugSafety,
} from "@/lib/formRules";
import { formatPrice, isValidWhatsApp, normalizeSlug, sanitizeWhatsApp } from "@/lib/format";
import type { AppearanceMode, ItemBadge, ItemStatus, LayoutStyle } from "@/lib/types";

type Props = {
  editId?: string;
};

type BuilderItem = {
  id?: string;
  name: string;
  price: string;
  compare_at_price: string;
  category: string;
  description: string;
  photo: string;
  status: ItemStatus;
  badge: ItemBadge;
};

const emptyItem = (): BuilderItem => ({
  name: "",
  price: "",
  compare_at_price: "",
  category: "",
  description: "",
  photo: "",
  status: "available",
  badge: "none",
});

export function Builder({ editId }: Props) {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("F&B");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [theme, setTheme] = useState("fresh-green");
  const [customColor, setCustomColor] = useState("#059669");
  const [appearanceMode, setAppearanceMode] = useState<AppearanceMode>("light");
  const [layoutStyle, setLayoutStyle] = useState<LayoutStyle>("menu_list");
  const [layoutManuallyPicked, setLayoutManuallyPicked] = useState(Boolean(editId));
  const [language, setLanguage] = useState<"id" | "en">("id");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [slug, setSlug] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [items, setItems] = useState<BuilderItem[]>([emptyItem()]);
  const [previewMode, setPreviewMode] = useState<"phone" | "tablet">("phone");
  const [submitting, setSubmitting] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [slugStatus, setSlugStatus] = useState<
    | { state: "idle" }
    | { state: "checking" }
    | { state: "ok"; normalized: string }
    | { state: "error"; message: string }
  >({ state: "idle" });

  const palette = useMemo(
    () => resolveCatalogPalette(theme, customColor, appearanceMode),
    [theme, customColor, appearanceMode]
  );
  const bizType = getBusinessType(businessType);
  const BizIcon = bizType.icon;
  const recommendedLayout = DEFAULT_LAYOUT_BY_BUSINESS_TYPE[businessType] ?? "menu_list";

  const markDirty = useCallback(() => {
    setIsDirty(true);
  }, []);

  // Warn user before accidentally closing/refreshing tab with unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isDirty || submitting) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty, submitting]);

  useEffect(() => {
    if (!editId) return;
    let active = true;
    (async () => {
      setLoadingCatalog(true);
      try {
        const res = await fetch(`/api/catalogs/${editId}`, { cache: "no-store" });
        const data = await res.json();
        if (!active) return;
        if (!res.ok || !data.catalog) {
          setError(data.error || "Gagal memuat detail katalog.");
          setLoadingCatalog(false);
          return;
        }
        const cat = data.catalog;
        setBusinessName(cat.business_name || "");
        setBusinessType(cat.business_type || "F&B");
        setDescription(cat.description || "");
        setAddress(cat.address || "");
        const loadedTheme = cat.theme_color || "fresh-green";
        setTheme(loadedTheme);
        setCustomColor(cat.custom_color || getTheme(loadedTheme).hex);
        setAppearanceMode(cat.appearance_mode === "dark" ? "dark" : "light");
        setLayoutStyle(
          cat.layout_style === "visual_grid" ||
            cat.layout_style === "boutique" ||
            cat.layout_style === "price_list"
            ? cat.layout_style
            : "menu_list"
        );
        setLayoutManuallyPicked(true);
        setLanguage(cat.language === "en" ? "en" : "id");
        const loadedWA = cat.whatsapp_number ? String(cat.whatsapp_number) : "";
        setWhatsappNumber(loadedWA.startsWith("62") ? "0" + loadedWA.slice(2) : loadedWA);
        setSlug(cat.slug || "");
        setLogoUrl(cat.logo_url || "");
        if (cat.items && cat.items.length > 0) {
          setItems(
            cat.items.map((it: Record<string, unknown>) => ({
              id: typeof it.id === "string" ? it.id : undefined,
              name: String(it.name ?? ""),
              price: String(it.price ?? ""),
              compare_at_price: it.compare_at_price != null ? String(it.compare_at_price) : "",
              category: String(it.category || "Lainnya"),
              description: String(it.description || ""),
              photo: String(it.photo_url || ""),
              status: it.status === "sold_out" ? "sold_out" : "available",
              badge:
                it.badge === "best_seller" || it.badge === "new" || it.badge === "promo"
                  ? it.badge
                  : "none",
            }))
          );
        } else {
          setItems([emptyItem()]);
        }
        setIsDirty(false);
      } catch {
        if (active) setError("Gagal memuat detail katalog.");
      } finally {
        if (active) setLoadingCatalog(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [editId]);

  const uniqueCategories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((it) => {
      const c = it.category.trim();
      if (c) set.add(c);
    });
    return Array.from(set);
  }, [items]);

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

  const normalizedWA = useMemo(() => sanitizeWhatsApp(whatsappNumber), [whatsappNumber]);
  const waInvalid = Boolean(normalizedWA && !isValidWhatsApp(normalizedWA));
  const normalizedSlugValue = useMemo(() => normalizeSlug(slug), [slug]);
  const slugSafety = useMemo(
    () => (normalizedSlugValue ? checkSlugSafety(normalizedSlugValue) : { ok: true }),
    [normalizedSlugValue]
  );

  // Debounced live availability & safety check for custom slug
  useEffect(() => {
    if (!slug.trim()) {
      setSlugStatus({ state: "idle" });
      return;
    }
    if (!slugSafety.ok) {
      setSlugStatus({
        state: "error",
        message: slugSafety.reason || "Link khusus tidak valid.",
      });
      return;
    }

    let cancelled = false;
    setSlugStatus({ state: "checking" });
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ slug: normalizedSlugValue });
        if (editId) params.set("excludeId", editId);
        const res = await fetch(`/api/catalogs/check-slug?${params.toString()}`);
        const data = await res.json();
        if (cancelled) return;
        if (res.ok && data.available) {
          setSlugStatus({ state: "ok", normalized: data.normalized });
        } else {
          setSlugStatus({
            state: "error",
            message: data.reason || "Link khusus tidak tersedia.",
          });
        }
      } catch {
        if (!cancelled) setSlugStatus({ state: "idle" });
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [slug, normalizedSlugValue, slugSafety, editId]);

  const slugInvalid = Boolean(
    slug.trim() && (!slugSafety.ok || slugStatus.state === "error")
  );

  const updateItem = (i: number, patch: Partial<BuilderItem>) => {
    markDirty();
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  };

  const addItem = () => {
    if (items.length >= FORM_LIMITS.itemsPerCatalog.max) {
      setError(`Maksimal ${FORM_LIMITS.itemsPerCatalog.max} item per katalog.`);
      return;
    }
    markDirty();
    setItems((prev) => [...prev, emptyItem()]);
  };

  const duplicateItem = (i: number) => {
    if (items.length >= FORM_LIMITS.itemsPerCatalog.max) {
      setError(`Maksimal ${FORM_LIMITS.itemsPerCatalog.max} item per katalog.`);
      return;
    }
    markDirty();
    setItems((prev) => {
      const target = prev[i];
      const copy: BuilderItem = {
        ...target,
        id: undefined,
        name: target.name ? `${target.name.slice(0, FORM_LIMITS.itemName.max - 7)} (Copy)` : "",
      };
      const next = [...prev];
      next.splice(i + 1, 0, copy);
      return next;
    });
  };

  const moveItem = (i: number, direction: -1 | 1) => {
    const targetIdx = i + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    markDirty();
    setItems((prev) => {
      const next = [...prev];
      const temp = next[i];
      next[i] = next[targetIdx];
      next[targetIdx] = temp;
      return next;
    });
  };

  const removeItem = (i: number) => {
    markDirty();
    setItems((prev) => prev.filter((_, idx) => idx !== i));
  };

  const handlePhoto = (i: number, file: File | undefined) => {
    if (!file) {
      updateItem(i, { photo: "" });
      return;
    }
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      setError("Format foto harus PNG, JPG, atau WEBP (tidak mendukung SVG/GIF).");
      return;
    }
    if (file.size > FORM_LIMITS.photoBytes) {
      setError("Ukuran foto maksimal 1.5MB.");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => updateItem(i, { photo: String(reader.result) });
    reader.readAsDataURL(file);
  };

  const hasValidItem = items.some((it) => it.name.trim() && it.price.trim());
  const businessNameTooShort =
    businessName.trim().length < FORM_LIMITS.businessName.min;

  const valid = !businessNameTooShort && hasValidItem && !waInvalid && !slugInvalid;

  const handleLeave = () => {
    if (isDirty) {
      setConfirmLeaveOpen(true);
    } else {
      router.push("/dashboard");
    }
  };

  const publish = async () => {
    if (submitting) return;
    if (businessNameTooShort) {
      setError(`Nama usaha minimal ${FORM_LIMITS.businessName.min} karakter.`);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (waInvalid) {
      setError("Periksa kembali nomor WhatsApp (contoh: 081234567890).");
      return;
    }
    if (slugInvalid) {
      setError("Link khusus minimal 3 karakter (hanya huruf kecil, angka, dan tanda hubung -).");
      return;
    }
    if (!hasValidItem) {
      setError("Isi minimal 1 item lengkap dengan nama dan harga.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      business_name: businessName.trim().slice(0, FORM_LIMITS.businessName.max),
      business_type: businessType,
      description: description.trim().slice(0, FORM_LIMITS.businessDescription.max) || null,
      address: address.trim().slice(0, FORM_LIMITS.address.max) || null,
      theme_color: theme,
      custom_color: customColor,
      appearance_mode: appearanceMode,
      layout_style: layoutStyle,
      language,
      slug: normalizedSlugValue || null,
      whatsapp_number: normalizedWA || null,
      logo_url: logoUrl || null,
      is_published: true,
      items: items
        .filter((it) => it.name.trim())
        .map((it, idx) => ({
          id: it.id,
          name: it.name.trim().slice(0, FORM_LIMITS.itemName.max),
          price: it.price.trim() || "0",
          compare_at_price: it.compare_at_price.trim() || null,
          category: it.category.trim().slice(0, FORM_LIMITS.itemCategory.max) || "Lainnya",
          description: it.description.trim().slice(0, FORM_LIMITS.itemDescription.max) || null,
          photo_url: it.photo || null,
          status: it.status,
          badge: it.badge,
          sort_order: idx,
        })),
    };

    try {
      const url = editId ? `/api/catalogs/${editId}` : "/api/catalogs";
      const method = editId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Terjadi kesalahan saat menyimpan.");
        setSubmitting(false);
        return;
      }
      setIsDirty(false);
      router.push(`/katalog/${data.slug}?created=true`);
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
      setSubmitting(false);
    }
  };

  const exportPDF = () => {
    const runExport = () => {
      const element = document.getElementById("pdf-content");
      if (!element) return;
      const w = window as unknown as {
        html2pdf?: () => {
          from: (el: HTMLElement) => {
            set: (opt: Record<string, unknown>) => { save: () => Promise<void> };
          };
        };
      };
      if (!w.html2pdf) return;
      const opt = {
        margin: 10,
        filename: `katalog-${(businessName || "usaha").replace(/\s+/g, "-").toLowerCase()}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };
      w.html2pdf().from(element).set(opt).save();
    };

    if ((window as unknown as { html2pdf?: unknown }).html2pdf) {
      runExport();
      return;
    }

    const script = document.createElement("script");
    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
    script.crossOrigin = "anonymous";
    script.referrerPolicy = "no-referrer";
    script.onload = runExport;
    document.head.appendChild(script);
  };

  if (loadingCatalog) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-slate-700" />
          <p className="text-slate-600 text-sm">Memuat katalog...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 overflow-x-clip pb-28">
      {/* Unsaved changes modal */}
      {confirmLeaveOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100">
            <div className="h-11 w-11 rounded-full bg-amber-50 text-amber-600 grid place-items-center mb-4">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Perubahan Belum Disimpan
            </h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Kalau Anda keluar sekarang, perubahan yang baru diisi akan hilang.
              Yakin ingin kembali ke dashboard?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmLeaveOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Lanjut Mengisi
              </button>
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Keluar Tanpa Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Builder Guide */}
      <GuideModal
        open={guideOpen}
        mode="builder"
        onClose={() => setGuideOpen(false)}
        primaryActionLabel="Oke, Lanjut Mengisi"
      />

      {/* Top bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/90 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={handleLeave}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </button>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-800 transition-colors"
            >
              <HelpCircle className="h-4 w-4" />
              <span>Panduan</span>
            </button>
            <button
              type="button"
              onClick={exportPDF}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors"
            >
              <FileDown className="h-4 w-4" />
              Cetak PDF
            </button>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-slate-900 text-white grid place-items-center">
                <QrCode className="h-4 w-4" />
              </div>
              <span className="font-semibold text-slate-900 text-sm hidden sm:inline">
                {editId ? "Edit Katalog" : "Katalog Baru"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 grid lg:grid-cols-[1fr_minmax(0,400px)] gap-8">
        {/* Form column */}
        <div className="space-y-6 min-w-0">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {editId ? "Edit katalog Anda" : "Isi detail katalog"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Lengkapi data usaha dan daftar produk. Tampilan HP di samping akan
              diperbarui otomatis.
            </p>
          </div>

          {/* Business info */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Settings className="h-4 w-4 text-slate-500" />
              Informasi Usaha
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field
                label="Nama usaha/toko"
                required
                counter={`${businessName.length}/${FORM_LIMITS.businessName.max}`}
              >
                <input
                  value={businessName}
                  maxLength={FORM_LIMITS.businessName.max}
                  onChange={(e) => {
                    markDirty();
                    setBusinessName(e.target.value);
                  }}
                  placeholder="Warung Bu Rina"
                  className={inputCls}
                />
              </Field>
              <Field label="Jenis usaha">
                <div className="relative">
                  <select
                    value={businessType}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      markDirty();
                      setBusinessType(nextType);
                      if (!layoutManuallyPicked) {
                        setLayoutStyle(DEFAULT_LAYOUT_BY_BUSINESS_TYPE[nextType] ?? "menu_list");
                      }
                    }}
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

            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <Field
                label="Tagline / Deskripsi singkat (Opsional)"
                counter={`${description.length}/${FORM_LIMITS.businessDescription.max}`}
              >
                <input
                  value={description}
                  maxLength={FORM_LIMITS.businessDescription.max}
                  onChange={(e) => {
                    markDirty();
                    setDescription(e.target.value);
                  }}
                  placeholder="Masakan rumahan segar setiap hari"
                  className={inputCls}
                />
              </Field>
              <Field
                label="Alamat / Lokasi (Opsional)"
                counter={`${address.length}/${FORM_LIMITS.address.max}`}
              >
                <input
                  value={address}
                  maxLength={FORM_LIMITS.address.max}
                  onChange={(e) => {
                    markDirty();
                    setAddress(e.target.value);
                  }}
                  placeholder="Jl. Sudirman No. 12, Jakarta"
                  className={inputCls}
                />
              </Field>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-100">
              <Field
                label="Nomor WhatsApp Usaha"
                counter={`${whatsappNumber.length}/${FORM_LIMITS.whatsapp.maxDigits}`}
                hint={
                  waInvalid
                    ? "Nomor belum valid (10–12 digit, contoh: 081234567890)."
                    : normalizedWA
                    ? `Format kirim: +${normalizedWA}`
                    : "Maks. 12 angka (format 08...)"
                }
                hintTone={waInvalid ? "error" : "normal"}
              >
                <input
                  value={whatsappNumber}
                  maxLength={FORM_LIMITS.whatsapp.maxDigits}
                  inputMode="numeric"
                  onChange={(e) => {
                    markDirty();
                    setWhatsappNumber(
                      e.target.value
                        .replace(/[^0-9]/g, "")
                        .slice(0, FORM_LIMITS.whatsapp.maxDigits)
                    );
                  }}
                  placeholder="081234567890"
                  className={`${inputCls} ${waInvalid ? "border-rose-400" : ""}`}
                />
              </Field>

              <Field
                label="Link Khusus (Opsional)"
                counter={`${slug.length}/${FORM_LIMITS.slug.max}`}
                hint={
                  slugStatus.state === "checking"
                    ? "Mengecek keamanan & ketersediaan link..."
                    : slugStatus.state === "error"
                    ? slugStatus.message
                    : slugStatus.state === "ok"
                    ? `Aman & tersedia: .../katalog/${slugStatus.normalized}`
                    : "Bukan link web luar. Alamat katalog Anda di aplikasi ini (.../katalog/nama-toko). Kosong = otomatis."
                }
                hintTone={
                  slugStatus.state === "error"
                    ? "error"
                    : slugStatus.state === "ok"
                    ? "success"
                    : "normal"
                }
              >
                <div className="flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden focus-within:border-slate-500 focus-within:ring-2 focus-within:ring-slate-900/10">
                  <span className="px-2.5 py-2.5 text-xs font-mono text-slate-500 bg-slate-50 border-r border-slate-200 shrink-0">
                    /katalog/
                  </span>
                  <input
                    value={slug}
                    maxLength={FORM_LIMITS.slug.max}
                    onChange={(e) => {
                      markDirty();
                      setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                    }}
                    placeholder="warung-bu-rina"
                    className="w-full px-2.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none bg-transparent min-w-0"
                  />
                </div>
              </Field>

              <Field label="Bahasa Katalog">
                <div className="relative">
                  <select
                    value={language}
                    onChange={(e) => {
                      markDirty();
                      setLanguage(e.target.value as "id" | "en");
                    }}
                    className={`${inputCls} appearance-none pr-9`}
                  >
                    <option value="id">Bahasa Indonesia</option>
                    <option value="en">English (Inggris)</option>
                  </select>
                  <Globe className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </Field>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <Field label="Logo Usaha (Opsional, PNG/JPG/WEBP maks 1MB)">
                <LogoInput
                  value={logoUrl}
                  onChange={(url) => {
                    markDirty();
                    setLogoUrl(url || "");
                  }}
                  onError={(msg) => setError(msg)}
                />
              </Field>
            </div>

            {/* Appearance Mode, Visual Color Picker & Layout Style */}
            <div className="mt-5 border-t border-slate-100 pt-5 space-y-5">
              {/* Light / Dark Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Suasana Tampilan Katalog
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Pilih latar terang yang bersih atau gelap yang elegan
                  </p>
                </div>
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      markDirty();
                      setAppearanceMode("light");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      appearanceMode === "light"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" />
                    Terang
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      markDirty();
                      setAppearanceMode("dark");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      appearanceMode === "dark"
                        ? "bg-slate-900 text-white shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" />
                    Gelap
                  </button>
                </div>
              </div>

              {/* Visual Color Picker (no hex input!) */}
              <div>
                <p className="text-xs font-semibold text-slate-800 mb-1">
                  Warna Utama Katalog
                </p>
                <p className="text-[11px] text-slate-500 mb-2.5">
                  Pilih salah satu warna favorit atau klik &ldquo;Warna Bebas&rdquo; untuk memilih langsung dari palet.
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {COLOR_PRESETS.map((preset) => {
                    const active = customColor.toLowerCase() === preset.hex.toLowerCase();
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        title={preset.label}
                        aria-label={preset.label}
                        onClick={() => {
                          markDirty();
                          setTheme("custom");
                          setCustomColor(preset.hex);
                        }}
                        style={{ backgroundColor: preset.hex }}
                        className={`h-9 w-9 rounded-full shadow-sm transition-transform hover:scale-110 grid place-items-center ${
                          active ? "ring-2 ring-offset-2 ring-slate-900 scale-105" : ""
                        }`}
                      >
                        {active && (
                          <Check
                            className="h-4 w-4"
                            strokeWidth={3}
                            style={{ color: palette.onPrimary }}
                          />
                        )}
                      </button>
                    );
                  })}

                  <label className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors">
                    <span
                      className="h-4 w-4 rounded-full border border-slate-300"
                      style={{ backgroundColor: customColor }}
                    />
                    <Palette className="h-3.5 w-3.5" />
                    <span>Warna Bebas</span>
                    <input
                      type="color"
                      value={customColor}
                      onChange={(e) => {
                        markDirty();
                        setTheme("custom");
                        setCustomColor(e.target.value);
                      }}
                      className="sr-only"
                    />
                  </label>
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  {palette.onPrimary === "#0f172a"
                    ? "Warna cukup terang — teks di tombol & header otomatis dibuat gelap agar tetap mudah dibaca."
                    : "Warna cukup gelap — teks di tombol & header otomatis dibuat putih agar tetap jelas."}
                </p>
              </div>

              {/* 4 Layout Style Selector */}
              <div>
                <p className="text-xs font-semibold text-slate-800 mb-1">
                  Gaya Layout Katalog
                </p>
                <p className="text-[11px] text-slate-500 mb-2.5">
                  Kami otomatis merekomendasikan layout terbaik untuk jenis usaha Anda, tapi Anda bebas menggantinya.
                </p>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {LAYOUT_OPTIONS.map((opt) => {
                    const active = layoutStyle === opt.key;
                    const isRec = recommendedLayout === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          markDirty();
                          setLayoutStyle(opt.key);
                          setLayoutManuallyPicked(true);
                        }}
                        className={`text-left rounded-xl border-2 p-3 transition-all ${
                          active
                            ? "border-slate-900 bg-slate-50 shadow-sm"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {opt.emoji} {opt.label}
                          </span>
                          {isRec && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                              Saran
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-slate-600 leading-snug">
                          {opt.desc}
                        </p>
                        <p className="mt-1 text-[10px] font-medium text-slate-400">
                          Cocok untuk: {opt.recommendedFor}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Items */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900">
                Daftar Item ({items.length}/{FORM_LIMITS.itemsPerCatalog.max})
              </h2>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Item
              </button>
            </div>

            <datalist id="category-suggestions">
              {uniqueCategories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>

            <div className="space-y-4">
              {items.map((it, i) => {
                const priceNum = Number(it.price || 0);
                const compareNum = Number(it.compare_at_price || 0);
                const compareWarn = Boolean(it.compare_at_price && compareNum <= priceNum);

                return (
                  <div
                    key={it.id ?? `new-${i}`}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold text-slate-600">
                        Item #{i + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveItem(i, -1)}
                          disabled={i === 0}
                          title="Geser ke atas"
                          aria-label="Geser ke atas"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(i, 1)}
                          disabled={i === items.length - 1}
                          title="Geser ke bawah"
                          aria-label="Geser ke bawah"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateItem(i)}
                          title="Duplikat item"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Duplikat</span>
                        </button>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItem(i)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3">
                      <Field
                        label="Nama item"
                        required
                        counter={`${it.name.length}/${FORM_LIMITS.itemName.max}`}
                      >
                        <input
                          value={it.name}
                          maxLength={FORM_LIMITS.itemName.max}
                          onChange={(e) => updateItem(i, { name: e.target.value })}
                          placeholder="Nasi Goreng Spesial"
                          className={inputCls}
                        />
                      </Field>
                      <Field
                        label="Harga jual (Rp)"
                        required
                        hint={
                          it.price ? `Tampil: Rp ${formatPrice(it.price)}` : "Maks. 9 digit angka"
                        }
                      >
                        <input
                          value={it.price}
                          maxLength={FORM_LIMITS.itemPrice.maxDigits}
                          onChange={(e) =>
                            updateItem(i, {
                              price: e.target.value
                                .replace(/[^0-9]/g, "")
                                .slice(0, FORM_LIMITS.itemPrice.maxDigits),
                            })
                          }
                          placeholder="18000"
                          inputMode="numeric"
                          className={inputCls}
                        />
                      </Field>
                      <Field
                        label="Harga coret / promo (Rp)"
                        hint={
                          compareWarn
                            ? "Harus lebih besar dari harga jual"
                            : it.compare_at_price
                            ? `Tampil coret: Rp ${formatPrice(it.compare_at_price)}`
                            : "Opsional (kosongkan jika bukan promo)"
                        }
                        hintTone={compareWarn ? "error" : "normal"}
                      >
                        <input
                          value={it.compare_at_price}
                          maxLength={FORM_LIMITS.itemPrice.maxDigits}
                          onChange={(e) =>
                            updateItem(i, {
                              compare_at_price: e.target.value
                                .replace(/[^0-9]/g, "")
                                .slice(0, FORM_LIMITS.itemPrice.maxDigits),
                            })
                          }
                          placeholder="25000"
                          inputMode="numeric"
                          className={`${inputCls} ${compareWarn ? "border-amber-400" : ""}`}
                        />
                      </Field>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3 mt-3">
                      <Field
                        label="Kategori"
                        counter={`${it.category.length}/${FORM_LIMITS.itemCategory.max}`}
                      >
                        <input
                          list="category-suggestions"
                          value={it.category}
                          maxLength={FORM_LIMITS.itemCategory.max}
                          onChange={(e) =>
                            updateItem(i, { category: e.target.value })
                          }
                          placeholder="Makanan Berat"
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Stok Produk">
                        <select
                          value={it.status}
                          onChange={(e) =>
                            updateItem(i, { status: e.target.value as ItemStatus })
                          }
                          className={inputCls}
                        >
                          <option value="available">Tersedia</option>
                          <option value="sold_out">Habis</option>
                        </select>
                      </Field>
                      <Field label="Label Sorotan">
                        <select
                          value={it.badge}
                          onChange={(e) =>
                            updateItem(i, { badge: e.target.value as ItemBadge })
                          }
                          className={inputCls}
                        >
                          <option value="none">Biasa (Tanpa Label)</option>
                          <option value="best_seller">Paling Laris (Best Seller)</option>
                          <option value="new">Produk Baru</option>
                          <option value="promo">Sedang Promo</option>
                        </select>
                      </Field>
                    </div>

                    <div className="mt-3">
                      <Field
                        label="Deskripsi singkat (opsional)"
                        counter={`${it.description.length}/${FORM_LIMITS.itemDescription.max}`}
                      >
                        <textarea
                          value={it.description}
                          maxLength={FORM_LIMITS.itemDescription.max}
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
                      <Field label="Foto produk (opsional, PNG/JPG/WEBP maks 1.5MB)">
                        <PhotoInput
                          value={it.photo}
                          onChange={(f) => handlePhoto(i, f)}
                        />
                      </Field>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={addItem}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-3 text-sm font-semibold text-slate-600 hover:border-slate-400 hover:text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Tambah Item Baru
            </button>
          </section>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Preview column */}
        <div className="lg:sticky lg:top-24 self-start min-w-0">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-slate-600" />
                <span className="text-xs font-bold text-slate-700">
                  Preview Live
                </span>
              </div>
              <div className="flex rounded-lg border border-slate-200 overflow-hidden">
                <button
                  type="button"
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
                  type="button"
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
                className={`rounded-[2rem] border-[6px] border-slate-900 bg-slate-900 overflow-hidden shadow-2xl w-full ${
                  previewMode === "phone" ? "max-w-[290px]" : "max-w-[360px]"
                }`}
              >
                <div className="h-5 bg-slate-900 flex justify-center items-end pb-1">
                  <div className="h-1 w-12 rounded-full bg-slate-700" />
                </div>
                <div
                  className="h-[480px] overflow-y-auto overflow-x-hidden transition-colors"
                  style={{ backgroundColor: palette.pageBg, color: palette.text }}
                >
                  <div className="p-3.5 pb-2">
                    <div
                      className="rounded-2xl px-4 py-4 text-center shadow-sm transition-colors"
                      style={{
                        backgroundColor: palette.primary,
                        color: palette.onPrimary,
                      }}
                    >
                      <div className="mx-auto h-12 w-12 rounded-2xl bg-white/20 grid place-items-center shadow-sm overflow-hidden">
                        {logoUrl ? (
                          <img
                            src={logoUrl}
                            alt="Logo"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <BizIcon className="h-6 w-6" />
                        )}
                      </div>
                      <h3 className="mt-2 text-base font-bold leading-snug break-words [overflow-wrap:anywhere]">
                        {businessName || "Nama Usaha"}
                      </h3>
                      <p className="text-[11px] mt-0.5 leading-snug opacity-85 break-words [overflow-wrap:anywhere]">
                        {description || bizType.label}
                      </p>
                    </div>
                  </div>
                  <div className="px-3.5 pb-5 space-y-4">
                    {grouped.length === 0 && (
                      <div
                        className="text-center py-10 text-xs"
                        style={{ color: palette.mutedText }}
                      >
                        Item akan tampil di sini
                      </div>
                    )}
                    {grouped.map(([cat, list]) => (
                      <div key={cat} className="min-w-0">
                        <div
                          className="text-[11px] font-bold uppercase tracking-wide mb-2 px-1 break-words [overflow-wrap:anywhere]"
                          style={{ color: palette.accentText }}
                        >
                          {cat}
                        </div>
                        <div
                          className={
                            layoutStyle === "visual_grid"
                              ? "grid grid-cols-2 gap-2"
                              : layoutStyle === "price_list"
                              ? "space-y-1.5"
                              : "space-y-2.5"
                          }
                        >
                          {list.map((it, idx) => (
                            <PreviewItem
                              key={idx}
                              item={it}
                              palette={palette}
                              layoutStyle={layoutStyle}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-slate-500">
              Tampilan HP pelanggan saat scan QR
            </p>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0 hidden sm:block">
            {valid ? (
              <p className="text-xs font-semibold text-emerald-700">
                Siap disimpan ({items.filter((it) => it.name.trim()).length} item)
              </p>
            ) : (
              <p className="text-xs font-medium text-slate-600 truncate">
                {businessNameTooShort
                  ? "Isi nama usaha minimal 2 karakter"
                  : waInvalid
                  ? "Periksa format nomor WhatsApp"
                  : slugInvalid
                  ? "Periksa format link khusus"
                  : "Isi minimal 1 item lengkap dengan harga"}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 ml-auto w-full sm:w-auto">
            <button
              type="button"
              onClick={handleLeave}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={publish}
              disabled={!valid || submitting}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
          </div>
        </div>
      </div>

      {/* Off-screen printable A4 content for html2pdf */}
      <div className="fixed -left-[9999px] top-0 pointer-events-none" aria-hidden="true">
        <div
          id="pdf-content"
          className="p-8 bg-white text-slate-800 font-sans"
          style={{ width: "210mm" }}
        >
          <div className="text-center pb-6 border-b-2 border-slate-200">
            <h1 className="text-3xl font-bold break-words">{businessName || "Nama Usaha"}</h1>
            <p className="text-sm text-slate-500 mt-1">
              {description || bizType.label}
            </p>
            {address && <p className="text-xs text-slate-500 mt-1">{address}</p>}
            {normalizedWA && (
              <p className="text-xs text-slate-400 mt-0.5">
                WhatsApp: +{normalizedWA}
              </p>
            )}
          </div>
          <div className="mt-8 space-y-6">
            {grouped.map(([cat, list]) => (
              <div key={cat} style={{ pageBreakInside: "avoid" }}>
                <h2 className="text-lg font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-1 mb-3">
                  {cat}
                </h2>
                <div className="space-y-3">
                  {list.map((it, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-start gap-4 py-2 border-b border-slate-100 last:border-0"
                    >
                      <div className="flex gap-3 min-w-0">
                        {it.photo && (
                          <img
                            src={it.photo}
                            alt={it.name}
                            className="h-12 w-12 rounded object-cover shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-slate-800 break-words">
                            {it.name}
                          </h3>
                          {it.description && (
                            <p className="text-xs text-slate-500 mt-0.5 break-words">
                              {it.description}
                            </p>
                          )}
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
    </div>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-900/10 outline-none transition-all";

function Field({
  label,
  required,
  counter,
  hint,
  hintTone = "normal",
  children,
}: {
  label: string;
  required?: boolean;
  counter?: string;
  hint?: string;
  hintTone?: "normal" | "error" | "success";
  children: React.ReactNode;
}) {
  return (
    <label className="block min-w-0">
      <span className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 mb-1.5">
        <span>
          {label}
          {required && <span className="text-rose-600"> *</span>}
        </span>
        {counter && (
          <span className="text-[11px] font-medium text-slate-500 shrink-0 tabular-nums">
            {counter}
          </span>
        )}
      </span>
      {children}
      {hint && (
        <span
          className={`block mt-1 text-[11px] leading-snug ${
            hintTone === "error"
              ? "text-rose-600 font-semibold"
              : hintTone === "success"
              ? "text-emerald-700 font-semibold"
              : "text-slate-500"
          }`}
        >
          {hint}
        </span>
      )}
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
    <div className="flex items-center flex-wrap gap-3">
      <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
        <ImagePlus className="h-4 w-4" />
        {value ? "Ganti Foto" : "Unggah Foto"}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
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
            className="text-xs text-rose-600 hover:underline font-semibold"
          >
            Hapus
          </button>
        </div>
      ) : (
        <span className="text-xs text-slate-500">PNG/JPG/WEBP, maks 1.5MB</span>
      )}
    </div>
  );
}

function PreviewItem({
  item,
  palette,
  layoutStyle,
}: {
  item: BuilderItem;
  palette: ReturnType<typeof resolveCatalogPalette>;
  layoutStyle: LayoutStyle;
}) {
  const isSoldOut = item.status === "sold_out";
  const hasPromo =
    Boolean(item.compare_at_price) &&
    Number(item.compare_at_price) > Number(item.price || 0);
  const badgeLabel =
    item.badge === "best_seller"
      ? "Laris"
      : item.badge === "new"
      ? "Baru"
      : item.badge === "promo"
      ? "Promo"
      : "";

  if (layoutStyle === "visual_grid") {
    return (
      <div
        className={`rounded-xl overflow-hidden border shadow-sm min-w-0 ${
          isSoldOut ? "opacity-55" : ""
        }`}
        style={{ backgroundColor: palette.cardBg, borderColor: palette.cardBorder }}
      >
        <div
          className="h-20 relative grid place-items-center overflow-hidden"
          style={{ backgroundColor: palette.softBg }}
        >
          {item.photo ? (
            <img src={item.photo} alt={item.name} className="h-full w-full object-cover" />
          ) : (
            <UtensilsCrossed className="h-5 w-5 opacity-40" />
          )}
          {badgeLabel && (
            <span
              className="absolute top-1 right-1 text-[8px] font-bold px-1.5 py-0.5 rounded-full"
              style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
            >
              {badgeLabel}
            </span>
          )}
        </div>
        <div className="p-2">
          <p className="text-[11px] font-bold leading-tight line-clamp-2 break-words [overflow-wrap:anywhere]">
            {item.name || "Nama item"}
          </p>
          <p className="mt-1 text-[11px] font-extrabold" style={{ color: palette.accentText }}>
            {item.price ? `Rp ${formatPrice(item.price)}` : "Rp -"}
          </p>
        </div>
      </div>
    );
  }

  if (layoutStyle === "boutique") {
    return (
      <div
        className={`rounded-2xl overflow-hidden border shadow-sm min-w-0 ${
          isSoldOut ? "opacity-55" : ""
        }`}
        style={{ backgroundColor: palette.cardBg, borderColor: palette.cardBorder }}
      >
        <div
          className="h-24 relative grid place-items-center overflow-hidden"
          style={{ backgroundColor: palette.softBg }}
        >
          {item.photo ? (
            <img src={item.photo} alt={item.name} className="h-full w-full object-cover" />
          ) : (
            <UtensilsCrossed className="h-6 w-6 opacity-40" />
          )}
          {badgeLabel && (
            <span
              className="absolute top-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
            >
              {badgeLabel}
            </span>
          )}
        </div>
        <div className="p-2.5 text-center">
          <p className="text-xs font-bold break-words [overflow-wrap:anywhere]">
            {item.name || "Nama item"}
          </p>
          {item.description && (
            <p
              className="mt-0.5 text-[10px] line-clamp-2 break-words [overflow-wrap:anywhere]"
              style={{ color: palette.mutedText }}
            >
              {item.description}
            </p>
          )}
          <span
            className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
            style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
          >
            {item.price ? `Rp ${formatPrice(item.price)}` : "Rp -"}
          </span>
        </div>
      </div>
    );
  }

  if (layoutStyle === "price_list") {
    return (
      <div
        className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-2 min-w-0 ${
          isSoldOut ? "opacity-55" : ""
        }`}
        style={{ backgroundColor: palette.cardBg, borderColor: palette.cardBorder }}
      >
        <div className="min-w-0">
          <p className="text-xs font-bold break-words [overflow-wrap:anywhere]">
            {item.name || "Nama layanan"}
          </p>
          {item.description && (
            <p
              className="text-[10px] line-clamp-1 break-words [overflow-wrap:anywhere]"
              style={{ color: palette.mutedText }}
            >
              {item.description}
            </p>
          )}
        </div>
        <span
          className="text-xs font-extrabold whitespace-nowrap shrink-0"
          style={{ color: palette.accentText }}
        >
          {item.price ? `Rp ${formatPrice(item.price)}` : "Rp -"}
        </span>
      </div>
    );
  }

  // Default: menu_list
  return (
    <div
      className={`flex gap-2.5 rounded-xl p-2.5 shadow-sm border transition-opacity relative overflow-hidden min-w-0 ${
        isSoldOut ? "opacity-55" : ""
      }`}
      style={{ backgroundColor: palette.cardBg, borderColor: palette.cardBorder }}
    >
      {badgeLabel && (
        <span
          className="absolute top-0 right-0 text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-bl-lg"
          style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
        >
          {badgeLabel}
        </span>
      )}

      {item.photo ? (
        <img
          src={item.photo}
          alt={item.name}
          className="h-12 w-12 rounded-lg object-cover shrink-0"
        />
      ) : (
        <div
          className="h-12 w-12 rounded-lg grid place-items-center shrink-0"
          style={{ backgroundColor: palette.softBg }}
        >
          <UtensilsCrossed className="h-5 w-5 opacity-40" />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold leading-tight break-words [overflow-wrap:anywhere] pr-9">
          {item.name || "Nama item"}
        </p>
        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-bold" style={{ color: palette.accentText }}>
            {item.price ? `Rp ${formatPrice(item.price)}` : "Rp -"}
          </span>
          {hasPromo && (
            <span className="text-[10px] opacity-60 line-through">
              Rp {formatPrice(item.compare_at_price)}
            </span>
          )}
        </div>
        {item.description && (
          <p
            className="mt-0.5 text-[10px] leading-snug line-clamp-2 break-words [overflow-wrap:anywhere]"
            style={{ color: palette.mutedText }}
          >
            {item.description}
          </p>
        )}
        {isSoldOut && (
          <span className="inline-block mt-1 text-[9px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">
            Habis
          </span>
        )}
      </div>
    </div>
  );
}

function LogoInput({
  value,
  onChange,
  onError,
}: {
  value: string;
  onChange: (url: string | undefined) => void;
  onError: (msg: string) => void;
}) {
  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      onError("Format logo harus PNG, JPG, atau WEBP (tidak mendukung SVG/GIF).");
      return;
    }
    if (file.size > FORM_LIMITS.logoBytes) {
      onError("Ukuran logo maksimal 1MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex items-center flex-wrap gap-3">
      <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
        <ImagePlus className="h-4 w-4" />
        {value ? "Ganti Logo" : "Unggah Logo"}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </label>
      {value ? (
        <div className="flex items-center gap-2">
          <img
            src={value}
            alt="logo preview"
            className="h-10 w-10 rounded-lg object-cover border border-slate-200 bg-slate-50"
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
        <span className="text-xs text-slate-500">
          PNG/JPG/WEBP, maks 1MB (ditampilkan di tengah QR)
        </span>
      )}
    </div>
  );
}
