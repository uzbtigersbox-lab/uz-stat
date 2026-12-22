import { catalog, regional } from '../snapshots.mjs';
import countries from '../../data/countries.json' with { type:'json' };
import life from '../../data/life.json' with { type:'json' };
import { topicPages } from '../topics.mjs';
import { athletes, checkedAt } from '../sports-data.mjs';

export function GET({ site }) {
  const latest = catalog.entries.map(entry => entry.retrieved_at).sort().at(-1);
  const regions = regional.indicators.map(entry => entry.retrieved_at).sort().at(-1);
  const routes = [['', latest], ['catalog/', latest], ['people/', latest], ['regions/', regions], ['compare/', latest], ['countries/', countries.retrieved_at],
    ['me/', life.retrieved_at], ['money/', latest], ['visitors/', latest], ['draw/', latest], ['versus/', regions],
    ...Object.keys(topicPages).map(id => [`topics/${id}/`, latest]), ['sports/', checkedAt], ['sources/'], ['privacy/'],
    ...catalog.entries.map(({ id, retrieved_at }) => [`catalog/${id}/`, retrieved_at]),
    ...regional.regions.map(({ id }) => [`regions/${id}/`, regions]),
    ...athletes.map(({ id }) => [`sports/${id}/`, checkedAt])];
  const links = site ? ['', 'ru/', 'en/'].flatMap(locale => routes.map(([route, modified]) => {
    const url = new URL(import.meta.env.BASE_URL + locale + route, site);
    return `<url><loc>${url.href.replaceAll('&', '&amp;')}</loc>${modified ? `<lastmod>${modified}</lastmod>` : ''}</url>`;
  })) : [];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${links.join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
