import { useEffect, useState } from "react";
import { supabase, type Catalog } from "./lib/supabase";
import { Home } from "./views/Home";
import { Builder } from "./views/Builder";
import { CatalogView } from "./views/CatalogView";
import { Login } from "./views/Login";
import { Register } from "./views/Register";
import { Dashboard } from "./views/Dashboard";
import type { User } from "@supabase/supabase-js";

type Route =
  | { name: "home" }
  | { name: "login" }
  | { name: "register" }
  | { name: "dashboard" }
  | { name: "builder"; editId?: string }
  | { name: "catalog"; id: string; isCreated?: boolean };

function parseHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, "");
  if (!hash) return { name: "home" };

  const [pathStr, queryStr] = hash.split("?");
  const parts = pathStr.split("/");
  
  const params = new URLSearchParams(queryStr || "");
  const isCreated = params.get("created") === "true";
  const editId = params.get("edit") || undefined;

  if (parts[0] === "buat") return { name: "builder", editId };
  if (parts[0] === "login") return { name: "login" };
  if (parts[0] === "register") return { name: "register" };
  if (parts[0] === "dashboard") return { name: "dashboard" };
  if (parts[0] === "katalog" && parts[1]) {
    return { name: "catalog", id: parts[1], isCreated };
  }
  return { name: "home" };
}

function App() {
  const [route, setRoute] = useState<Route>(parseHash());
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const go = (path: string) => {
    window.location.hash = path;
  };

  // Monitor auth state changes
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Sync route on hashchange
  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash());
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Fetch catalog on public catalog route
  useEffect(() => {
    if (route.name !== "catalog") {
      setCatalog(null);
      return;
    }
    let active = true;
    setLoading(true);
    (async () => {
      // Query catalogs joining items
      const query = supabase
        .from("catalogs")
        .select("*, items(*)");

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(route.id);
      if (isUuid) {
        query.or(`id.eq.${route.id},slug.eq.${route.id}`);
      } else {
        query.eq("slug", route.id);
      }

      const { data, error } = await query.maybeSingle();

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

  // Auth Routing Guards
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      // If anonymous tries to access dashboard or builder, send to login
      if (route.name === "dashboard" || route.name === "builder") {
        go("/login");
      }
    } else {
      // If authenticated tries to access login or register, send to dashboard
      if (route.name === "login" || route.name === "register" || route.name === "home") {
        go("/dashboard");
      }
    }
  }, [user, route.name, authLoading]);

  if (authLoading) return <LoadingScreen message="Memeriksa sesi..." />;

  // Render Screens based on route
  if (route.name === "home") {
    return <Home onBuild={() => go(user ? "/buat" : "/login")} />;
  }

  if (route.name === "login") {
    return (
      <Login
        onSuccess={() => go("/dashboard")}
        onNavigateRegister={() => go("/register")}
        onHome={() => go("/")}
      />
    );
  }

  if (route.name === "register") {
    return (
      <Register
        onSuccess={() => go("/dashboard")}
        onNavigateLogin={() => go("/login")}
        onHome={() => go("/")}
      />
    );
  }

  if (route.name === "dashboard") {
    if (!user) return null; // Guarded above
    return (
      <Dashboard
        userEmail={user.email ?? ""}
        onEditCatalog={(id) => go(`/buat?edit=${id}`)}
        onViewCatalog={(slugOrId) => go(`/katalog/${slugOrId}`)}
        onCreateNew={() => go("/buat")}
        onLogout={async () => {
          await supabase.auth.signOut();
          go("/");
        }}
      />
    );
  }

  if (route.name === "builder") {
    if (!user) return null; // Guarded above
    return (
      <Builder
        editId={route.editId}
        onPublished={(id) => {
          // Redirect to catalog page with owner flag to show QR code manager
          go(`/katalog/${id}?created=true`);
        }}
        onHome={() => go("/dashboard")}
      />
    );
  }

  if (route.name === "catalog") {
    if (loading) return <LoadingScreen message="Memuat katalog…" />;
    if (!catalog) return <NotFound onHome={() => go("/")} />;
    
    // Check if the current user is the owner of the catalog
    const isCatalogOwner = user && catalog.owner_id === user.id;

    return (
      <CatalogView
        catalog={catalog}
        isOwner={!!route.isCreated || !!isCatalogOwner}
        onHome={() => go(user ? "/dashboard" : "/")}
        onBuild={() => go(user ? "/buat" : "/login")}
      />
    );
  }

  return <Home onBuild={() => go(user ? "/buat" : "/login")} />;
}

function LoadingScreen({ message = "Memuat…" }: { message?: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 rounded-full border-4 border-slate-200 border-t-slate-700 animate-spin" />
        <p className="text-slate-500 text-sm">{message}</p>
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
