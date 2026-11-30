import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const api = 'http://127.0.0.1:8000';
const repo = 'https://github.com/khurrambhutto/finsight-rag-system';

// GitHub Pages has no backend, so the landing page's demo links point to the run instructions instead.
const pagesDemoLinks = (): Plugin => ({
  name: 'pages-demo-links',
  transformIndexHtml: html => html.replaceAll('href="/app/"', `href="${repo}#run-it-with-docker"`),
});

// Two pages: the static landing page at / and the React research app at /app/.
// The landing page's kit lives in public/assets, so app bundles go to /static to keep them apart.
// `vite build --mode pages` builds only the landing page for GitHub Pages, served under /finsight-rag-system/.
export default defineConfig(({ mode }) => {
  const pages = mode === 'pages';
  return {
    base: pages ? '/finsight-rag-system/' : '/',
    plugins: pages ? [react(), pagesDemoLinks()] : [react()],
    build: {
      assetsDir: 'static',
      outDir: pages ? 'dist-pages' : 'dist',
      rollupOptions: {
        input: pages
          ? { landing: resolve(__dirname, 'index.html') }
          : { landing: resolve(__dirname, 'index.html'), app: resolve(__dirname, 'app/index.html') },
      },
    },
    server: { proxy: { '/documents': api, '/questions': api, '/models': api, '/evaluations': api } },
  };
});
