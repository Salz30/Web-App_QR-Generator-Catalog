import { createClient } from "@supabase/supabase-js";

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string) ?? "";
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) ?? "";

// Bersihkan URL: hapus trailing slash dan path seperti /rest/v1/
const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");
const supabaseAnonKey = rawKey.trim();

// Flag untuk cek konfigurasi — tidak throw di level modul agar React tetap bisa mount
export const supabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  supabaseUrl.startsWith("https://") &&
  !supabaseUrl.includes("your-project-id") &&
  !supabaseAnonKey.includes("your-anon-key");

export const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (null as unknown as ReturnType<typeof createClient>);

export type CatalogItem = {
  id: string;
  catalog_id: string;
  name: string;
  price: string;
  category: string;
  description: string;
  photo_url: string;
  status: "available" | "sold_out";
  badge: "none" | "best_seller" | "new" | "promo";
  created_at: string;
  updated_at: string;
};

export type Catalog = {
  id: string;
  owner_id: string | null;
  business_name: string;
  business_type: string;
  theme_color: string;
  language: string;
  slug: string | null;
  whatsapp_number: string | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
  items?: CatalogItem[];
};
