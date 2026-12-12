export function GET({ site }) {
  const rules = site ? `Allow: /\nSitemap: ${new URL(import.meta.env.BASE_URL + 'sitemap.xml', site)}` : 'Disallow: /';
  return new Response(`User-agent: *\n${rules}\n`, { headers: { 'Content-Type': 'text/plain' } });
}
