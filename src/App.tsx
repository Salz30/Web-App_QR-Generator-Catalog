import { useEffect, useState } from "react";
import { supabase, type Catalog } from "./lib/supabase";
import { Home } from "./views/Home";
import { Builder } from "./views/Builder";
import { CatalogView } from "./views/CatalogView";

type Route =
  | { name: "home" }
  | { name: "builder" }
  | { name: "catalog"; id: string };

function parseHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, "");
  if (!hash) return { name: "home" };
  const parts = hash.split("/");
  if (parts[0] === "buat") return { name: "builder" };
  if (parts[0] === "katalog" && parts[1]) return { name: "catalog", id: parts[1] };
  return { name: "home" };
}

function App() {
  const [route, setRoute] = useState<Route>(parseHash());
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(false);
  // true hanya saat pemilik baru saja selesai generate katalog
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash());
      // Reset isOwner saat navigasi manual (misal: tombol back / scan QR langsung)
      setIsOwner(false);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (route.name !== "catalog") {
      setCatalog(null);
      return;
    }
    let active = true;
    setLoading(true);
    (async () => {
      const { data, error } = await supabase
        .from("catalogs")
        .select("*")
        .eq("id", route.id)
        .maybeSingle();
      if (!active) return;
      if (error || !data) {
        setCatalog(null);
      } else {
        setCatalog(data as Catalog);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [route]);

  const go = (path: string) => {
    window.location.hash = path;
  };

  if (route.name === "home") return <Home onBuild={() => go("/buat")} />;
  if (route.name === "builder")
    return (
      <Builder
        onPublished={(id) => {
          // Tandai sebagai pemilik sebelum navigasi
          setIsOwner(true);
          go(`/katalog/${id}`);
        }}
        onHome={() => go("/")}
      />
    );
  if (route.name === "catalog") {
    if (loading) return <LoadingScreen />;
    if (!catalog) return <NotFound onHome={() => go("/")} />;
    return (
      <CatalogView
        catalog={catalog}
        isOwner={isOwner}
        onHome={() => go("/")}
        onBuild={() => go("/buat")}
      />
    );
  }
  return <Home onBuild={() => go("/buat")} />;
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 rounded-full border-4 border-slate-200 border-t-slate-700 animate-spin" />
        <p className="text-slate-500 text-sm">Memuat katalog…</p>
      </div>
    </div>
  );
}

function NotFound({ onHome }: { onHome: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
      <div className="text-center max-w-md">
        <p className="text-6xl font-bold text-slate-300">404</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-800">
          Katalog tidak ditemukan
        </h1>
        <p className="mt-2 text-slate-500">
          Link katalog mungkin sudah tidak valid atau salah ketik.
        </p>
        <button
          onClick={onHome}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-900 transition-colors"
        >
          Kembali ke Beranda
        </button>
      </div>
    </div>
  );
}

export default App;
