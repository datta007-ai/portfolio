import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function resolveSiteUrl(mode: string): string {
  const procEnv =
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const loaded = loadEnv(mode, '.', '');
  const prodHost = procEnv.VERCEL_PROJECT_PRODUCTION_URL || loaded.VERCEL_PROJECT_PRODUCTION_URL;
  const previewHost = procEnv.VERCEL_URL || loaded.VERCEL_URL;
  const raw =
    loaded.VITE_SITE_URL ||
    procEnv.VITE_SITE_URL ||
    (prodHost ? `https://${prodHost}` : previewHost ? `https://${previewHost}` : 'https://ayyagaridatta.is-a.dev');
  return raw.replace(/\/+$/, '');
}

export default defineConfig(({ mode }) => {
  const siteUrl = resolveSiteUrl(mode);

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-site-url-assets',
        transformIndexHtml(html) {
          return html.replace(/__SITE_URL__/g, siteUrl);
        },
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'sitemap.xml',
            source: [
              '<?xml version="1.0" encoding="UTF-8"?>',
              '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
              '  <url>',
              `    <loc>${siteUrl}/</loc>`,
              '    <lastmod>2026-12-23</lastmod>',
              '    <changefreq>monthly</changefreq>',
              '    <priority>1.0</priority>',
              '  </url>',
              '</urlset>',
              '',
            ].join('\n'),
          });
          this.emitFile({
            type: 'asset',
            fileName: 'robots.txt',
            source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
          });
        },
      },
    ],
    build: {
      sourcemap: false,
      chunkSizeWarningLimit: 500,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('framer-motion')) return 'vendor-motion';
            if (id.includes('gsap') || id.includes('lenis')) return 'vendor-scroll';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('react-dom') || id.includes('react')) return 'vendor-react';
          },
        },
      },
    },
  };
});
