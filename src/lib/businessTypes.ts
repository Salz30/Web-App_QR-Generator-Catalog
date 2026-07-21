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
};

export const BUSINESS_TYPES: BusinessType[] = [
  { key: "F&B", label: "F&B (Makanan & Minuman)", icon: UtensilsCrossed },
  { key: "Bunga", label: "Toko Bunga", icon: Flower2 },
  { key: "Mainan", label: "Toko Mainan", icon: ToyBrick },
  { key: "Pakaian", label: "Toko Pakaian", icon: Shirt },
  { key: "Jasa", label: "Jasa", icon: Sparkles },
  { key: "Lainnya", label: "Lainnya", icon: Store },
];

export const getBusinessType = (key: string): BusinessType =>
  BUSINESS_TYPES.find((b) => b.key === key) ?? BUSINESS_TYPES[5];
