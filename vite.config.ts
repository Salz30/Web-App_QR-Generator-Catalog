import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // lucide-react di-bundle menjadi satu file agar tidak diblokir ad blocker
    include: ['lucide-react'],
  },
});
