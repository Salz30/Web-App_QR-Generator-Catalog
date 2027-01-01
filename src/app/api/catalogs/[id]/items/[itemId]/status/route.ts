import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  forbiddenOriginResponse,
  safeErrorMessage,
  verifySameOrigin,
} from "@/lib/security";
import { statusToggleSchema } from "@/lib/validation";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  context: { params: { id: string; itemId: string } }
) {
  if (!verifySameOrigin(request)) {
    return forbiddenOriginResponse();
  }

  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
    }

    const { id: catalogId, itemId } = context.params;
    if (!UUID_REGEX.test(catalogId) || !UUID_REGEX.test(itemId)) {
      return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    const parsed = statusToggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
    }

    const sql = getDb();
    const updated = await sql`
      UPDATE items i
      SET status = ${parsed.data.status}, updated_at = now()
      FROM catalogs c
      WHERE i.id = ${itemId}::uuid
        AND i.catalog_id = ${catalogId}::uuid
        AND c.id = i.catalog_id
        AND c.owner_id = ${user.id}::uuid
      RETURNING i.id, i.status
    `;

    if (updated.length === 0) {
      return NextResponse.json({ error: "Item tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ item: updated[0] });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(err, "Gagal mengubah status item.", "PATCH item status") },
      { status: 500 }
    );
  }
}
