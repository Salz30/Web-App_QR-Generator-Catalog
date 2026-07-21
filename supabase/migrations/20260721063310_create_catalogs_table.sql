/*
# Create catalogs table (single-tenant, no auth)

1. New Tables
- `catalogs`
  - `id` (uuid, primary key) — used as the public shareable slug in the catalog URL / QR target.
  - `business_name` (text, not null) — name of the UMKM business/store.
  - `business_type` (text, not null) — category of business (F&B, Bunga, Mainan, Pakaian, Jasa, Lainnya).
  - `theme` (text, not null default 'emerald') — chosen color theme key for the catalog display.
  - `items` (jsonb, not null default '[]') — array of catalog items: { name, price, category, description, photo (data URL) }.
  - `created_at` (timestamptz, default now()).
2. Security
- Enable RLS on `catalogs`.
- Allow anon + authenticated full CRUD because catalogs are intentionally public/shareable (no sign-in screen). Anyone with the link can view; the creator generates by inserting. This is a single-tenant public catalog app per the PRD.
*/

CREATE TABLE IF NOT EXISTS catalogs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  business_type text NOT NULL,
  theme text NOT NULL DEFAULT 'emerald',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE catalogs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_catalogs" ON catalogs;
CREATE POLICY "anon_select_catalogs" ON catalogs FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_catalogs" ON catalogs;
CREATE POLICY "anon_insert_catalogs" ON catalogs FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_catalogs" ON catalogs;
CREATE POLICY "anon_update_catalogs" ON catalogs FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_catalogs" ON catalogs;
CREATE POLICY "anon_delete_catalogs" ON catalogs FOR DELETE
  TO anon, authenticated USING (true);
