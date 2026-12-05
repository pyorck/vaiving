import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Private admin. Never published to GitHub Pages: the API server serves it, only after login.
// In development, Vite forwards /api and the login page to the local API server (port 3001).
export default defineConfig({
  plugins: [react()],
  base: '/admin/',
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
      '/admin/login': 'http://localhost:3001',
    },
  },
  build: { outDir: 'dist' },
});
