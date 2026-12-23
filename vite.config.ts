import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import pkg from './package.json';

// base relatif: bisa dibuka dari Cloudflare Pages, GitHub Pages, maupun di dalam APK
export default defineConfig({
  base: './',
  plugins: [react()],
  define: { __VERSION__: JSON.stringify(pkg.version) },
  build: { chunkSizeWarningLimit: 1200 },
});
