import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Public landing page. Built as static files and published to GitHub Pages (vaiving.com).
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: { outDir: 'dist', assetsInlineLimit: 0 },
});
