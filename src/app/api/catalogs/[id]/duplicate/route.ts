import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getOwnerCatalogById } from "@/lib/catalogQueries";
import { getDb } from "@/lib/db";
import {
  forbiddenOriginResponse,
  safeErrorMessage,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(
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

    const original = await getOwnerCatalogById(context.params.id, user.id);
    if (!original) {
      return NextResponse.json({ error: "Katalog tidak ditemukan." }, { status: 404 });
    }

    const sql = getDb();
    const rand = Math.random().toString(36).substring(2, 6);
    const baseSlug = original.slug.slice(0, 10).replace(/-$/, "");
    const newSlug = `${baseSlug}-${rand}`;

    const inserted = await sql`
      INSERT INTO catalogs (
        owner_id, business_name, business_type, description, address,
        theme_color, custom_color, appearance_mode, layout_style,
        language, slug, whatsapp_number, logo_url, is_published
      )
      VALUES (
        ${user.id}::uuid,
        ${`${original.business_name.slice(0, 38)} (Copy)`},
        ${original.business_type},
        ${original.description},
        ${original.address},
        ${original.theme_color},
        ${original.custom_color},
        ${original.appearance_mode},
        ${original.layout_style},
        ${original.language},
        ${newSlug},
        ${original.whatsapp_number},
        ${original.logo_url},
        ${original.is_published}
      )
      RETURNING id, slug
    `;

    const newCatalogId = String(inserted[0].id);

    for (let i = 0; i < (original.items?.length ?? 0); i++) {
      const it = original.items![i];
      await sql`
        INSERT INTO items (
          catalog_id, name, price, compare_at_price, category,
          description, photo_url, status, badge, sort_order
        )
        VALUES (
          ${newCatalogId}::uuid,
          ${it.name},
          ${it.price},
          ${it.compare_at_price},
          ${it.category},
          ${it.description},
          ${it.photo_url},
          ${it.status},
          ${it.badge},
          ${it.sort_order ?? i}
        )
      `;
    }

    return NextResponse.json({ id: newCatalogId, slug: newSlug }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(err, "Gagal menduplikasi katalog.", "POST /api/catalogs/[id]/duplicate") },
      { status: 500 }
    );
  }
}
