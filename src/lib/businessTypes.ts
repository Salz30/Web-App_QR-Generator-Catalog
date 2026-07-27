import {
  UtensilsCrossed,
  Flower2,
  ToyBrick,
  Shirt,
  Sparkles,
  Store,
  type LucideIcon,
} from "lucide-react";

export type BusinessType = {
  key: string;
  label: string;
  icon: LucideIcon;
  emoji: string;
};

export const BUSINESS_TYPES: BusinessType[] = [
  { key: "F&B", label: "F&B (Makanan & Minuman)", icon: UtensilsCrossed, emoji: "🍽️" },
  { key: "Bunga", label: "Toko Bunga", icon: Flower2, emoji: "💐" },
  { key: "Mainan", label: "Toko Mainan", icon: ToyBrick, emoji: "🧸" },
  { key: "Pakaian", label: "Toko Pakaian", icon: Shirt, emoji: "👕" },
  { key: "Jasa", label: "Jasa", icon: Sparkles, emoji: "🛠️" },
  { key: "Lainnya", label: "Lainnya", icon: Store, emoji: "🛍️" },
];

export const getBusinessType = (key: string): BusinessType =>
  BUSINESS_TYPES.find((b) => b.key === key) ?? BUSINESS_TYPES[5];
