import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { FORM_LIMITS } from "@/lib/formRules";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security";

export async function POST(
  request: Request,
  context: { params: { slug: string } }
) {
  const ip = getClientIp(request);
  const slug = context.params.slug;
  const limit = checkRateLimit(`order:${ip}:${slug}`, 10, 60 * 1000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSec);
  }

  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ ok: false }, { status: 503 });
    }
    const body = await request.json().catch(() => ({}));
    const rawTotal = Number(body?.total_amount);
    const totalAmount = Number.isFinite(rawTotal)
      ? Math.min(FORM_LIMITS.itemPrice.max, Math.max(0, Math.round(rawTotal)))
      : 0;
    const rawCount = Number(body?.item_count);
    const itemCount = Number.isFinite(rawCount)
      ? Math.min(500, Math.max(0, Math.round(rawCount)))
      : 0;
    const tableLabel =
      typeof body?.table_label === "string" && body.table_label.trim()
        ? body.table_label.trim().slice(0, 40)
        : null;

    const sql = getDb();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    const catalogRows = isUuid
      ? await sql`SELECT id FROM catalogs WHERE id = ${slug}::uuid OR slug = ${slug} LIMIT 1`
      : await sql`SELECT id FROM catalogs WHERE slug = ${slug} LIMIT 1`;

    if (catalogRows.length === 0) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    await sql`
      INSERT INTO order_events (catalog_id, total_amount, item_count, table_label)
      VALUES (${String(catalogRows[0].id)}::uuid, ${totalAmount}, ${itemCount}, ${tableLabel})
    `;

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
