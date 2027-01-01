"use client";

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
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
          <div className="max-w-md w-full rounded-2xl border border-red-200 bg-white p-8 shadow-lg text-center">
            <div className="h-14 w-14 rounded-full bg-red-50 grid place-items-center mx-auto">
              <AlertTriangle className="h-7 w-7 text-red-500" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-slate-900">
              Terjadi Kesalahan
            </h1>
            <p className="mt-2 text-slate-500 text-sm leading-relaxed">
              {this.state.error?.message ?? "Aplikasi mengalami kendala tak terduga."}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
