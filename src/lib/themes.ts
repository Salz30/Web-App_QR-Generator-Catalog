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
    key: "emerald",
    label: "Emerald",
    gradient: "from-emerald-50 via-white to-teal-50",
    accent: "text-emerald-700",
    accentText: "text-emerald-700",
    accentBg: "bg-emerald-600",
    accentBgSoft: "bg-emerald-50",
    accentBorder: "border-emerald-200",
    ring: "ring-emerald-500",
    button: "bg-emerald-600 hover:bg-emerald-700",
  },
  {
    key: "rose",
    label: "Rose",
    gradient: "from-rose-50 via-white to-pink-50",
    accent: "text-rose-700",
    accentText: "text-rose-700",
    accentBg: "bg-rose-600",
    accentBgSoft: "bg-rose-50",
    accentBorder: "border-rose-200",
    ring: "ring-rose-500",
    button: "bg-rose-600 hover:bg-rose-700",
  },
  {
    key: "amber",
    label: "Amber",
    gradient: "from-amber-50 via-white to-orange-50",
    accent: "text-amber-700",
    accentText: "text-amber-700",
    accentBg: "bg-amber-600",
    accentBgSoft: "bg-amber-50",
    accentBorder: "border-amber-200",
    ring: "ring-amber-500",
    button: "bg-amber-600 hover:bg-amber-700",
  },
  {
    key: "sky",
    label: "Sky",
    gradient: "from-sky-50 via-white to-blue-50",
    accent: "text-sky-700",
    accentText: "text-sky-700",
    accentBg: "bg-sky-600",
    accentBgSoft: "bg-sky-50",
    accentBorder: "border-sky-200",
    ring: "ring-sky-500",
    button: "bg-sky-600 hover:bg-sky-700",
  },
  {
    key: "violet",
    label: "Violet",
    gradient: "from-violet-50 via-white to-purple-50",
    accent: "text-violet-700",
    accentText: "text-violet-700",
    accentBg: "bg-violet-600",
    accentBgSoft: "bg-violet-50",
    accentBorder: "border-violet-200",
    ring: "ring-violet-500",
    button: "bg-violet-600 hover:bg-violet-700",
  },
  {
    key: "slate",
    label: "Slate",
    gradient: "from-slate-50 via-white to-gray-100",
    accent: "text-slate-800",
    accentText: "text-slate-800",
    accentBg: "bg-slate-800",
    accentBgSoft: "bg-slate-100",
    accentBorder: "border-slate-200",
    ring: "ring-slate-500",
    button: "bg-slate-800 hover:bg-slate-900",
  },
];

export const getTheme = (key: string): Theme =>
  THEMES.find((t) => t.key === key) ?? THEMES[0];
