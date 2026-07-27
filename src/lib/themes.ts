export type Theme = {
  key: string;
  label: string;
  // Tailwind classes for the catalog view
  gradient: string;
  accent: string;
  accentText: string;
  accentBg: string;
  accentBgSoft: string;
  accentBorder: string;
  ring: string;
  button: string;
};

export const THEMES: Theme[] = [
  {
    key: "warm",
    label: "Warm (Cokelat Hangat)",
    gradient: "from-amber-50 via-white to-orange-50/50",
    accent: "text-amber-800",
    accentText: "text-amber-800",
    accentBg: "bg-amber-700",
    accentBgSoft: "bg-amber-50",
    accentBorder: "border-amber-200",
    ring: "ring-amber-500",
    button: "bg-amber-750 hover:bg-amber-800 bg-amber-700",
  },
  {
    key: "fresh-green",
    label: "Fresh Green (Hijau Segar)",
    gradient: "from-emerald-50 via-white to-teal-50/50",
    accent: "text-emerald-700",
    accentText: "text-emerald-700",
    accentBg: "bg-emerald-600",
    accentBgSoft: "bg-emerald-50",
    accentBorder: "border-emerald-200",
    ring: "ring-emerald-500",
    button: "bg-emerald-600 hover:bg-emerald-700",
  },
  {
    key: "ocean-blue",
    label: "Ocean Blue (Biru Samudra)",
    gradient: "from-sky-50 via-white to-blue-50/50",
    accent: "text-sky-700",
    accentText: "text-sky-700",
    accentBg: "bg-sky-600",
    accentBgSoft: "bg-sky-50",
    accentBorder: "border-sky-200",
    ring: "ring-sky-500",
    button: "bg-sky-600 hover:bg-sky-700",
  },
  {
    key: "elegant-dark",
    label: "Elegant Dark (Gelap Premium)",
    gradient: "from-slate-900 via-slate-950 to-slate-900",
    accent: "text-emerald-400",
    accentText: "text-emerald-400",
    accentBg: "bg-slate-800",
    accentBgSoft: "bg-slate-800/80",
    accentBorder: "border-slate-800",
    ring: "ring-slate-700",
    button: "bg-emerald-600 hover:bg-emerald-500 text-white",
  },
  {
    key: "pastel-pink",
    label: "Pastel Pink (Merah Muda)",
    gradient: "from-rose-50 via-white to-pink-50/50",
    accent: "text-rose-600",
    accentText: "text-rose-600",
    accentBg: "bg-rose-500",
    accentBgSoft: "bg-rose-50",
    accentBorder: "border-rose-100",
    ring: "ring-rose-400",
    button: "bg-rose-500 hover:bg-rose-600",
  },
];

export const getTheme = (key: string): Theme =>
  THEMES.find((t) => t.key === key) ?? THEMES[1]; // default to fresh-green
