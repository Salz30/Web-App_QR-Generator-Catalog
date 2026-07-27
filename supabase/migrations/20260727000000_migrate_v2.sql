-- 1. Tambah kolom baru di catalogs
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS theme_color text NOT NULL DEFAULT 'emerald';
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'id';
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS slug text UNIQUE;
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS whatsapp_number text;

-- Generate unique slug untuk data catalogs lama yang sudah ada
UPDATE catalogs 
SET slug = lower(regexp_replace(business_name, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substring(id::text from 1 for 8)
WHERE slug IS NULL;

-- 2. Buat tabel items baru
CREATE TABLE IF NOT EXISTS items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    catalog_id uuid NOT NULL REFERENCES catalogs(id) ON DELETE CASCADE,
    name text NOT NULL,
    price text NOT NULL,
    category text NOT NULL DEFAULT 'Lainnya',
    description text,
    photo_url text,
    status text NOT NULL DEFAULT 'available', -- 'available' | 'sold_out'
    badge text NOT NULL DEFAULT 'none',       -- 'none' | 'best_seller' | 'new' | 'promo'
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Migrasi data items dari JSONB catalogs ke tabel items baru (jika kolom items lama ada dan berisi data)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'catalogs' AND column_name = 'items'
    ) THEN
        INSERT INTO items (catalog_id, name, price, category, description, photo_url, status, badge)
        SELECT 
            c.id AS catalog_id,
            (item->>'name')::text AS name,
            (item->>'price')::text AS price,
            COALESCE((item->>'category')::text, 'Lainnya') AS category,
            (item->>'description')::text AS description,
            (item->>'photo')::text AS photo_url,
            'available' AS status,
            'none' AS badge
        FROM catalogs c,
        LATERAL jsonb_array_elements(c.items) AS item
        ON CONFLICT DO NOTHING;

        -- 4. Hapus kolom items lama di catalogs
        ALTER TABLE catalogs DROP COLUMN IF EXISTS items;
    END IF;
END $$;

-- 5. Buat tabel catalog_views
CREATE TABLE IF NOT EXISTS catalog_views (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    catalog_id uuid NOT NULL REFERENCES catalogs(id) ON DELETE CASCADE,
    viewed_at timestamptz NOT NULL DEFAULT now()
);

-- 6. RLS & Security Policy Updates
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE catalog_views ENABLE ROW LEVEL SECURITY;

-- Kebijakan RLS untuk catalogs
DROP POLICY IF EXISTS "anon_select_catalogs" ON catalogs;
CREATE POLICY "anon_select_catalogs" ON catalogs FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_catalogs" ON catalogs;
DROP POLICY IF EXISTS "user_insert_catalogs" ON catalogs;
CREATE POLICY "user_insert_catalogs" ON catalogs FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "user_update_catalogs" ON catalogs;
CREATE POLICY "user_update_catalogs" ON catalogs FOR UPDATE
  TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "user_delete_catalogs" ON catalogs;
CREATE POLICY "user_delete_catalogs" ON catalogs FOR DELETE
  TO authenticated USING (auth.uid() = owner_id);

-- Kebijakan RLS untuk items
DROP POLICY IF EXISTS "anon_select_items" ON items;
CREATE POLICY "anon_select_items" ON items FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "user_write_items" ON items;
CREATE POLICY "user_write_items" ON items FOR ALL
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM catalogs 
      WHERE catalogs.id = items.catalog_id AND catalogs.owner_id = auth.uid()
    )
  );

-- Kebijakan RLS untuk catalog_views
DROP POLICY IF EXISTS "anon_insert_views" ON catalog_views;
CREATE POLICY "anon_insert_views" ON catalog_views FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "user_select_views" ON catalog_views;
CREATE POLICY "user_select_views" ON catalog_views FOR SELECT
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM catalogs 
      WHERE catalogs.id = catalog_views.catalog_id AND catalogs.owner_id = auth.uid()
    )
  );
