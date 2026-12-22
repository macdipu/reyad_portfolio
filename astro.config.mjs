import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// GitHub Actions sets both values from the Pages settings.
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.com',
  base: process.env.BASE_PATH || '/',
  integrations: [sitemap({ filter: (page) => page.endsWith('/') })],
  build: { inlineStylesheets: 'always' },
  vite: { plugins: [tailwindcss()] },
});
