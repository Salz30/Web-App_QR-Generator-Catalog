import { useMemo, useRef, useState, useEffect } from "react";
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
  Trash2
} from "lucide-react";
import { supabase, type Catalog, type CatalogItem } from "../lib/supabase";
import { getTheme } from "../lib/themes";
import { getBusinessType } from "../lib/businessTypes";

type Props = {
  catalog: Catalog;
  isOwner: boolean; // true = show QR Manager panel, false = clean customer view
  onHome: () => void;
  onBuild: () => void;
};

const i18n = {
  id: {
    back: "Kembali",
    showQR: "Tampilkan QR",
    hideQR: "Sembunyikan QR",
    newCatalog: "Katalog Baru",
    soldOut: "Habis",
    noItems: "Belum ada item di katalog ini.",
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
    tips: "💡 Tempel QR code di meja, etalase, atau brosur usahamu. Pelanggan tinggal scan untuk melihat katalog.",
    qrManager: "QR Manager",
    successPublish: "Katalog Berhasil",
    previewTitle: "Tampilan Pelanggan",
    addToCart: "Tambah",
    myCart: "Keranjang Belanja",
    itemsCount: "item",
    emptyCart: "Keranjang Kosong",
    clearCart: "Kosongkan",
    sendWA: "Kirim Pesanan via WhatsApp",
    total: "Total",
    currency: "Rp",
    checkoutMessage: "Halo, saya mau pesan dari *{businessName}*:\n{items}\n*Total*: {totalPrice}"
  },
  en: {
    back: "Back",
    showQR: "Show QR",
    hideQR: "Hide QR",
    newCatalog: "New Catalog",
    soldOut: "Sold Out",
    noItems: "No items in this catalog yet.",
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
    tips: "💡 Place this QR code on tables, displays, or brochures. Customers scan it to view your catalog.",
    qrManager: "QR Manager",
    successPublish: "Catalog Published",
    previewTitle: "Customer View",
    addToCart: "Add",
    myCart: "Shopping Cart",
    itemsCount: "items",
    emptyCart: "Cart is Empty",
    clearCart: "Clear Cart",
    sendWA: "Send Order via WhatsApp",
    total: "Total",
    currency: "Rp",
    checkoutMessage: "Hello, I'd like to order from *{businessName}*:\n{items}\n*Total*: {totalPrice}"
  }
};

