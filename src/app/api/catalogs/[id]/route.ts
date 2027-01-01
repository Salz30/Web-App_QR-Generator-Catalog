import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getOwnerCatalogById } from "@/lib/catalogQueries";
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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  context: { params: { id: string } }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
    }
    const catalog = await getOwnerCatalogById(context.params.id, user.id);
    if (!catalog) {
      return NextResponse.json({ error: "Katalog tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ catalog });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(err, "Gagal memuat katalog.", "GET /api/catalogs/[id]") },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: { id: string } }
) {
  if (!verifySameOrigin(request)) {
    return forbiddenOriginResponse();
  }

  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
    }
    const catalogId = context.params.id;
    if (!UUID_REGEX.test(catalogId)) {
      return NextResponse.json({ error: "ID katalog tidak valid." }, { status: 400 });
    }

    const sql = getDb();
    const ownerCheck = await sql`
      SELECT id FROM catalogs
      WHERE id = ${catalogId}::uuid AND owner_id = ${user.id}::uuid
      LIMIT 1
    `;
    if (ownerCheck.length === 0) {
      return NextResponse.json({ error: "Katalog tidak ditemukan." }, { status: 404 });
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

    const finalSlug = data.slug ? normalizeSlug(data.slug) : generateSlug(data.business_name);
    const existingSlug = await sql`
      SELECT id FROM catalogs
      WHERE slug = ${finalSlug} AND id <> ${catalogId}::uuid
      LIMIT 1
    `;
    if (existingSlug.length > 0) {
      return NextResponse.json(
        { error: "Link khusus sudah digunakan oleh usaha lain. Silakan pilih nama lain." },
        { status: 409 }
      );
    }

    await sql`
      UPDATE catalogs
      SET
        business_name = ${data.business_name},
        business_type = ${data.business_type},
        description = ${data.description?.trim() || null},
        address = ${data.address?.trim() || null},
        theme_color = ${data.theme_color},
        custom_color = ${data.custom_color || null},
        appearance_mode = ${data.appearance_mode || "light"},
        layout_style = ${data.layout_style || "menu_list"},
        language = ${data.language},
        slug = ${finalSlug},
        whatsapp_number = ${cleanWA},
        logo_url = ${data.logo_url || null},
        is_published = ${data.is_published ?? true},
        updated_at = now()
      WHERE id = ${catalogId}::uuid AND owner_id = ${user.id}::uuid
    `;

    // Upsert items while preserving existing item IDs
    const existingItems = await sql`
      SELECT id FROM items WHERE catalog_id = ${catalogId}::uuid
    `;
    const existingIds = new Set(existingItems.map((r) => String(r.id)));
    const keptIds = new Set<string>();

    for (let i = 0; i < data.items.length; i++) {
      const it = data.items[i];
      const priceNum = it.price;
      const compareNum =
        it.compare_at_price !== null && it.compare_at_price > priceNum
          ? it.compare_at_price
          : null;

      if (it.id && existingIds.has(it.id)) {
        keptIds.add(it.id);
        await sql`
          UPDATE items
          SET
            name = ${it.name},
            price = ${priceNum},
            compare_at_price = ${compareNum},
            category = ${it.category?.trim() || "Lainnya"},
            description = ${it.description?.trim() || null},
            photo_url = ${it.photo_url || null},
            status = ${it.status || "available"},
            badge = ${it.badge || "none"},
            sort_order = ${it.sort_order ?? i},
            updated_at = now()
          WHERE id = ${it.id}::uuid AND catalog_id = ${catalogId}::uuid
        `;
      } else {
        const inserted = await sql`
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
          RETURNING id
        `;
        keptIds.add(String(inserted[0].id));
      }
    }

    for (const oldId of existingIds) {
      if (!keptIds.has(oldId)) {
        await sql`
          DELETE FROM items
          WHERE id = ${oldId}::uuid AND catalog_id = ${catalogId}::uuid
        `;
      }
    }

    return NextResponse.json({ id: catalogId, slug: finalSlug });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(err, "Gagal memperbarui katalog.", "PATCH /api/catalogs/[id]") },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: { id: string } }
) {
  if (!verifySameOrigin(request)) {
    return forbiddenOriginResponse();
  }

  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
    }
    const catalogId = context.params.id;
    if (!UUID_REGEX.test(catalogId)) {
      return NextResponse.json({ error: "ID katalog tidak valid." }, { status: 400 });
    }

    const sql = getDb();
    const deleted = await sql`
      DELETE FROM catalogs
      WHERE id = ${catalogId}::uuid AND owner_id = ${user.id}::uuid
      RETURNING id
    `;

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Katalog tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(err, "Gagal menghapus katalog.", "DELETE /api/catalogs/[id]") },
      { status: 500 }
    );
  }
}
