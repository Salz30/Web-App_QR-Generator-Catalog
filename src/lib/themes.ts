import type { AppearanceMode, LayoutStyle } from "./types";

export type Theme = {
  key: string;
  label: string;
  hex: string;
  isDark: boolean;
};

export const COLOR_PRESETS: Array<{ key: string; label: string; hex: string }> = [
  { key: "fresh-green", label: "Hijau Segar", hex: "#059669" },
  { key: "warm", label: "Cokelat Hangat", hex: "#b45309" },
  { key: "ocean-blue", label: "Biru Samudra", hex: "#0284c7" },
  { key: "pastel-pink", label: "Merah Muda", hex: "#e11d48" },
  { key: "royal-purple", label: "Ungu Elegan", hex: "#7c3aed" },
  { key: "sunny-orange", label: "Oranye Ceria", hex: "#ea580c" },
  { key: "modern-teal", label: "Teal Modern", hex: "#0f766e" },
  { key: "slate-pro", label: "Abu Premium", hex: "#334155" },
];

export const THEMES: Theme[] = [
  { key: "warm", label: "Warm (Cokelat Hangat)", hex: "#b45309", isDark: false },
  { key: "fresh-green", label: "Fresh Green (Hijau Segar)", hex: "#059669", isDark: false },
  { key: "ocean-blue", label: "Ocean Blue (Biru Samudra)", hex: "#0284c7", isDark: false },
  { key: "elegant-dark", label: "Elegant Dark (Gelap Premium)", hex: "#10b981", isDark: true },
  { key: "pastel-pink", label: "Pastel Pink (Merah Muda)", hex: "#e11d48", isDark: false },
];

export const LAYOUT_OPTIONS: Array<{
  key: LayoutStyle;
  label: string;
  emoji: string;
  desc: string;
  recommendedFor: string;
}> = [
  {
    key: "menu_list",
    label: "Menu List",
    emoji: "🍽️",
    desc: "Daftar horizontal ringkas dengan foto kotak kecil",
    recommendedFor: "F&B, warung, kafe",
  },
  {
    key: "visual_grid",
    label: "Visual Grid",
    emoji: "👕",
    desc: "Grid 2 kolom menonjolkan foto produk",
    recommendedFor: "Pakaian, mainan, retail",
  },
  {
    key: "boutique",
    label: "Boutique Showcase",
    emoji: "💐",
    desc: "Kartu lebar elegan dengan foto besar & rata tengah",
    recommendedFor: "Toko bunga, buket, kado",
  },
  {
    key: "price_list",
    label: "Price List",
    emoji: "🛠️",
    desc: "Baris bersih & cepat dibaca, fokus ke nama & harga",
    recommendedFor: "Jasa, laundry, salon",
  },
];

export const DEFAULT_LAYOUT_BY_BUSINESS_TYPE: Record<string, LayoutStyle> = {
  "F&B": "menu_list",
  Pakaian: "visual_grid",
  Mainan: "visual_grid",
  Bunga: "boutique",
  Jasa: "price_list",
  Lainnya: "menu_list",
};

export function getTheme(key: string): Theme {
  return THEMES.find((t) => t.key === key) ?? THEMES[1];
}

export function getReadableTextColor(hex: string): "#ffffff" | "#0f172a" {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#059669";
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#0f172a" : "#ffffff";
}

export type ResolvedPalette = {
  primary: string;
  onPrimary: "#ffffff" | "#0f172a";
  isDark: boolean;
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  text: string;
  mutedText: string;
  accentText: string;
  softBg: string;
  qrColor: string;
};

export function resolveCatalogPalette(
  themeKey: string,
  customColor?: string | null,
  appearanceMode?: AppearanceMode | null
): ResolvedPalette {
  const legacyTheme = getTheme(themeKey);
  const isDark =
    appearanceMode === "dark" ||
    (!appearanceMode && legacyTheme.isDark);
  const primary =
    customColor && /^#[0-9a-fA-F]{6}$/.test(customColor)
      ? customColor
      : legacyTheme.hex;
  const onPrimary = getReadableTextColor(primary);

  return {
    primary,
    onPrimary,
    isDark,
    pageBg: isDark ? "#0b1120" : "#f8fafc",
    cardBg: isDark ? "#131c31" : "#ffffff",
    cardBorder: isDark ? "#24324d" : "#e2e8f0",
    text: isDark ? "#f1f5f9" : "#0f172a",
    mutedText: isDark ? "#94a3b8" : "#64748b",
    accentText: isDark ? (onPrimary === "#0f172a" ? primary : "#e2e8f0") : primary,
    softBg: isDark ? "#1e293b" : `${primary}16`,
    qrColor: primary === "#ffffff" ? "#0f172a" : primary,
  };
}
