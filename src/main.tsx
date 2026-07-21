import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { supabaseConfigured } from './lib/supabase.ts';
import './index.css';

const rootEl = document.getElementById('root')!;

// Jika Supabase belum dikonfigurasi, tampilkan halaman error langsung
if (!supabaseConfigured) {
  rootEl.innerHTML = `
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f8fafc;font-family:sans-serif;padding:24px">
      <div style="max-width:420px;width:100%;border:1px solid #fecaca;border-radius:16px;background:#fff;padding:32px;text-align:center;box-shadow:0 4px 24px #0001">
        <div style="font-size:40px;margin-bottom:12px">⚠️</div>
        <h2 style="margin:0 0 8px;color:#1e293b;font-size:18px">Konfigurasi Supabase Belum Lengkap</h2>
        <p style="color:#64748b;font-size:14px;line-height:1.6;margin:0 0 20px">
          File <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px">.env</code> belum dikonfigurasi dengan benar.
        </p>
        <div style="background:#0f172a;border-radius:10px;padding:16px;text-align:left;font-family:monospace;font-size:12px;color:#94a3b8;line-height:2">
          <span style="color:#64748b"># .env</span><br>
          <span style="color:#34d399">VITE_SUPABASE_URL</span>=https://xxxx.supabase.co<br>
          <span style="color:#34d399">VITE_SUPABASE_ANON_KEY</span>=eyJhbGci...
        </div>
        <p style="color:#94a3b8;font-size:12px;margin:16px 0 0">
          Setelah mengubah .env, restart dev server: <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px">npm run dev</code>
        </p>
      </div>
    </div>
  `;
} else {
  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
}
