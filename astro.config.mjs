import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL,
  base: process.env.SITE_BASE_PATH ?? '/',
  trailingSlash: 'always',
});
