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
    (prodHost ? `https://${prodHost}` : previewHost ? `https://${previewHost}` : 'https://datta-ayyagari.vercel.app');
  return raw.replace(/\/+$/, '');
}

function resolveWeb3FormsKey(mode: string): string {
  const procEnv =
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const loaded = loadEnv(mode, '.', '');
  return (
    loaded.VITE_WEB3FORMS_KEY ||
    procEnv.VITE_WEB3FORMS_KEY ||
    loaded.NEXT_PUBLIC_WEB3FORMS_KEY ||
    procEnv.NEXT_PUBLIC_WEB3FORMS_KEY ||
    loaded.NEXT_WEB3FORMS_KEY ||
    procEnv.NEXT_WEB3FORMS_KEY ||
    ''
  ).trim();
}

export default defineConfig(({ mode }) => {
  const siteUrl = resolveSiteUrl(mode);
  const web3formsKey = resolveWeb3FormsKey(mode);

  return {
    define: {
      'import.meta.env.VITE_WEB3FORMS_KEY': JSON.stringify(web3formsKey),
    },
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
