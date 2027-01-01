-- =====================================================
-- QR Catalog Maker v3 — Neon PostgreSQL Schema
-- =====================================================
-- Jalankan SQL ini di Neon SQL Editor (sekali saja).

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users (Auth Mandiri)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  full_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Catalogs
CREATE TABLE IF NOT EXISTS catalogs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  business_type text NOT NULL,
  description text,
  address text,
  theme_color text NOT NULL DEFAULT 'fresh-green',
  custom_color text,
  appearance_mode text NOT NULL DEFAULT 'light' CHECK (appearance_mode IN ('light', 'dark')),
  layout_style text NOT NULL DEFAULT 'menu_list' CHECK (layout_style IN ('menu_list', 'visual_grid', 'boutique', 'price_list')),
  language text NOT NULL DEFAULT 'id' CHECK (language IN ('id', 'en')),
  slug text NOT NULL UNIQUE,
  whatsapp_number text,
  logo_url text,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Items
CREATE TABLE IF NOT EXISTS items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  catalog_id uuid NOT NULL REFERENCES catalogs(id) ON DELETE CASCADE,
  name text NOT NULL,
  price numeric(12, 0) NOT NULL DEFAULT 0,
  compare_at_price numeric(12, 0),
  category text NOT NULL DEFAULT 'Lainnya',
  description text,
  photo_url text,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold_out')),
  badge text NOT NULL DEFAULT 'none' CHECK (badge IN ('none', 'best_seller', 'new', 'promo')),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Catalog Views (Analytics kunjungan)
CREATE TABLE IF NOT EXISTS catalog_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  catalog_id uuid NOT NULL REFERENCES catalogs(id) ON DELETE CASCADE,
  table_label text,
  viewed_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Order Events (Analytics klik kirim pesanan WhatsApp)
CREATE TABLE IF NOT EXISTS order_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  catalog_id uuid NOT NULL REFERENCES catalogs(id) ON DELETE CASCADE,
  total_amount numeric(12, 0) NOT NULL DEFAULT 0,
  item_count integer NOT NULL DEFAULT 0,
  table_label text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes untuk performa query dashboard & halaman publik
CREATE INDEX IF NOT EXISTS idx_catalogs_owner ON catalogs(owner_id);
CREATE INDEX IF NOT EXISTS idx_items_catalog ON items(catalog_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_views_catalog_date ON catalog_views(catalog_id, viewed_at);
CREATE INDEX IF NOT EXISTS idx_orders_catalog_date ON order_events(catalog_id, created_at);
