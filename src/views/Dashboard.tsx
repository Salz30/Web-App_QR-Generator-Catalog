import { useEffect, useState } from "react";
import { supabase, type Catalog } from "../lib/supabase";
import { 
  QrCode, 
  Plus, 
  ExternalLink, 
  Edit2, 
  Trash2, 
  Copy, 
  LogOut, 
  Eye, 
  ShoppingBag, 
  Loader2, 
  User, 
  ChevronRight,
  TrendingUp
} from "lucide-react";
import { getBusinessType } from "../lib/businessTypes";

type Props = {
  userEmail: string;
  onEditCatalog: (id: string) => void;
  onViewCatalog: (slugOrId: string) => void;
  onCreateNew: () => void;
  onLogout: () => void;
};

type CatalogWithStats = Catalog & {
  itemCount: number;
  viewCount: number;
  viewsByDate: { [dateStr: string]: number };
};

export function Dashboard({ userEmail, onEditCatalog, onViewCatalog, onCreateNew, onLogout }: Props) {
  const [catalogs, setCatalogs] = useState<CatalogWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null); // tracks catalog ID being duplicated/deleted

  const fetchCatalogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User tidak terautentikasi.");

      // Fetch catalogs
      const { data: catalogsData, error: catError } = await supabase
        .from("catalogs")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

      if (catError) throw catError;

      const enriched: CatalogWithStats[] = [];

      for (const cat of (catalogsData || [])) {
        // Fetch items count
        const { count: itemCount } = await supabase
          .from("items")
          .select("*", { count: "exact", head: true })
          .eq("catalog_id", cat.id);

        // Fetch views count
        const { count: viewCount } = await supabase
          .from("catalog_views")
          .select("*", { count: "exact", head: true })
          .eq("catalog_id", cat.id);

        // Fetch views in last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const { data: viewsData } = await supabase
          .from("catalog_views")
          .select("viewed_at")
          .eq("catalog_id", cat.id)
          .gte("viewed_at", sevenDaysAgo.toISOString());

        const viewsByDate: { [dateStr: string]: number } = {};
        // Initialize last 7 days
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const key = d.toLocaleDateString("id-ID", { weekday: "short" });
          viewsByDate[key] = 0;
        }

        (viewsData || []).forEach((v) => {
          const d = new Date(v.viewed_at);
          const key = d.toLocaleDateString("id-ID", { weekday: "short" });
          if (key in viewsByDate) {
            viewsByDate[key]++;
          }
        });

        enriched.push({
          ...cat,
          itemCount: itemCount || 0,
          viewCount: viewCount || 0,
          viewsByDate
        });
      }

      setCatalogs(enriched);
    } catch (err: any) {
      setError(err.message || "Gagal memuat katalog.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalogs();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus katalog ini beserta semua item di dalamnya?")) {
      return;
    }
    setActionLoading(id);
    const { error } = await supabase.from("catalogs").delete().eq("id", id);
    setActionLoading(null);
    if (error) {
      alert("Gagal menghapus katalog: " + error.message);
    } else {
      setCatalogs((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const handleDuplicate = async (catalog: CatalogWithStats) => {
    setActionLoading(catalog.id);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User tidak terautentikasi.");

      const newSlug = `${catalog.slug || "katalog"}-copy-${Math.random().toString(36).substring(2, 6)}`;
      
      // 1. Insert new catalog
      const { data: newCat, error: catError } = await supabase
        .from("catalogs")
        .insert({
          owner_id: user.id,
          business_name: `${catalog.business_name} (Copy)`,
          business_type: catalog.business_type,
          theme_color: catalog.theme_color,
          language: catalog.language,
          whatsapp_number: catalog.whatsapp_number,
          slug: newSlug
        })
        .select()
        .single();

      if (catError) throw catError;

      // 2. Fetch original items
      const { data: originalItems, error: itemsError } = await supabase
        .from("items")
        .select("*")
        .eq("catalog_id", catalog.id);

      if (itemsError) throw itemsError;

      // 3. Duplicate items if they exist
      if (originalItems && originalItems.length > 0) {
        const duplicatedItems = originalItems.map((item) => ({
          catalog_id: newCat.id,
          name: item.name,
          price: item.price,
          category: item.category,
          description: item.description,
          photo_url: item.photo_url,
          status: item.status,
          badge: item.badge
        }));

        const { error: insertError } = await supabase.from("items").insert(duplicatedItems);
        if (insertError) throw insertError;
      }

      // Refresh catalogs list and go to edit mode for the duplicated catalog
      onEditCatalog(newCat.id);
    } catch (err: any) {
      alert("Gagal menduplikasi katalog: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/60 shadow-sm backdrop-blur-md bg-white/95">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-slate-900 text-white grid place-items-center">
              <QrCode className="h-5 w-5" />
            </div>
            <span className="font-bold text-slate-900 text-base tracking-tight">QR Catalog Maker</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/50">
              <User className="h-3.5 w-3.5 text-slate-500" />
              <span className="text-xs font-medium text-slate-600">{userEmail}</span>
            </div>
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-rose-600 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Dashboard Anda</h1>
            <p className="mt-1 text-sm text-slate-500">Kelola katalog dan pantau statistik performa usaha Anda.</p>
          </div>
          <button
            onClick={onCreateNew}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 hover:bg-slate-800 hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            <Plus className="h-4 w-4" />
            Buat Katalog Baru
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
            <p className="text-slate-400 text-sm">Memuat katalog...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700 max-w-lg mx-auto">
            <p className="font-semibold mb-2">Error</p>
            <p className="text-sm">{error}</p>
            <button 
              onClick={fetchCatalogs} 
              className="mt-4 px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700 transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        ) : catalogs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/50 p-8 shadow-sm max-w-lg mx-auto">
            <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-4">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">Belum ada katalog</h3>
            <p className="text-sm text-slate-400 mt-2">Anda belum membuat katalog digital untuk usaha Anda.</p>
            <button
              onClick={onCreateNew}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Buat Katalog Pertama Anda
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {catalogs.map((cat) => {
              const bizInfo = getBusinessType(cat.business_type);
              const BizIcon = bizInfo.icon;
              const hasViews = Object.values(cat.viewsByDate).some(v => v > 0);

              return (
                <div 
                  key={cat.id} 
                  className="bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                >
                  {/* Top: Card Header */}
                  <div className="p-6 border-b border-slate-100 flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-slate-100 text-slate-800 grid place-items-center shrink-0">
                      <BizIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-slate-900 truncate">{cat.business_name}</h2>
                        <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                          {bizInfo.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 truncate font-mono">
                        Slug: {cat.slug || cat.id}
                      </p>
                    </div>
                  </div>

                  {/* Middle: Stats */}
                  <div className="px-6 py-4 bg-slate-50/50 grid grid-cols-2 gap-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 grid place-items-center shrink-0">
                        <ShoppingBag className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Item</p>
                        <p className="text-sm font-bold text-slate-800">{cat.itemCount}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-sky-50 text-sky-600 grid place-items-center shrink-0">
                        <Eye className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Views Kunjungan</p>
                        <p className="text-sm font-bold text-slate-800">{cat.viewCount}</p>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Simple Sparkline Chart for Analytics */}
                  <div className="p-6 border-b border-slate-100">
                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 mb-4">
                      <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
                      <span>Tren Kunjungan (7 Hari Terakhir)</span>
                    </div>

                    {hasViews ? (
                      <div className="flex items-end justify-between h-20 px-2 gap-2 pt-2">
                        {Object.entries(cat.viewsByDate).map(([date, count]) => {
                          const maxCount = Math.max(...Object.values(cat.viewsByDate)) || 1;
                          const heightPct = (count / maxCount) * 100;
                          return (
                            <div key={date} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                              {/* Tooltip */}
                              <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[9px] font-semibold px-2 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-10">
                                {count} views
                              </div>
                              {/* Bar */}
                              <div 
                                style={{ height: `${Math.max(heightPct, 5)}%` }} 
                                className="w-full bg-slate-900 hover:bg-emerald-600 rounded-t-sm transition-all duration-300"
                              />
                              {/* Date Label */}
                              <span className="text-[9px] text-slate-400 mt-1 font-medium">{date}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="h-20 flex items-center justify-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                        <p className="text-[11px] text-slate-400">Belum ada aktivitas kunjungan.</p>
                      </div>
                    )}
                  </div>

                  {/* Bottom: Action Buttons */}
                  <div className="p-6 mt-auto flex flex-wrap gap-2">
                    <button
                      onClick={() => onViewCatalog(cat.slug || cat.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors shrink-0"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Lihat Halaman
                    </button>
                    <button
                      onClick={() => onEditCatalog(cat.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-bold text-white transition-colors shrink-0"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit Detail
                    </button>
                    <button
                      onClick={() => handleDuplicate(cat)}
                      disabled={actionLoading === cat.id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors shrink-0 disabled:opacity-50"
                    >
                      {actionLoading === cat.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Duplikat
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      disabled={actionLoading === cat.id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 hover:border-rose-300 bg-rose-50 hover:bg-rose-100 px-4 py-2.5 text-xs font-bold text-rose-700 transition-colors ml-auto shrink-0 disabled:opacity-50"
                      aria-label="Hapus Katalog"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
