import { catalog } from '../snapshots.mjs';
import { athletes } from '../sports-data.mjs';

export function GET({ site }) {
  const routes = ['', 'catalog/', 'people/', 'regions/', 'sports/', 'sources/',
    ...catalog.entries.map(({ id }) => `catalog/${id}/`),
    ...athletes.map(({ id }) => `sports/${id}/`)];
  const links = site ? ['', 'ru/', 'en/'].flatMap(locale => routes.map(route => {
    const url = new URL(import.meta.env.BASE_URL + locale + route, site);
    return `<url><loc>${url.href.replaceAll('&', '&amp;')}</loc></url>`;
  })) : [];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${links.join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
