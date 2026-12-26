import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ base: './', publicDir: false, plugins: [react()], define: { __VERSION__: '"pratinjau"' }, build: { outDir: '/home/claude/work/pv', emptyOutDir: true, chunkSizeWarningLimit: 1200, rollupOptions: { input: 'pratinjau.html' } } });
