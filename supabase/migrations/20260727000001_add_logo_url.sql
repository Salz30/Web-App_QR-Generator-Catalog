ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS logo_url text;
NOTIFY pgrst, 'reload schema';
