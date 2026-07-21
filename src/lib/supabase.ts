import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type CatalogItem = {
  name: string;
  price: string;
  category: string;
  description: string;
  photo: string;
};

export type Catalog = {
  id: string;
  business_name: string;
  business_type: string;
  theme: string;
  items: CatalogItem[];
  created_at: string;
};
