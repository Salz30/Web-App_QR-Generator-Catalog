import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security";

export async function POST(
  request: Request,
  context: { params: { slug: string } }
) {
  const ip = getClientIp(request);
  const slug = context.params.slug;
  const limit = checkRateLimit(`view:${ip}:${slug}`, 20, 60 * 1000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSec);
  }

  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ ok: false }, { status: 503 });
    }
    let tableLabel: string | null = null;
    try {
      const body = await request.json();
      if (typeof body?.table_label === "string" && body.table_label.trim()) {
        tableLabel = body.table_label.trim().slice(0, 40);
      }
    } catch {
      // optional JSON body
    }

    const sql = getDb();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    const catalogRows = isUuid
      ? await sql`SELECT id FROM catalogs WHERE id = ${slug}::uuid OR slug = ${slug} LIMIT 1`
      : await sql`SELECT id FROM catalogs WHERE slug = ${slug} LIMIT 1`;

    if (catalogRows.length === 0) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    await sql`
      INSERT INTO catalog_views (catalog_id, table_label)
      VALUES (${String(catalogRows[0].id)}::uuid, ${tableLabel})
    `;

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
