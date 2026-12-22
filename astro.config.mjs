import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL,
  base: process.env.SITE_BASE_PATH ?? '/',
  trailingSlash: 'always',
  // Link previews are drawn in parallel.
  build: { concurrency:4 },
  // A page starts loading when the pointer rests on its link or a finger touches it.
  prefetch: { prefetchAll:true, defaultStrategy:'hover' },
});