export function CatalogView({ catalog, isOwner, onHome, onBuild }: Props) {
  const theme = getTheme(catalog.theme_color);
  const bizType = getBusinessType(catalog.business_type);
  const BizIcon = bizType.icon;
  
  const qrRef = useRef<HTMLDivElement>(null);
  const viewLogged = useRef(false);
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(isOwner);
  const [lang, setLang] = useState<"id" | "en">((catalog.language as "id" | "en") || "id");
  const [appLoading, setAppLoading] = useState(true);

  // Cart State: { [itemId]: quantity }
  const [cart, setCart] = useState<{ [itemId: string]: number }>({});
  const [isCartOpen, setIsCartOpen] = useState(false);

  const t = i18n[lang];

  // Simulate shimmer skeleton load on mount
  useEffect(() => {
    const timer = setTimeout(() => setAppLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // 1. Log visit analytics on mount
  useEffect(() => {
    if (viewLogged.current) return;
    viewLogged.current = true;
    supabase.from("catalog_views").insert({ catalog_id: catalog.id }).then(({ error }) => {
      if (error) console.error("Gagal mencatat kunjungan:", error);
    });
  }, [catalog.id]);

  // Clean URL for QR Code
  const url = useMemo(() => {
    const base = `${window.location.origin}${window.location.pathname}`;
    const cleanHash = window.location.hash.split("?")[0];
    return `${base}${cleanHash}`;
  }, [catalog.slug, catalog.id]);

  // Extract items and filter empty categories
  const grouped = useMemo(() => {
    const map = new Map<string, CatalogItem[]>();
    (catalog.items ?? []).forEach((it) => {
      const cat = it.category?.trim() || "Lainnya";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(it);
    });
    return Array.from(map.entries()).filter(([_, list]) => list.length > 0);
  }, [catalog.items]);

  // Unique categories list for sticky navigation
  const categories = useMemo(() => {
    return grouped.map(([cat]) => cat);
  }, [grouped]);

  // Active Category detection on scroll
  const [activeCategory, setActiveCategory] = useState<string>("");
  useEffect(() => {
    if (appLoading) return;
    const handleScroll = () => {
      const scrollPos = window.scrollY + 160;
      for (const cat of categories) {
        const id = `category-${cat.toLowerCase().replace(/\s+/g, "-")}`;
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveCategory(cat);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [categories, appLoading]);

  const scrollToCategory = (cat: string) => {
    const id = `category-${cat.toLowerCase().replace(/\s+/g, "-")}`;
    const el = document.getElementById(id);
    if (el) {
      const offset = 120; // sticky header + category tabs offset
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = el.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
      setActiveCategory(cat);
    }
  };

  // Cart operations
  const addToCart = (itemId: string) => {
    setCart((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
  };

  const updateQty = (itemId: string, delta: number) => {
    setCart((prev) => {
      const qty = prev[itemId] || 0;
      const newQty = qty + delta;
      if (newQty <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: newQty };
    });
  };

  const clearCart = () => {
    setCart({});
    setIsCartOpen(false);
  };

  // Calculate cart counts
  const cartDetails = useMemo(() => {
    let totalQty = 0;
    let totalPrice = 0;
    const itemsList: Array<{ item: CatalogItem; qty: number; subtotal: number }> = [];

    Object.entries(cart).forEach(([itemId, qty]) => {
      const item = (catalog.items ?? []).find((it) => it.id === itemId);
      if (item) {
        const cleanPrice = Number(String(item.price).replace(/\./g, ""));
        const subtotal = cleanPrice * qty;
        totalQty += qty;
        totalPrice += subtotal;
        itemsList.push({ item, qty, subtotal });
      }
    });

    return { totalQty, totalPrice, itemsList };
  }, [cart, catalog.items]);

  // Send order via WhatsApp
  const sendWhatsAppOrder = () => {
    if (!catalog.whatsapp_number || cartDetails.itemsList.length === 0) return;
    const cleanNumber = catalog.whatsapp_number.replace(/\+/g, "");

    const itemsText = cartDetails.itemsList
      .map((it, idx) => `${idx + 1}. *${it.item.name}* x${it.qty} - Rp ${formatPrice(String(it.subtotal))}`)
      .join("\n");

    const formattedMessage = t.checkoutMessage
      .replace("{businessName}", catalog.business_name)
      .replace("{items}", itemsText)
      .replace("{totalPrice}", `Rp ${formatPrice(String(cartDetails.totalPrice))}`);

    const waUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(formattedMessage)}`;
    window.open(waUrl, "_blank");
  };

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
      /* ignore */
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
  // SHIMMER SKELETON LOADER
  // ─────────────────────────────────────────────────
  if (appLoading) {
    return (
      <div className="min-h-screen bg-slate-50 max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Header skeleton */}
        <div className="h-40 rounded-3xl bg-slate-200/80 animate-pulse relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
        </div>
        
        {/* Nav tabs skeleton */}
        <div className="flex gap-2 py-2 overflow-x-auto">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-8 w-24 bg-slate-200/80 rounded-full shrink-0 animate-pulse" />
          ))}
        </div>

        {/* Section title skeleton */}
        <div className="h-5 w-32 bg-slate-200/80 rounded animate-pulse" />
        
        {/* Cards grid skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm animate-pulse relative overflow-hidden">
              <div className="w-16 h-16 rounded-xl bg-slate-200 shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
                <div className="h-3.5 bg-slate-200 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────
  // CUSTOMER VIEW (with toggle QR option for owner)
  // ─────────────────────────────────────────────────
  if (!showQR) {
    return (
      <div className={`min-h-screen w-full overflow-x-hidden bg-gradient-to-b ${theme.gradient} ${
        catalog.theme_color === "elegant-dark" ? "text-slate-100" : "text-slate-900"
      }`}>
        {/* Top bar for navigation / language / QR toggle */}
        <header className={`sticky top-0 z-30 backdrop-blur-md border-b ${
          catalog.theme_color === "elegant-dark" 
            ? "bg-slate-950/80 border-slate-850" 
            : "bg-white/70 border-white/60"
        }`}>
          <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
            <button
              onClick={onHome}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                catalog.theme_color === "elegant-dark" ? "text-slate-300 hover:text-white" : "text-slate-650 text-slate-600 hover:text-slate-900"
              } transition-colors`}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.back}</span>
            </button>

            <div className="flex items-center gap-2">
              {/* Language Toggle */}
              <button
                onClick={() => setLang((prev) => (prev === "id" ? "en" : "id"))}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${
                  catalog.theme_color === "elegant-dark" 
                    ? "bg-slate-900 border-slate-850 hover:bg-slate-800 text-slate-200" 
                    : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                } transition-colors`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span className="uppercase">{lang}</span>
              </button>

              <button
                onClick={() => setShowQR(true)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  catalog.theme_color === "elegant-dark" 
                    ? "bg-slate-900 border-slate-850 hover:bg-slate-800 text-slate-200" 
                    : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                } transition-colors shadow-sm`}
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>{t.showQR}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Sticky Category Navigation */}
        {categories.length > 0 && (
          <nav className={`sticky top-14 z-20 border-b overflow-x-auto scrollbar-none shadow-sm ${
            catalog.theme_color === "elegant-dark" 
              ? "bg-slate-950/90 border-slate-850/80" 
              : "bg-white/90 border-slate-100"
          }`}>
            <div className="max-w-2xl mx-auto px-4 py-2.5 flex gap-2 whitespace-nowrap">
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => scrollToCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                      isActive 
                        ? `${theme.accentBg} text-white shadow-sm` 
                        : catalog.theme_color === "elegant-dark"
                          ? "bg-slate-900 text-slate-400 hover:text-slate-200"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* Catalog display */}
        <main className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
          {/* Shop Header */}
          <div className={`rounded-2xl sm:rounded-3xl ${theme.accentBg} text-white px-4 sm:px-6 py-8 sm:py-10 text-center shadow-xl mb-4 sm:mb-6 relative overflow-hidden`}>
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none" />
            
            <div className="mx-auto h-16 w-16 rounded-2xl bg-white/20 backdrop-blur grid place-items-center shadow-lg overflow-hidden">
              {catalog.logo_url ? (
                <img src={catalog.logo_url} alt="Logo" className="h-full w-full object-cover" />
              ) : (
                <span className="text-3xl">{bizType.emoji}</span>
              )}
            </div>
            <h1 className="mt-3 sm:mt-4 text-2xl sm:text-4xl font-extrabold tracking-tight break-words">
              {catalog.business_name}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-white/80 font-medium">{bizType.label}</p>
          </div>

          {/* Items Container */}
          <div className={`rounded-2xl sm:rounded-3xl shadow-lg border overflow-hidden ${
            catalog.theme_color === "elegant-dark" 
              ? "bg-slate-900/90 border-slate-800/80" 
              : "bg-white border-white"
          }`}>
            <div className="px-4 sm:px-8 py-5 sm:py-7 space-y-8">
              {grouped.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-10">
                  {t.noItems}
                </p>
              ) : (
                grouped.map(([cat, list]) => (
                  <div key={cat} id={`category-${cat.toLowerCase().replace(/\s+/g, "-")}`} className="scroll-mt-36">
                    <h2
                      className={`text-xs sm:text-sm font-bold uppercase tracking-wider ${theme.accentText} pb-2 border-b-2 ${theme.accentBorder} mb-4`}
                    >
                      {cat}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {list.map((it) => (
                        <CatalogItemCard 
                          key={it.id} 
                          item={it} 
                          theme={theme} 
                          qty={cart[it.id] || 0}
                          onAdd={() => addToCart(it.id)}
                          onMinus={() => updateQty(it.id, -1)}
                          onPlus={() => updateQty(it.id, 1)}
                          whatsappNumber={catalog.whatsapp_number}
                          lang={lang}
                          themeKey={catalog.theme_color}
                        />
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Footer — CTA to make a catalog */}
          <div className={`mt-6 sm:mt-8 rounded-2xl border backdrop-blur px-4 py-5 text-center shadow-sm ${
            catalog.theme_color === "elegant-dark" 
              ? "bg-slate-900/60 border-slate-800/80" 
              : "bg-white/70 border-white"
          }`}>
            <p className="text-xs sm:text-sm font-medium">
              {t.wantCatalog}
            </p>
            <button
              onClick={onBuild}
              className={`mt-3 inline-flex items-center gap-2 rounded-xl ${theme.button} px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5`}
            >
              <QrCode className="h-4 w-4" />
              {t.createFree}
            </button>
            <p className="mt-3 text-[11px] text-slate-400">
              {t.poweredBy}
            </p>
          </div>
        </main>

        {/* Floating Cart Button */}
        {cartDetails.totalQty > 0 && (
          <button
            onClick={() => setIsCartOpen(true)}
            className={`fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full px-5 py-3.5 text-white shadow-2xl hover:scale-105 active:scale-95 transition-all animate-bounce ${theme.button}`}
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
            <div 
              className="absolute inset-0" 
              onClick={() => setIsCartOpen(false)} 
            />
            <div className={`w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-[slideUp_0.3s_ease-out] relative z-10 flex flex-col max-h-[85vh] sm:max-h-[80vh] ${
              catalog.theme_color === "elegant-dark" 
                ? "bg-slate-900 text-white border border-slate-800" 
                : "bg-white text-slate-900"
            }`}>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <ShoppingBag className={`h-5 w-5 ${theme.accent}`} />
                  <h3 className="font-bold text-base">{t.myCart}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    catalog.theme_color === "elegant-dark" ? "bg-slate-800" : "bg-slate-100"
                  }`}>
                    {cartDetails.totalQty} {t.itemsCount}
                  </span>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Items List */}
              <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
                {cartDetails.itemsList.map(({ item, qty, subtotal }) => (
                  <div key={item.id} className="flex justify-between items-center gap-3 border-b border-slate-50 dark:border-slate-800/40 pb-3 last:border-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold truncate">{item.name}</h4>
                      <p className="text-xs text-slate-400">
                        {t.currency} {formatPrice(item.price)}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      {/* Stepper qty */}
                      <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-white/5">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="px-2 py-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-bold px-2">{qty}</span>
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="px-2 py-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      
                      <span className="text-xs font-bold w-20 text-right whitespace-nowrap">
                        {t.currency} {formatPrice(String(subtotal))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Drawer Footer */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-semibold text-slate-500">{t.total}</span>
                  <span className={`text-lg font-extrabold ${theme.accent}`}>
                    {t.currency} {formatPrice(String(cartDetails.totalPrice))}
                  </span>
                </div>
                
                <div className="grid grid-cols-[auto_1fr] gap-2">
                  <button
                    onClick={clearCart}
                    className="p-3.5 rounded-xl border border-rose-250 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-rose-600 transition-colors"
                    title={t.clearCart}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                  <button
                    onClick={sendWhatsAppOrder}
                    disabled={!catalog.whatsapp_number}
                    className={`flex items-center justify-center gap-2 rounded-xl p-3.5 text-sm font-semibold text-white transition-all shadow-md ${theme.button}`}
                  >
                    <MessageCircle className="h-4.5 w-4.5" />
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
  // OWNER VIEW — displays QR code manager panel
  // ─────────────────────────────────────────────────
  return (
    <div className={`min-h-screen w-full overflow-x-hidden bg-gradient-to-b ${theme.gradient} ${
      catalog.theme_color === "elegant-dark" ? "text-slate-100" : "text-slate-900"
    }`}>
      {/* Top bar */}
      <header className={`sticky top-0 z-30 backdrop-blur-md border-b ${
        catalog.theme_color === "elegant-dark" 
          ? "bg-slate-950/80 border-slate-850" 
          : "bg-white/70 border-white/60"
      }`}>
        <div className="max-w-5xl mx-auto px-3 sm:px-8 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={onHome}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                catalog.theme_color === "elegant-dark" ? "text-slate-300 hover:text-white" : "text-slate-655 text-slate-600 hover:text-slate-900"
              } transition-colors`}
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>{t.back}</span>
            </button>
            <button
              onClick={() => setShowQR(false)}
              className="inline-flex items-center gap-1 text-xs text-slate-505 text-slate-500 hover:text-slate-800 transition-colors border-l border-slate-200 pl-2 sm:pl-3 shrink-0"
            >
              {t.hideQR}
            </button>
          </div>
          <button
            onClick={onBuild}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>{t.newCatalog}</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-8 py-4 sm:py-8">
        {/* QR Manager card */}
        <section className={`rounded-2xl sm:rounded-3xl shadow-xl border p-4 sm:p-8 mb-6 sm:mb-8 min-w-0 ${
          catalog.theme_color === "elegant-dark" 
            ? "bg-slate-900 border-slate-800" 
            : "bg-white border-white"
        }`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-6">
            <div className="flex items-center gap-2">
              <div className={`h-8 w-8 rounded-lg ${theme.accentBg} text-white grid place-items-center shrink-0`}>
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
            {/* QR Code with Logo */}
            <div className="flex justify-center shrink-0">
              <div
                ref={qrRef}
                className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-inner"
              >
                <QRCodeCanvas
                  value={url}
                  size={180}
                  level="H"
                  includeMargin={false}
                  fgColor={catalog.theme_color === "elegant-dark" ? "#10b981" : "#0f172a"}
                  bgColor="#ffffff"
                  imageSettings={
                    catalog.logo_url
                      ? {
                          src: catalog.logo_url,
                          x: undefined,
                          y: undefined,
                          height: 38,
                          width: 38,
                          excavate: true,
                        }
                      : undefined
                  }
                />
              </div>
            </div>

            {/* Info & Actions */}
            <div className="min-w-0 w-full">
              <h1 className="text-lg sm:text-xl font-bold break-words">{catalog.business_name}</h1>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-500">{bizType.label}</p>

              {/* Link URL */}
              <div className={`mt-3 sm:mt-4 flex items-center gap-2 rounded-xl border px-3 py-2 min-w-0 w-full ${
                catalog.theme_color === "elegant-dark" 
                  ? "bg-slate-950 border-slate-800" 
                  : "bg-slate-50 border-slate-200"
              }`}>
                <span className={`text-[11px] sm:text-xs truncate min-w-0 block w-full font-mono select-all ${
                  catalog.theme_color === "elegant-dark" ? "text-slate-300" : "text-slate-600"
                }`}>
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
                  <span>{t.downloadQR}</span>
                </button>
                <button
                  onClick={copyLink}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    catalog.theme_color === "elegant-dark" 
                      ? "bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-200" 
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
                  onClick={share}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    catalog.theme_color === "elegant-dark" 
                      ? "bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-200" 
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

        {/* Separator */}
        <div className="mb-6 flex items-center gap-2">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] text-slate-400 font-bold px-1 text-center uppercase tracking-wider">
            {t.previewTitle}
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        {/* Customer View Preview (shows sticky menu but in owner dashboard shell) */}
        <section className={`rounded-2xl sm:rounded-3xl shadow-lg border overflow-hidden min-w-0 ${
          catalog.theme_color === "elegant-dark" 
            ? "bg-slate-900/90 border-slate-800/80" 
            : "bg-white border-white"
        }`}>
          {/* Header */}
          <div className={`${theme.accentBg} text-white px-4 sm:px-10 py-8 sm:py-10 text-center relative overflow-hidden`}>
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none" />
            <div className="mx-auto h-16 w-16 rounded-2xl bg-white/20 backdrop-blur grid place-items-center shadow-lg overflow-hidden">
              {catalog.logo_url ? (
                <img src={catalog.logo_url} alt="Logo" className="h-full w-full object-cover" />
              ) : (
                <span className="text-3xl">{bizType.emoji}</span>
              )}
            </div>
            <h2 className="mt-3 sm:mt-4 text-xl sm:text-3xl font-extrabold tracking-tight break-words">
              {catalog.business_name}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-white/80 font-medium">{bizType.label}</p>
          </div>

          {/* Items */}
          <div className="px-4 sm:px-10 py-6 sm:py-8 space-y-8">
            {grouped.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-10">
                {t.noItems}
              </p>
            ) : (
              grouped.map(([cat, list]) => (
                <div key={cat}>
                  <h3
                    className={`text-xs sm:text-sm font-bold uppercase tracking-wide ${theme.accentText} pb-2 border-b-2 ${theme.accentBorder} mb-4`}
                  >
                    {cat}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {list.map((it) => (
                      <CatalogItemCard 
                        key={it.id} 
                        item={it} 
                        theme={theme} 
                        qty={0}
                        onAdd={() => {}}
                        onMinus={() => {}}
                        onPlus={() => {}}
                        whatsappNumber={null} // hide cart button in preview mode
                        lang={lang}
                        themeKey={catalog.theme_color}
                      />
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-400">
          {t.poweredBy}
        </p>
      </main>
    </div>
  );
}

function CatalogItemCard({
  item,
  theme,
  qty,
  onAdd,
  onMinus,
  onPlus,
  whatsappNumber,
  lang,
  themeKey
}: {
  item: CatalogItem;
  theme: ReturnType<typeof getTheme>;
  qty: number;
  onAdd: () => void;
  onMinus: () => void;
  onPlus: () => void;
  whatsappNumber: string | null;
  lang: "id" | "en";
  themeKey: string;
}) {
  const isSoldOut = item.status === "sold_out";
  const t = i18n[lang];

  // Natural case formatting for badges: e.g. "best_seller" -> "Best Seller"
  const formattedBadge = useMemo(() => {
    if (!item.badge || item.badge === "none") return "";
    return t[item.badge as keyof typeof t] || item.badge;
  }, [item.badge, lang]);

  return (
    <div className={`flex gap-3.5 rounded-2xl border p-3 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.99] transition-all duration-200 min-w-0 relative overflow-hidden group ${
      themeKey === "elegant-dark" 
        ? "bg-slate-950/60 border-slate-850 hover:bg-slate-900/60" 
        : "bg-slate-50/40 border-slate-100 hover:bg-white"
    } ${isSoldOut ? "opacity-60 pointer-events-none" : ""}`}>
      
      {/* Badge highlight */}
      {item.badge && item.badge !== "none" && (
        <span className={`absolute top-0 right-0 text-[8px] font-bold uppercase px-2 py-0.5 rounded-bl-lg text-white tracking-wider ${
          item.badge === "best_seller" ? "bg-amber-500" :
          item.badge === "new" ? "bg-sky-500" : "bg-rose-500"
        }`}>
          {formattedBadge}
        </span>
      )}

      {/* Consistent 1:1 image square ratio */}
      {item.photo_url ? (
        <img
          src={item.photo_url}
          alt={item.name}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 aspect-square shadow-sm"
        />
      ) : (
        <div
          className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl ${theme.accentBgSoft} grid place-items-center shrink-0 aspect-square border border-slate-100`}
        >
          <Store className={`h-6 w-6 text-slate-350 ${theme.accent}`} />
        </div>
      )}

      <div className="min-w-0 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-1.5 sm:gap-2 pr-12">
            <h4 className={`text-xs sm:text-sm font-bold leading-tight break-words min-w-0 ${
              themeKey === "elegant-dark" ? "text-slate-100" : "text-slate-800"
            }`}>
              {item.name}
            </h4>
            <span className={`text-xs sm:text-sm font-extrabold ${theme.accentText} shrink-0`}>
              {item.price ? `Rp ${formatPrice(item.price)}` : "Rp -"}
            </span>
          </div>
          {item.description && (
            <p className={`mt-1 text-[11px] sm:text-xs leading-snug break-words line-clamp-2 ${
              themeKey === "elegant-dark" ? "text-slate-400" : "text-slate-500"
            }`}>
              {item.description}
            </p>
          )}
        </div>

        {/* Footer actions of card */}
        <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
          {isSoldOut ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-rose-50 border border-rose-200 text-rose-700">
              {t.soldOut}
            </span>
          ) : (
            <div />
          )}

          {/* Cart trigger / quantity stepper */}
          {whatsappNumber && !isSoldOut && (
            <div className="ml-auto">
              {qty > 0 ? (
                <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-white/20 shadow-sm">
                  <button
                    onClick={onMinus}
                    className="px-2 py-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="text-xs font-bold px-2.5">{qty}</span>
                  <button
                    onClick={onPlus}
                    className="px-2 py-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={onAdd}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold text-white transition-all shadow-sm ${theme.button}`}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.addToCart}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function formatPrice(p: string) {
  const n = Number(String(p).replace(/\./g, ""));
  if (Number.isNaN(n)) return String(p);
  return n.toLocaleString("id-ID");
}
