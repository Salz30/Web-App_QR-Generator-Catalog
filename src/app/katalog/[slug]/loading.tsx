export default function CatalogLoading() {
  return (
    <div className="min-h-screen bg-slate-50 max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="h-44 rounded-3xl bg-slate-200/80 animate-pulse relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-shimmer" />
      </div>

      <div className="flex gap-2 py-2 overflow-x-auto scrollbar-none">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-8 w-24 bg-slate-200/80 rounded-full shrink-0 animate-pulse"
          />
        ))}
      </div>

      <div className="h-5 w-32 bg-slate-200/80 rounded animate-pulse" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm animate-pulse"
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-slate-200 shrink-0" />
            <div className="flex-1 space-y-2 py-1">
              <div className="h-4 bg-slate-200 rounded w-3/4" />
              <div className="h-3 bg-slate-200 rounded w-1/2" />
              <div className="h-3.5 bg-slate-200 rounded w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
