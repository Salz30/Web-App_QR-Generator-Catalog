import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { checkSlugSafety } from "@/lib/formRules";
import { normalizeSlug } from "@/lib/format";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`check-slug:${ip}`, 40, 60 * 1000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSec);
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }

  const url = new URL(request.url);
  const rawSlug = url.searchParams.get("slug") || "";
  const excludeId = url.searchParams.get("excludeId") || "";

  const normalized = normalizeSlug(rawSlug);
  if (!normalized) {
    return NextResponse.json({ available: true, safe: true, normalized: "" });
  }

  const safety = checkSlugSafety(normalized);
  if (!safety.ok) {
    return NextResponse.json({
      available: false,
      safe: false,
      normalized,
      reason: safety.reason,
    });
  }

  try {
    const sql = getDb();
    const rows =
      excludeId && UUID_REGEX.test(excludeId)
        ? await sql`
            SELECT id FROM catalogs
            WHERE slug = ${normalized} AND id <> ${excludeId}::uuid
            LIMIT 1
          `
        : await sql`
            SELECT id FROM catalogs
            WHERE slug = ${normalized}
            LIMIT 1
          `;

    if (rows.length > 0) {
      return NextResponse.json({
        available: false,
        safe: true,
        normalized,
        reason: "Link khusus ini sudah dipakai usaha lain. Silakan tambahkan nama kota atau cabang.",
      });
    }

    return NextResponse.json({
      available: true,
      safe: true,
      normalized,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengecek ketersediaan link." },
      { status: 500 }
    );
  }
}
