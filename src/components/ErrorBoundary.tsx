import { Component, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      const isMissingEnv =
        this.state.error?.message?.toLowerCase().includes("supabase") ||
        this.state.error?.message?.toLowerCase().includes("url") ||
        this.state.error?.message?.toLowerCase().includes("invalid");

      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
          <div className="max-w-md w-full rounded-2xl border border-red-200 bg-white p-8 shadow-lg text-center">
            <div className="h-14 w-14 rounded-full bg-red-50 grid place-items-center mx-auto">
              <AlertTriangle className="h-7 w-7 text-red-500" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-slate-900">
              Aplikasi Gagal Dimuat
            </h1>

            {isMissingEnv ? (
              <>
                <p className="mt-2 text-slate-500 text-sm leading-relaxed">
                  Koneksi ke Supabase gagal. Pastikan file{" "}
                  <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-xs">
                    .env
                  </code>{" "}
                  sudah diisi dengan kredensial yang benar.
                </p>
                <div className="mt-5 text-left rounded-xl bg-slate-900 p-4 text-xs font-mono text-slate-300 space-y-1">
                  <p className="text-slate-500"># .env</p>
                  <p>
                    <span className="text-emerald-400">VITE_SUPABASE_URL</span>
                    =https://xxxx.supabase.co
                  </p>
                  <p>
                    <span className="text-emerald-400">
                      VITE_SUPABASE_ANON_KEY
                    </span>
                    =eyJhbGci...
                  </p>
                </div>
                <p className="mt-4 text-xs text-slate-400">
                  Setelah mengubah .env, restart dev server dengan{" "}
                  <code className="font-mono bg-slate-100 px-1 rounded">
                    npm run dev
                  </code>
                </p>
              </>
            ) : (
              <p className="mt-2 text-slate-500 text-sm leading-relaxed">
                {this.state.error?.message ?? "Terjadi kesalahan yang tidak diketahui."}
              </p>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
