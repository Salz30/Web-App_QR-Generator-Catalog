import { NextResponse } from "next/server";
import { getPublicCatalogBySlugOrId } from "@/lib/catalogQueries";

export async function GET(
  _request: Request,
  context: { params: { slug: string } }
) {
  try {
    const catalog = await getPublicCatalogBySlugOrId(context.params.slug);
    if (!catalog) {
      return NextResponse.json({ error: "Katalog tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ catalog });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal memuat katalog.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
