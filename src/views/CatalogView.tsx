"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import Link from "next/link";
import { QRCodeCanvas } from "qrcode.react";
import {
  ArrowLeft,
  QrCode,
  Download,
  Copy,
  Check,
  Share2,
  Store,
  MessageCircle,
  Globe,
  Plus,
  Minus,
  ShoppingBag,
  X,
  Trash2,
  Search,
  MapPin,
} from "lucide-react";
import type { Catalog, CatalogItem, ItemBadge, LayoutStyle } from "@/lib/types";
import { resolveCatalogPalette, type ResolvedPalette } from "@/lib/themes";
import { getBusinessType } from "@/lib/businessTypes";
import { formatPrice } from "@/lib/format";
import { FORM_LIMITS } from "@/lib/formRules";

type Props = {
  catalog: Catalog;
  isOwner: boolean;
  isAuthenticated: boolean;
  tableLabel?: string | null;
};

const i18n = {
  id: {
    back: "Kembali",
    showQR: "Tampilkan QR",
    hideQR: "Sembunyikan QR",
    newCatalog: "Katalog Baru",
    soldOut: "Habis",
    noItems: "Belum ada item di katalog ini.",
    noMatch: "Tidak ada item yang cocok dengan pencarian.",
    searchPlaceholder: "Cari produk atau menu...",
    all: "Semua",
    wantCatalog: "Ingin punya katalog digital seperti ini?",
    createFree: "Buat Katalogmu — Gratis!",
    poweredBy: "Dibuat dengan QR Catalog Maker",
    best_seller: "Best Seller",
    new: "Baru",
    promo: "Promo",
    copied: "Tersalin!",
    copyLink: "Copy Link",
    share: "Bagikan",
    downloadQR: "Download QR",
    tips: "Tempel QR code di meja, etalase, atau brosur usahamu. Pelanggan tinggal scan untuk melihat katalog.",
    qrManager: "QR Manager",
    successPublish: "Katalog Aktif",
    previewTitle: "Tampilan Pelanggan",
    addToCart: "Tambah",
    myCart: "Keranjang",
    itemsCount: "item",
    clearCart: "Kosongkan",
    sendWA: "Kirim Pesanan via WhatsApp",
    total: "Total",
    currency: "Rp",
    table: "Meja",
    customerNamePlaceholder: "Nama Anda (opsional)",
    orderNotePlaceholder: "Catatan (mis: tidak pedas, tanpa es)...",
    checkoutMessage:
      "Halo, saya mau pesan dari *{businessName}*{tableLine}{customerLine}:\n{items}{noteLine}\n*Total*: {totalPrice}",
  },
  en: {
    back: "Back",
    showQR: "Show QR",
    hideQR: "Hide QR",
    newCatalog: "New Catalog",
    soldOut: "Sold Out",
    noItems: "No items in this catalog yet.",
    noMatch: "No items match your search.",
    searchPlaceholder: "Search products or menu...",
    all: "All",
    wantCatalog: "Want a digital catalog like this?",
    createFree: "Create Your Catalog — Free!",
    poweredBy: "Powered by QR Catalog Maker",
    best_seller: "Best Seller",
    new: "New",
    promo: "Promo",
    copied: "Copied!",
    copyLink: "Copy Link",
    share: "Share",
    downloadQR: "Download QR",
    tips: "Place this QR code on tables, displays, or brochures. Customers scan it to view your catalog.",
    qrManager: "QR Manager",
    successPublish: "Catalog Live",
    previewTitle: "Customer View",
    addToCart: "Add",
    myCart: "Cart",
    itemsCount: "items",
    clearCart: "Clear Cart",
    sendWA: "Send Order via WhatsApp",
    total: "Total",
    currency: "Rp",
    table: "Table",
    customerNamePlaceholder: "Your name (optional)",
    orderNotePlaceholder: "Note (e.g. less spicy, no ice)...",
    checkoutMessage:
      "Hello, I'd like to order from *{businessName}*{tableLine}{customerLine}:\n{items}{noteLine}\n*Total*: {totalPrice}",
  },
};

