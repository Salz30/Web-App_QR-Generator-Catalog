import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getOwnerCatalogsWithStats } from "@/lib/catalogQueries";
import { getDb } from "@/lib/db";
import {
  generateSlug,
  isValidWhatsApp,
  normalizeSlug,
  sanitizeWhatsApp,
} from "@/lib/format";
import {
  forbiddenOriginResponse,
  safeErrorMessage,
  verifySameOrigin,
} from "@/lib/security";
import { catalogInputSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
    }
    const catalogs = await getOwnerCatalogsWithStats(user.id);
    return NextResponse.json({ catalogs });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(err, "Gagal memuat katalog.", "GET /api/catalogs") },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return forbiddenOriginResponse();
  }

  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = catalogInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data katalog tidak valid." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const cleanWA = sanitizeWhatsApp(data.whatsapp_number);
    if (cleanWA && !isValidWhatsApp(cleanWA)) {
      return NextResponse.json(
        { error: "Nomor WhatsApp harus valid (contoh: 081234567890 atau 6281234567890)." },
        { status: 400 }
      );
    }

    const sql = getDb();
    let finalSlug = data.slug ? normalizeSlug(data.slug) : generateSlug(data.business_name);
    if (!finalSlug) finalSlug = generateSlug(data.business_name);

    const existingSlug = await sql`
      SELECT id FROM catalogs WHERE slug = ${finalSlug} LIMIT 1
    `;
    if (existingSlug.length > 0) {
      if (data.slug) {
        return NextResponse.json(
          { error: "Link khusus sudah digunakan oleh usaha lain. Silakan pilih nama lain." },
          { status: 409 }
        );
      }
      finalSlug = generateSlug(data.business_name);
    }

    const insertedCatalog = await sql`
      INSERT INTO catalogs (
        owner_id, business_name, business_type, description, address,
        theme_color, custom_color, appearance_mode, layout_style,
        language, slug, whatsapp_number, logo_url, is_published
      )
      VALUES (
        ${user.id}::uuid,
        ${data.business_name},
        ${data.business_type},
        ${data.description?.trim() || null},
        ${data.address?.trim() || null},
        ${data.theme_color},
        ${data.custom_color || null},
        ${data.appearance_mode || "light"},
        ${data.layout_style || "menu_list"},
        ${data.language},
        ${finalSlug},
        ${cleanWA},
        ${data.logo_url || null},
        ${data.is_published ?? true}
      )
      RETURNING id, slug
    `;

    const catalogId = String(insertedCatalog[0].id);
    const slug = String(insertedCatalog[0].slug);

    for (let i = 0; i < data.items.length; i++) {
      const it = data.items[i];
      const priceNum = it.price;
      const compareNum =
        it.compare_at_price !== null && it.compare_at_price > priceNum
          ? it.compare_at_price
          : null;

      await sql`
        INSERT INTO items (
          catalog_id, name, price, compare_at_price, category,
          description, photo_url, status, badge, sort_order
        )
        VALUES (
          ${catalogId}::uuid,
          ${it.name},
          ${priceNum},
          ${compareNum},
          ${it.category?.trim() || "Lainnya"},
          ${it.description?.trim() || null},
          ${it.photo_url || null},
          ${it.status || "available"},
          ${it.badge || "none"},
          ${it.sort_order ?? i}
        )
      `;
    }

    return NextResponse.json({ id: catalogId, slug }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(err, "Gagal membuat katalog.", "POST /api/catalogs") },
      { status: 500 }
    );
  }
}
