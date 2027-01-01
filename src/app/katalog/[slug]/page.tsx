import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getPublicCatalogBySlugOrId } from "@/lib/catalogQueries";
import { CatalogView } from "@/views/CatalogView";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const catalog = await getPublicCatalogBySlugOrId(params.slug);
  if (!catalog) {
    return {
      title: "Katalog tidak ditemukan — QR Catalog Maker",
    };
  }
  const desc =
    catalog.description ||
    `Lihat katalog lengkap ${catalog.business_name} (${catalog.business_type}) dan pesan langsung via WhatsApp.`;

  return {
    title: `${catalog.business_name} — Katalog Digital`,
    description: desc,
    openGraph: {
      title: `${catalog.business_name} — Katalog Digital`,
      description: desc,
      type: "website",
    },
  };
}

export default async function PublicCatalogPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { created?: string; meja?: string };
}) {
  const catalog = await getPublicCatalogBySlugOrId(params.slug);

  if (!catalog) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
        <div className="text-center max-w-md">
          <p className="text-6xl font-bold text-slate-300">404</p>
          <h1 className="mt-4 text-2xl font-bold text-slate-800">
            Katalog tidak ditemukan
          </h1>
          <p className="mt-2 text-slate-500 text-sm">
            Link katalog mungkin sudah tidak valid atau telah dihapus oleh pemiliknya.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  let user = null;
  try {
    user = await getSessionUser();
  } catch {
    user = null;
  }

  const isOwner = Boolean(
    searchParams.created === "true" || (user && user.id === catalog.owner_id)
  );

  return (
    <CatalogView
      catalog={catalog}
      isOwner={isOwner}
      isAuthenticated={Boolean(user)}
      tableLabel={searchParams.meja?.trim() || null}
    />
  );
}
