export type SessionUser = {
  id: string;
  email: string;
  full_name: string | null;
};

export type ItemStatus = "available" | "sold_out";
export type ItemBadge = "none" | "best_seller" | "new" | "promo";
export type AppearanceMode = "light" | "dark";
export type LayoutStyle = "menu_list" | "visual_grid" | "boutique" | "price_list";

export type CatalogItem = {
  id: string;
  catalog_id: string;
  name: string;
  price: number;
  compare_at_price: number | null;
  category: string;
  description: string | null;
  photo_url: string | null;
  status: ItemStatus;
  badge: ItemBadge;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Catalog = {
  id: string;
  owner_id: string;
  business_name: string;
  business_type: string;
  description: string | null;
  address: string | null;
  theme_color: string;
  custom_color: string | null;
  appearance_mode: AppearanceMode;
  layout_style: LayoutStyle;
  language: "id" | "en";
  slug: string;
  whatsapp_number: string | null;
  logo_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  items?: CatalogItem[];
};

export type DailyViewPoint = {
  date: string; // YYYY-MM-DD
  label: string; // e.g. "Sen" / "31 Des"
  count: number;
};

export type CatalogWithStats = Catalog & {
  item_count: number;
  view_count: number;
  order_click_count: number;
  views_last_7_days: DailyViewPoint[];
};