export function CatalogView({
  catalog,
  isOwner,
  isAuthenticated,
  tableLabel,
}: Props) {
  const palette = useMemo(
    () =>
      resolveCatalogPalette(
        catalog.theme_color,
        catalog.custom_color,
        catalog.appearance_mode
      ),
    [catalog.theme_color, catalog.custom_color, catalog.appearance_mode]
  );
  const layoutStyle: LayoutStyle = catalog.layout_style || "menu_list";
  const bizType = getBusinessType(catalog.business_type);
  const isDark = palette.isDark;

  const qrRef = useRef<HTMLDivElement>(null);
  const viewLogged = useRef(false);
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(isOwner);
  const [lang, setLang] = useState<"id" | "en">(catalog.language === "en" ? "en" : "id");
  const [searchQuery, setSearchQuery] = useState("");
  const [badgeFilter, setBadgeFilter] = useState<"all" | Exclude<ItemBadge, "none">>("all");
  const [publicUrl, setPublicUrl] = useState("");

  // Cart state
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [orderNote, setOrderNote] = useState("");

  const t = i18n[lang];

  useEffect(() => {
    setPublicUrl(`${window.location.origin}/katalog/${catalog.slug}`);
  }, [catalog.slug]);

  // Log visit analytics once on mount
  useEffect(() => {
    if (viewLogged.current) return;
    viewLogged.current = true;
    fetch(`/api/public/catalogs/${encodeURIComponent(catalog.slug)}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ table_label: tableLabel || null }),
    }).catch(() => {});
  }, [catalog.slug, tableLabel]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (catalog.items ?? []).filter((it) => {
      if (badgeFilter !== "all" && it.badge !== badgeFilter) return false;
      if (!q) return true;
      return (
        it.name.toLowerCase().includes(q) ||
        (it.description || "").toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q)
      );
    });
  }, [catalog.items, searchQuery, badgeFilter]);

  const grouped = useMemo(() => {
    const map = new Map<string, CatalogItem[]>();
    filteredItems.forEach((it) => {
      const cat = it.category?.trim() || "Lainnya";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(it);
    });
    return Array.from(map.entries()).filter(([, list]) => list.length > 0);
  }, [filteredItems]);

  const categories = useMemo(() => grouped.map(([cat]) => cat), [grouped]);
  const [activeCategory, setActiveCategory] = useState<string>("");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 160;
      for (const cat of categories) {
        const id = `category-${cat.toLowerCase().replace(/\s+/g, "-")}`;
        const el = document.getElementById(id);
        if (el) {
          if (scrollPos >= el.offsetTop && scrollPos < el.offsetTop + el.offsetHeight) {
            setActiveCategory(cat);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [categories]);

  const scrollToCategory = (cat: string) => {
    const id = `category-${cat.toLowerCase().replace(/\s+/g, "-")}`;
    const el = document.getElementById(id);
    if (el) {
      const offset = 128;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
      setActiveCategory(cat);
    }
  };

  const addToCart = (itemId: string) => {
    setCart((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
  };

  const updateQty = (itemId: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[itemId] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: next };
    });
  };

  const clearCart = () => {
    setCart({});
    setIsCartOpen(false);
  };

  const cartDetails = useMemo(() => {
    let totalQty = 0;
    let totalPrice = 0;
    const itemsList: Array<{ item: CatalogItem; qty: number; subtotal: number }> = [];

    Object.entries(cart).forEach(([itemId, qty]) => {
      const item = (catalog.items ?? []).find((it) => it.id === itemId);
      if (item) {
        const subtotal = Number(item.price) * qty;
        totalQty += qty;
        totalPrice += subtotal;
        itemsList.push({ item, qty, subtotal });
      }
    });

    return { totalQty, totalPrice, itemsList };
  }, [cart, catalog.items]);

  const sendWhatsAppOrder = () => {
    if (!catalog.whatsapp_number || cartDetails.itemsList.length === 0) return;
    const cleanNumber = catalog.whatsapp_number.replace(/\+/g, "");

    const itemsText = cartDetails.itemsList
      .map(
        (it, idx) =>
          `${idx + 1}. *${it.item.name}* x${it.qty} - Rp ${formatPrice(it.subtotal)}`
      )
      .join("\n");

    const tableLine = tableLabel ? ` (${t.table} ${tableLabel})` : "";
    const customerLine = customerName.trim() ? `\nAtas nama: *${customerName.trim()}*` : "";
    const noteLine = orderNote.trim() ? `\nCatatan: ${orderNote.trim()}` : "";

    const message = t.checkoutMessage
      .replace("{businessName}", catalog.business_name)
      .replace("{tableLine}", tableLine)
      .replace("{customerLine}", customerLine)
      .replace("{items}", itemsText)
      .replace("{noteLine}", noteLine)
      .replace("{totalPrice}", `Rp ${formatPrice(cartDetails.totalPrice)}`);

    // Log order click event (best-effort)
    fetch(`/api/public/catalogs/${encodeURIComponent(catalog.slug)}/order-event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        total_amount: cartDetails.totalPrice,
        item_count: cartDetails.totalQty,
        table_label: tableLabel || null,
      }),
    }).catch(() => {});

    window.open(
      `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const downloadQR = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `qr-${catalog.slug}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Katalog ${catalog.business_name}`,
          text: `Lihat katalog ${catalog.business_name} di sini:`,
          url: publicUrl,
        });
      } catch {
        /* cancelled */
      }
    } else {
      copyLink();
    }
  };

  const backHref = isAuthenticated ? "/dashboard" : "/";
  const buildHref = isAuthenticated ? "/buat" : "/register";

  // ─────────────────────────────────────────────────
  // CUSTOMER VIEW
  // ─────────────────────────────────────────────────
  if (!showQR) {
    return (
      <div
        className="min-h-screen w-full overflow-x-clip transition-colors"
        style={{ backgroundColor: palette.pageBg, color: palette.text }}
      >
        <header
          className={`sticky top-0 z-30 backdrop-blur-md border-b ${
            isDark
              ? "bg-slate-950/85 border-slate-800"
              : "bg-white/80 border-slate-200/60"
          }`}
        >
          <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
            <Link
              href={backHref}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                isDark
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.back}</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === "id" ? "en" : "id"))}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  isDark
                    ? "bg-slate-900 border-slate-700 hover:bg-slate-800 text-slate-200"
                    : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span className="uppercase">{lang}</span>
              </button>

              {isOwner && (
                <button
                  type="button"
                  onClick={() => setShowQR(true)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors shadow-sm ${
                    isDark
                      ? "bg-slate-900 border-slate-700 hover:bg-slate-800 text-slate-200"
                      : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5" />
                  <span>{t.showQR}</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Sticky Category Tabs */}
        {categories.length > 0 && (
          <nav
            className={`sticky top-14 z-20 border-b overflow-x-auto scrollbar-none shadow-sm ${
              isDark
                ? "bg-slate-950/90 border-slate-800"
                : "bg-white/95 border-slate-100"
            }`}
          >
            <div className="max-w-2xl mx-auto px-4 py-2.5 flex gap-2 whitespace-nowrap">
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => scrollToCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                      isActive
                        ? "shadow-sm"
                        : isDark
                        ? "bg-slate-900 text-slate-400 hover:text-slate-200"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                    style={
                      isActive
                        ? { backgroundColor: palette.primary, color: palette.onPrimary }
                        : undefined
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        <main className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-24">
          {/* Shop Header */}
          <div
            className="rounded-2xl sm:rounded-3xl px-4 sm:px-6 py-8 sm:py-10 text-center shadow-xl mb-4 sm:mb-6 relative overflow-hidden"
            style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
          >
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />

            <div className="mx-auto h-16 w-16 rounded-2xl bg-white/20 backdrop-blur grid place-items-center shadow-lg overflow-hidden">
              {catalog.logo_url ? (
                <img
                  src={catalog.logo_url}
                  alt={catalog.business_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-3xl">{bizType.emoji}</span>
              )}
            </div>
            <h1 className="mt-3 sm:mt-4 text-2xl sm:text-4xl font-extrabold tracking-tight break-words [overflow-wrap:anywhere]">
              {catalog.business_name}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-white/85 font-medium break-words [overflow-wrap:anywhere]">
              {catalog.description || bizType.label}
            </p>
            {(catalog.address || tableLabel) && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] text-white/90">
                {catalog.address && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1">
                    <MapPin className="h-3 w-3" />
                    {catalog.address}
                  </span>
                )}
                {tableLabel && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/25 font-bold px-3 py-1">
                    {t.table} {tableLabel}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Search & Badge Filter */}
          {(catalog.items?.length ?? 0) > 0 && (
            <div className="mb-4 space-y-2.5">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  value={searchQuery}
                  maxLength={FORM_LIMITS.searchQuery.max}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className={`w-full rounded-xl border pl-10 pr-10 py-2.5 text-sm outline-none transition-all ${
                    isDark
                      ? "bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-emerald-500"
                      : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-slate-400"
                  }`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                {(["all", "best_seller", "promo", "new"] as const).map((key) => {
                  const active = badgeFilter === key;
                  const label = key === "all" ? t.all : t[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setBadgeFilter(key)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors shrink-0 ${
                        active
                          ? "border-transparent"
                          : isDark
                          ? "bg-slate-900 border-slate-700 text-slate-300"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                      style={
                        active
                          ? { backgroundColor: palette.primary, color: palette.onPrimary }
                          : undefined
                      }
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Items Container */}
          <div
            className="rounded-2xl sm:rounded-3xl shadow-lg border overflow-hidden"
            style={{ backgroundColor: palette.cardBg, borderColor: palette.cardBorder }}
          >
            <div className="px-4 sm:px-8 py-5 sm:py-7 space-y-8">
              {grouped.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-10">
                  {(catalog.items?.length ?? 0) === 0 ? t.noItems : t.noMatch}
                </p>
              ) : (
                grouped.map(([cat, list]) => (
                  <div
                    key={cat}
                    id={`category-${cat.toLowerCase().replace(/\s+/g, "-")}`}
                    className="scroll-mt-36"
                  >
                    <h2
                      className="text-xs sm:text-sm font-bold uppercase tracking-wider pb-2 border-b-2 mb-4 break-words [overflow-wrap:anywhere]"
                      style={{ color: palette.accentText, borderColor: palette.cardBorder }}
                    >
                      {cat}
                    </h2>
                    <div
                      className={
                        layoutStyle === "visual_grid"
                          ? "grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4"
                          : layoutStyle === "boutique"
                          ? "grid grid-cols-1 sm:grid-cols-2 gap-5"
                          : layoutStyle === "price_list"
                          ? "space-y-2.5"
                          : "grid grid-cols-1 sm:grid-cols-2 gap-4"
                      }
                    >
                      {list.map((it) => (
                        <CatalogItemCard
                          key={it.id}
                          item={it}
                          palette={palette}
                          layoutStyle={layoutStyle}
                          qty={cart[it.id] || 0}
                          onAdd={() => addToCart(it.id)}
                          onMinus={() => updateQty(it.id, -1)}
                          onPlus={() => updateQty(it.id, 1)}
                          whatsappNumber={catalog.whatsapp_number}
                          lang={lang}
                        />
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* CTA Footer */}
          <div
            className={`mt-6 sm:mt-8 rounded-2xl border backdrop-blur px-4 py-5 text-center shadow-sm ${
              isDark
                ? "bg-slate-900/70 border-slate-800"
                : "bg-white/80 border-slate-100"
            }`}
          >
            <p className="text-xs sm:text-sm font-medium">{t.wantCatalog}</p>
            <Link
              href={buildHref}
              className="mt-3 inline-flex items-center gap-2 rounded-xl px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-md transition-all hover:-translate-y-0.5"
              style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
            >
              <QrCode className="h-4 w-4" />
              {t.createFree}
            </Link>
            <p className="mt-3 text-[11px] text-slate-400">{t.poweredBy}</p>
          </div>
        </main>

        {/* Floating Cart Button */}
        {cartDetails.totalQty > 0 && (
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-5 py-3.5 shadow-2xl hover:scale-105 active:scale-95 transition-all"
            style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="text-sm font-bold">{t.myCart}</span>
            <span className="bg-white text-slate-900 text-xs font-extrabold h-5 min-w-[20px] px-1 rounded-full grid place-items-center">
              {cartDetails.totalQty}
            </span>
          </button>
        )}

        {/* Cart Drawer / Bottom Sheet */}
        {isCartOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-center items-end sm:items-center p-0 sm:p-4">
            <div className="absolute inset-0" onClick={() => setIsCartOpen(false)} />
            <div
              className={`w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-slideUp relative z-10 flex flex-col max-h-[88vh] sm:max-h-[82vh] ${
                isDark
                  ? "bg-slate-900 text-white border border-slate-800"
                  : "bg-white text-slate-900"
              }`}
            >
              <div
                className={`flex items-center justify-between pb-4 border-b ${
                  isDark ? "border-slate-800" : "border-slate-100"
                }`}
              >
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5" style={{ color: palette.accentText }} />
                  <h3 className="font-bold text-base">{t.myCart}</h3>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      isDark ? "bg-slate-800" : "bg-slate-100"
                    }`}
                  >
                    {cartDetails.totalQty} {t.itemsCount}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className={`p-1 rounded-lg transition-colors ${
                    isDark ? "hover:bg-slate-800" : "hover:bg-slate-100"
                  }`}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
                {cartDetails.itemsList.map(({ item, qty, subtotal }) => (
                  <div
                    key={item.id}
                    className={`flex justify-between items-center gap-3 border-b pb-3 last:border-0 last:pb-0 ${
                      isDark ? "border-slate-800/70" : "border-slate-100"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold truncate">{item.name}</h4>
                      <p className="text-xs text-slate-400">
                        {t.currency} {formatPrice(item.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex items-center rounded-lg border overflow-hidden ${
                          isDark ? "border-slate-700" : "border-slate-200"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          className={`px-2 py-1 ${
                            isDark ? "hover:bg-slate-800" : "hover:bg-slate-100"
                          }`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-bold px-2">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          className={`px-2 py-1 ${
                            isDark ? "hover:bg-slate-800" : "hover:bg-slate-100"
                          }`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-xs font-bold w-20 text-right whitespace-nowrap">
                        {t.currency} {formatPrice(subtotal)}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Customer name & note */}
                <div className="pt-2 space-y-2">
                  <input
                    value={customerName}
                    maxLength={FORM_LIMITS.customerName.max}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.customerNamePlaceholder}
                    className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${
                      isDark
                        ? "bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-500"
                        : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400"
                    }`}
                  />
                  <textarea
                    value={orderNote}
                    maxLength={FORM_LIMITS.orderNote.max}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder={t.orderNotePlaceholder}
                    rows={2}
                    className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none resize-none ${
                      isDark
                        ? "bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-500"
                        : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400"
                    }`}
                  />
                </div>
              </div>

              <div
                className={`pt-4 border-t space-y-4 ${
                  isDark ? "border-slate-800" : "border-slate-100"
                }`}
              >
                <div className="flex justify-between items-center text-sm">
                  <span className="font-semibold text-slate-500">{t.total}</span>
                  <span className="text-lg font-extrabold" style={{ color: palette.accentText }}>
                    {t.currency} {formatPrice(cartDetails.totalPrice)}
                  </span>
                </div>

                <div className="grid grid-cols-[auto_1fr] gap-2">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="p-3.5 rounded-xl border border-rose-200 hover:bg-rose-50 hover:border-rose-300 text-rose-600 transition-colors"
                    title={t.clearCart}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={sendWhatsAppOrder}
                    disabled={!catalog.whatsapp_number}
                    className="flex items-center justify-center gap-2 rounded-xl p-3.5 text-sm font-semibold transition-all shadow-md disabled:opacity-50"
                    style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{t.sendWA}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────────
  // OWNER VIEW — QR MANAGER
  // ─────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen w-full overflow-x-clip transition-colors"
      style={{ backgroundColor: palette.pageBg, color: palette.text }}
    >
      <header
        className={`sticky top-0 z-30 backdrop-blur-md border-b ${
          isDark
            ? "bg-slate-950/85 border-slate-800"
            : "bg-white/80 border-slate-200/60"
        }`}
      >
        <div className="max-w-5xl mx-auto px-3 sm:px-8 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href={backHref}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                isDark
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>{t.back}</span>
            </Link>
            <button
              type="button"
              onClick={() => setShowQR(false)}
              className={`inline-flex items-center gap-1 text-xs transition-colors border-l pl-2 sm:pl-3 shrink-0 ${
                isDark
                  ? "border-slate-700 text-slate-400 hover:text-white"
                  : "border-slate-200 text-slate-500 hover:text-slate-800"
              }`}
            >
              {t.hideQR}
            </button>
          </div>
          <Link
            href={buildHref}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>{t.newCatalog}</span>
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-8 py-4 sm:py-8">
        <section
          className={`rounded-2xl sm:rounded-3xl shadow-xl border p-4 sm:p-8 mb-6 sm:mb-8 min-w-0 ${
            isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-6">
            <div className="flex items-center gap-2">
              <div
                className="h-8 w-8 rounded-lg grid place-items-center shrink-0"
                style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
              >
                <QrCode className="h-4 w-4" />
              </div>
              <h2 className="font-bold text-sm sm:text-base">{t.qrManager}</h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-1 text-[11px] font-semibold">
              <Check className="h-3 w-3" strokeWidth={3} />
              {t.successPublish}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-4 sm:gap-6 items-start min-w-0">
            <div className="flex justify-center shrink-0">
              <div
                ref={qrRef}
                className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-inner"
              >
                <QRCodeCanvas
                  value={publicUrl || `https://example.com/katalog/${catalog.slug}`}
                  size={180}
                  level="H"
                  includeMargin={false}
                  fgColor={palette.qrColor}
                  bgColor="#ffffff"
                  imageSettings={
                    catalog.logo_url
                      ? {
                          src: catalog.logo_url,
                          height: 38,
                          width: 38,
                          excavate: true,
                        }
                      : undefined
                  }
                />
              </div>
            </div>

            <div className="min-w-0 w-full">
              <h1 className="text-lg sm:text-xl font-bold break-words">
                {catalog.business_name}
              </h1>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                {bizType.label}
              </p>

              <div
                className={`mt-3 sm:mt-4 flex items-center gap-2 rounded-xl border px-3 py-2 min-w-0 w-full ${
                  isDark
                    ? "bg-slate-950 border-slate-800"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <span
                  className={`text-[11px] sm:text-xs truncate min-w-0 block w-full font-mono select-all ${
                    isDark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {publicUrl || `/katalog/${catalog.slug}`}
                </span>
              </div>

              <div className="mt-3 sm:mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={downloadQR}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{t.downloadQR}</span>
                </button>
                <button
                  type="button"
                  onClick={copyLink}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isDark
                      ? "bg-slate-900 border-slate-700 hover:bg-slate-800 text-slate-200"
                      : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t.copyLink}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={share}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isDark
                      ? "bg-slate-900 border-slate-700 hover:bg-slate-800 text-slate-200"
                      : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>{t.share}</span>
                </button>
              </div>

              <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">
                {t.tips}
              </p>
            </div>
          </div>
        </section>

        <div className="mb-6 flex items-center gap-2">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] text-slate-400 font-bold px-1 text-center uppercase tracking-wider">
            {t.previewTitle}
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <section
          className="rounded-2xl sm:rounded-3xl shadow-lg border overflow-hidden min-w-0"
          style={{ backgroundColor: palette.cardBg, borderColor: palette.cardBorder }}
        >
          <div
            className="px-4 sm:px-10 py-8 sm:py-10 text-center relative overflow-hidden"
            style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
          >
            <div className="mx-auto h-16 w-16 rounded-2xl bg-white/20 backdrop-blur grid place-items-center shadow-lg overflow-hidden">
              {catalog.logo_url ? (
                <img
                  src={catalog.logo_url}
                  alt={catalog.business_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-3xl">{bizType.emoji}</span>
              )}
            </div>
            <h2 className="mt-3 sm:mt-4 text-xl sm:text-3xl font-extrabold tracking-tight break-words [overflow-wrap:anywhere]">
              {catalog.business_name}
            </h2>
            <p className="mt-1 text-xs sm:text-sm opacity-85 font-medium break-words [overflow-wrap:anywhere]">
              {catalog.description || bizType.label}
            </p>
          </div>

          <div className="px-4 sm:px-10 py-6 sm:py-8 space-y-8">
            {grouped.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-10">{t.noItems}</p>
            ) : (
              grouped.map(([cat, list]) => (
                <div key={cat}>
                  <h3
                    className="text-xs sm:text-sm font-bold uppercase tracking-wide pb-2 border-b-2 mb-4 break-words [overflow-wrap:anywhere]"
                    style={{ color: palette.accentText, borderColor: palette.cardBorder }}
                  >
                    {cat}
                  </h3>
                  <div
                    className={
                      layoutStyle === "visual_grid"
                        ? "grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4"
                        : layoutStyle === "boutique"
                        ? "grid grid-cols-1 sm:grid-cols-2 gap-5"
                        : layoutStyle === "price_list"
                        ? "space-y-2.5"
                        : "grid grid-cols-1 sm:grid-cols-2 gap-4"
                    }
                  >
                    {list.map((it) => (
                      <CatalogItemCard
                        key={it.id}
                        item={it}
                        palette={palette}
                        layoutStyle={layoutStyle}
                        qty={0}
                        onAdd={() => {}}
                        onMinus={() => {}}
                        onPlus={() => {}}
                        whatsappNumber={null}
                        lang={lang}
                      />
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-400">{t.poweredBy}</p>
      </main>
    </div>
  );
}

function CatalogItemCard({
  item,
  palette,
  layoutStyle,
  qty,
  onAdd,
  onMinus,
  onPlus,
  whatsappNumber,
  lang,
}: {
  item: CatalogItem;
  palette: ResolvedPalette;
  layoutStyle: LayoutStyle;
  qty: number;
  onAdd: () => void;
  onMinus: () => void;
  onPlus: () => void;
  whatsappNumber: string | null;
  lang: "id" | "en";
}) {
  const isSoldOut = item.status === "sold_out";
  const t = i18n[lang];

  const badgeLabel =
    item.badge === "best_seller"
      ? t.best_seller
      : item.badge === "new"
      ? t.new
      : item.badge === "promo"
      ? t.promo
      : "";

  const hasPromoPrice =
    item.compare_at_price != null && Number(item.compare_at_price) > Number(item.price);

  const actionButton =
    whatsappNumber && !isSoldOut ? (
      qty > 0 ? (
        <div
          className="inline-flex items-center rounded-lg border overflow-hidden shadow-sm"
          style={{ borderColor: palette.cardBorder, backgroundColor: palette.pageBg }}
        >
          <button
            type="button"
            onClick={onMinus}
            className="px-2 py-1 hover:opacity-75 transition-opacity"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="text-xs font-bold px-2.5">{qty}</span>
          <button
            type="button"
            onClick={onPlus}
            className="px-2 py-1 hover:opacity-75 transition-opacity"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm hover:opacity-90"
          style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t.addToCart}</span>
        </button>
      )
    ) : null;

  // LAYOUT 2: VISUAL GRID (Pakaian / Retail / Mainan)
  if (layoutStyle === "visual_grid") {
    return (
      <div
        className={`rounded-2xl border overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col min-w-0 ${
          isSoldOut ? "opacity-60 pointer-events-none" : ""
        }`}
        style={{ backgroundColor: palette.pageBg, borderColor: palette.cardBorder }}
      >
        <div
          className="aspect-square relative grid place-items-center overflow-hidden"
          style={{ backgroundColor: palette.softBg }}
        >
          {item.photo_url ? (
            <img src={item.photo_url} alt={item.name} className="h-full w-full object-cover" />
          ) : (
            <Store className="h-8 w-8 opacity-40" />
          )}
          {badgeLabel && (
            <span
              className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full shadow"
              style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
            >
              {badgeLabel}
            </span>
          )}
        </div>
        <div className="p-3 flex-1 flex flex-col justify-between gap-2">
          <div>
            <h4 className="text-xs sm:text-sm font-bold leading-snug line-clamp-2 break-words [overflow-wrap:anywhere]">
              {item.name}
            </h4>
            {item.description && (
              <p
                className="mt-1 text-[11px] line-clamp-2 break-words [overflow-wrap:anywhere]"
                style={{ color: palette.mutedText }}
              >
                {item.description}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <div>
              {hasPromoPrice && (
                <p className="text-[10px] line-through" style={{ color: palette.mutedText }}>
                  Rp {formatPrice(item.compare_at_price)}
                </p>
              )}
              <p className="text-xs sm:text-sm font-extrabold" style={{ color: palette.accentText }}>
                Rp {formatPrice(item.price)}
              </p>
            </div>
            {isSoldOut ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 border border-rose-200 text-rose-700">
                {t.soldOut}
              </span>
            ) : (
              actionButton
            )}
          </div>
        </div>
      </div>
    );
  }

  // LAYOUT 3: BOUTIQUE SHOWCASE (Toko Bunga / Buket / Kado)
  if (layoutStyle === "boutique") {
    return (
      <div
        className={`rounded-3xl border overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col min-w-0 ${
          isSoldOut ? "opacity-60 pointer-events-none" : ""
        }`}
        style={{ backgroundColor: palette.pageBg, borderColor: palette.cardBorder }}
      >
        <div
          className="h-44 relative grid place-items-center overflow-hidden"
          style={{ backgroundColor: palette.softBg }}
        >
          {item.photo_url ? (
            <img src={item.photo_url} alt={item.name} className="h-full w-full object-cover" />
          ) : (
            <Store className="h-10 w-10 opacity-40" />
          )}
          {badgeLabel && (
            <span
              className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full shadow"
              style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
            >
              {badgeLabel}
            </span>
          )}
        </div>
        <div className="p-4 text-center flex-1 flex flex-col justify-between gap-3">
          <div>
            <h4 className="text-base font-bold break-words [overflow-wrap:anywhere]">
              {item.name}
            </h4>
            {item.description && (
              <p
                className="mt-1 text-xs leading-relaxed line-clamp-2 break-words [overflow-wrap:anywhere]"
                style={{ color: palette.mutedText }}
              >
                {item.description}
              </p>
            )}
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-2">
              {hasPromoPrice && (
                <span className="text-xs line-through" style={{ color: palette.mutedText }}>
                  Rp {formatPrice(item.compare_at_price)}
                </span>
              )}
              <span
                className="px-3 py-1 rounded-full text-sm font-bold"
                style={{ backgroundColor: palette.softBg, color: palette.accentText }}
              >
                Rp {formatPrice(item.price)}
              </span>
            </div>
            {isSoldOut ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold bg-rose-50 border border-rose-200 text-rose-700">
                {t.soldOut}
              </span>
            ) : (
              actionButton
            )}
          </div>
        </div>
      </div>
    );
  }

  // LAYOUT 4: PRICE LIST (Jasa / Laundry / Salon)
  if (layoutStyle === "price_list") {
    return (
      <div
        className={`rounded-2xl border px-4 py-3.5 flex items-center justify-between gap-3 shadow-sm hover:shadow-md transition-all min-w-0 ${
          isSoldOut ? "opacity-60 pointer-events-none" : ""
        }`}
        style={{ backgroundColor: palette.pageBg, borderColor: palette.cardBorder }}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-bold break-words [overflow-wrap:anywhere]">
              {item.name}
            </h4>
            {badgeLabel && (
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
              >
                {badgeLabel}
              </span>
            )}
          </div>
          {item.description && (
            <p
              className="mt-0.5 text-xs leading-snug line-clamp-2 break-words [overflow-wrap:anywhere]"
              style={{ color: palette.mutedText }}
            >
              {item.description}
            </p>
          )}
        </div>
        <div className="text-right shrink-0 space-y-1.5 flex flex-col items-end">
          {hasPromoPrice && (
            <p className="text-[10px] line-through" style={{ color: palette.mutedText }}>
              Rp {formatPrice(item.compare_at_price)}
            </p>
          )}
          <span className="text-sm font-extrabold whitespace-nowrap" style={{ color: palette.accentText }}>
            Rp {formatPrice(item.price)}
          </span>
          {isSoldOut ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 border border-rose-200 text-rose-700">
              {t.soldOut}
            </span>
          ) : (
            actionButton
          )}
        </div>
      </div>
    );
  }

  // LAYOUT 1 (DEFAULT): MENU LIST (F&B)
  return (
    <div
      className={`flex gap-3.5 rounded-2xl border p-3 shadow-sm hover:shadow-md transition-all duration-200 min-w-0 relative overflow-hidden ${
        isSoldOut ? "opacity-60 pointer-events-none" : ""
      }`}
      style={{ backgroundColor: palette.pageBg, borderColor: palette.cardBorder }}
    >
      {badgeLabel && (
        <span
          className="absolute top-0 right-0 text-[9px] font-bold uppercase px-2 py-0.5 rounded-bl-lg tracking-wider"
          style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
        >
          {badgeLabel}
        </span>
      )}

      {item.photo_url ? (
        <img
          src={item.photo_url}
          alt={item.name}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 aspect-square shadow-sm"
        />
      ) : (
        <div
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl grid place-items-center shrink-0 aspect-square border"
          style={{ backgroundColor: palette.softBg, borderColor: palette.cardBorder }}
        >
          <Store className="h-6 w-6 opacity-50" />
        </div>
      )}

      <div className="min-w-0 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 pr-12">
            <h4 className="text-sm font-bold leading-tight break-words [overflow-wrap:anywhere] min-w-0">
              {item.name}
            </h4>
            <div className="text-right shrink-0">
              {hasPromoPrice && (
                <p className="text-[10px] line-through" style={{ color: palette.mutedText }}>
                  Rp {formatPrice(item.compare_at_price)}
                </p>
              )}
              <span className="text-xs sm:text-sm font-extrabold" style={{ color: palette.accentText }}>
                Rp {formatPrice(item.price)}
              </span>
            </div>
          </div>
          {item.description && (
            <p
              className="mt-1 text-[11px] sm:text-xs leading-snug break-words line-clamp-2"
              style={{ color: palette.mutedText }}
            >
              {item.description}
            </p>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
          {isSoldOut ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 border border-rose-200 text-rose-700">
              {t.soldOut}
            </span>
          ) : (
            <div />
          )}
          {actionButton && <div className="ml-auto">{actionButton}</div>}
        </div>
      </div>
    </div>
  );
}
