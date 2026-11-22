import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const api = 'http://127.0.0.1:8000';

// Two pages: the static landing page at / and the React research app at /app/.
// The landing page's kit lives in public/assets, so app bundles go to /static to keep them apart.
export default defineConfig({
  plugins: [react()],
  build: {
    assetsDir: 'static',
    rollupOptions: {
      input: {
        landing: resolve(__dirname, 'index.html'),
        app: resolve(__dirname, 'app/index.html'),
      },
    },
  },
  server: { proxy: { '/documents': api, '/questions': api, '/models': api, '/evaluations': api } },
});
