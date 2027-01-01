import { getDb, isDatabaseConfigured } from "./db";
import { getLast7DaysKeys } from "./format";
import type { Catalog, CatalogItem, CatalogWithStats } from "./types";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function normalizeItem(row: Record<string, unknown>): CatalogItem {
  return {
    id: String(row.id),
    catalog_id: String(row.catalog_id),
    name: String(row.name),
    price: Number(row.price ?? 0),
    compare_at_price: row.compare_at_price != null ? Number(row.compare_at_price) : null,
    category: String(row.category || "Lainnya"),
    description: row.description ? String(row.description) : null,
    photo_url: row.photo_url ? String(row.photo_url) : null,
    status: row.status === "sold_out" ? "sold_out" : "available",
    badge:
      row.badge === "best_seller" || row.badge === "new" || row.badge === "promo"
        ? row.badge
        : "none",
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function normalizeCatalog(row: Record<string, unknown>): Catalog {
  const layoutRaw = String(row.layout_style || "menu_list");
  const layout_style =
    layoutRaw === "visual_grid" || layoutRaw === "boutique" || layoutRaw === "price_list"
      ? layoutRaw
      : "menu_list";
  const appearance_mode = row.appearance_mode === "dark" ? "dark" : "light";

  return {
    id: String(row.id),
    owner_id: String(row.owner_id),
    business_name: String(row.business_name),
    business_type: String(row.business_type),
    description: row.description ? String(row.description) : null,
    address: row.address ? String(row.address) : null,
    theme_color: String(row.theme_color || "fresh-green"),
    custom_color: row.custom_color ? String(row.custom_color) : null,
    appearance_mode,
    layout_style,
    language: row.language === "en" ? "en" : "id",
    slug: String(row.slug),
    whatsapp_number: row.whatsapp_number ? String(row.whatsapp_number) : null,
    logo_url: row.logo_url ? String(row.logo_url) : null,
    is_published: row.is_published !== false,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function getPublicCatalogBySlugOrId(slugOrId: string): Promise<Catalog | null> {
  if (!isDatabaseConfigured()) return null;
  const sql = getDb();
  const isUuid = UUID_REGEX.test(slugOrId);

  const catalogRows = isUuid
    ? await sql`
        SELECT * FROM catalogs
        WHERE (id = ${slugOrId}::uuid OR slug = ${slugOrId})
        LIMIT 1
      `
    : await sql`
        SELECT * FROM catalogs
        WHERE slug = ${slugOrId}
        LIMIT 1
      `;

  if (catalogRows.length === 0) return null;
  const catalog = normalizeCatalog(catalogRows[0] as Record<string, unknown>);

  const itemRows = await sql`
    SELECT * FROM items
    WHERE catalog_id = ${catalog.id}::uuid
    ORDER BY sort_order ASC, created_at ASC
  `;

  catalog.items = itemRows.map((r) => normalizeItem(r as Record<string, unknown>));
  return catalog;
}

export async function getOwnerCatalogById(
  catalogId: string,
  ownerId: string
): Promise<Catalog | null> {
  if (!UUID_REGEX.test(catalogId)) return null;
  const sql = getDb();

  const rows = await sql`
    SELECT * FROM catalogs
    WHERE id = ${catalogId}::uuid AND owner_id = ${ownerId}::uuid
    LIMIT 1
  `;

  if (rows.length === 0) return null;
  const catalog = normalizeCatalog(rows[0] as Record<string, unknown>);

  const itemRows = await sql`
    SELECT * FROM items
    WHERE catalog_id = ${catalog.id}::uuid
    ORDER BY sort_order ASC, created_at ASC
  `;

  catalog.items = itemRows.map((r) => normalizeItem(r as Record<string, unknown>));
  return catalog;
}

export async function getOwnerCatalogsWithStats(ownerId: string): Promise<CatalogWithStats[]> {
  const sql = getDb();

  const rows = await sql`
    SELECT
      c.*,
      COALESCE(i.item_count, 0)::int AS item_count,
      COALESCE(v.view_count, 0)::int AS view_count,
      COALESCE(o.order_click_count, 0)::int AS order_click_count
    FROM catalogs c
    LEFT JOIN (
      SELECT catalog_id, COUNT(*)::int AS item_count
      FROM items
      GROUP BY catalog_id
    ) i ON i.catalog_id = c.id
    LEFT JOIN (
      SELECT catalog_id, COUNT(*)::int AS view_count
      FROM catalog_views
      GROUP BY catalog_id
    ) v ON v.catalog_id = c.id
    LEFT JOIN (
      SELECT catalog_id, COUNT(*)::int AS order_click_count
      FROM order_events
      GROUP BY catalog_id
    ) o ON o.catalog_id = c.id
    WHERE c.owner_id = ${ownerId}::uuid
    ORDER BY c.created_at DESC
  `;

  if (rows.length === 0) return [];

  // Single aggregated query for last 7 days views across all owner catalogs
  const dailyRows = await sql`
    SELECT
      cv.catalog_id,
      to_char(cv.viewed_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') AS view_date,
      COUNT(*)::int AS count
    FROM catalog_views cv
    INNER JOIN catalogs c ON c.id = cv.catalog_id
    WHERE c.owner_id = ${ownerId}::uuid
      AND cv.viewed_at >= now() - interval '7 days'
    GROUP BY cv.catalog_id, view_date
  `;

  const dayKeys = getLast7DaysKeys();
  const viewsMap = new Map<string, Map<string, number>>();
  for (const r of dailyRows) {
    const cid = String(r.catalog_id);
    const vdate = String(r.view_date);
    const cnt = Number(r.count ?? 0);
    if (!viewsMap.has(cid)) viewsMap.set(cid, new Map());
    viewsMap.get(cid)!.set(vdate, cnt);
  }

  return rows.map((row) => {
    const r = row as Record<string, unknown>;
    const base = normalizeCatalog(r);
    const perDay = viewsMap.get(base.id);
    return {
      ...base,
      item_count: Number(r.item_count ?? 0),
      view_count: Number(r.view_count ?? 0),
      order_click_count: Number(r.order_click_count ?? 0),
      views_last_7_days: dayKeys.map((dk) => ({
        date: dk.date,
        label: dk.label,
        count: perDay?.get(dk.date) ?? 0,
      })),
    };
  });
}
