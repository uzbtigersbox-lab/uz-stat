// Run after astro build, with the same SITE_URL and SITE_BASE_PATH, if set.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const files = new Set(readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => relative('dist', join(entry.parentPath, entry.name)).split(sep).join('/')));
const read = file => readFileSync(join('dist', file), 'utf8');
const pages = new Map();
let checkedLinks = 0;

// Inspect the quoted attributes emitted by Astro, skipping scripts' JSON and JS bodies.
for (const file of files) {
  if (!file.endsWith('.html')) continue;
  // Google Search Console ownership files are plain text, not site pages.
  if (/^google[0-9a-f]+\.html$/.test(file)) continue;
  const markup = read(file).replace(/<!--[^]*?-->/g, '').replace(/(<script\b[^>]*>)[^]*?<\/script>/gi, '$1');
  if (file.startsWith('en/')) {
    const text = markup.replace(/<nav aria-label="Language">[^]*?<\/nav>/g, '').replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(text, /[А-Яа-яЁё]|\b(?:undefined|NaN)\b/, `Untranslated or missing English text in ${file}`);
  }
  const page = { ids: new Set(), links: [], alternates: new Map() };
  for (const [, tag, attributes] of markup.matchAll(/<([a-z][\w:-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    const attrs = Object.fromEntries([...attributes.matchAll(/\s([\w:-]+)=(?:"([^"]*)"|'([^']*)')/g)]
      .map(([, name, double, single]) => [name, (double ?? single).replaceAll('&amp;', '&')]));
    if (attrs.id) page.ids.add(attrs.id);
    if (tag === 'html') page.lang = attrs.lang;
    if (tag === 'link' && attrs.rel === 'canonical') page.canonical = attrs.href;
    if (tag === 'link' && attrs.rel === 'alternate') page.alternates.set(attrs.hreflang, attrs.href);
    if (attrs.href || attrs.src) page.links.push(attrs.href || attrs.src);
    if (tag === 'meta' && attrs.property === 'og:image' && attrs.content) page.links.push(attrs.content);
  }
  pages.set(file, page);
}

assert(pages.has('index.html'), 'Missing homepage');
assert(pages.has('404.html'), 'Missing 404.html');
const site = process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || pages.get('index.html').canonical;
const base = new URL(process.env.SITE_BASE_PATH || '/', site || 'https://local.invalid/');
if (!base.pathname.endsWith('/')) base.pathname += '/';
const address = file => new URL(file.replace(/index\.html$/, ''), base).href;

function checkLink(file, ref) {
  const url = new URL(ref, address(file));
  if (url.origin !== base.origin) return;
  const message = `${file} → ${ref}`;
  assert(url.pathname.startsWith(base.pathname), `Outside site base: ${message}`);
  let target = decodeURIComponent(url.pathname.slice(base.pathname.length));
  if (url.pathname.endsWith('/')) target += 'index.html';
  assert(files.has(target) && target !== '404.html', `Broken reference: ${message}`);
  if (url.hash && pages.has(target)) {
    assert(pages.get(target).ids.has(decodeURIComponent(url.hash.slice(1))), `Missing anchor: ${message}`);
  }
  checkedLinks++;
}

const expectedUrls = new Set();
for (const [file, page] of pages) {
  for (const ref of page.links) checkLink(file, ref);
  if (file === '404.html') continue;
  const local = file.replace(/^(?:ru|en)\//, '');
  assert.equal(page.lang, file === local ? 'uz-Latn' : file.split('/')[0], `Wrong language: ${file}`);
  if (site) assert.equal(page.canonical, address(file), `Wrong canonical: ${file}`);
  for (const [lang, target] of [['uz-Latn', local], ['ru', 'ru/' + local], ['en', 'en/' + local]]) {
    assert(pages.has(target), `Missing ${lang} counterpart: ${file}`);
    if (site) assert.equal(page.alternates.get(lang), address(target), `Wrong hreflang ${lang}: ${file}`);
  }
  expectedUrls.add(address(file));
}

// The built JS entry points import shared chunks, which HTML does not link directly.
for (const file of files) {
  if (file.endsWith('.js')) {
    for (const [, ref] of read(file).matchAll(/\b(?:from|import)\s*\(?\s*["'`](\.[^"'`]+)["'`]/g)) checkLink(file, ref);
  } else if (file.endsWith('.css')) {
    for (const [, ref] of read(file).matchAll(/url\(\s*["']?([^"'\s)]+)/g)) checkLink(file, ref);
  }
}

if (site) {
  const locations = [...read('sitemap.xml').matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(match => match[1]);
  const listed = new Set(locations);
  assert.equal(locations.length, listed.size, 'Duplicate sitemap locations');
  for (const url of expectedUrls) assert(listed.has(url), `Missing sitemap entry: ${url}`);
  for (const url of listed) assert(expectedUrls.has(url), `Unexpected sitemap entry: ${url}`);
  const sitemap = read('robots.txt').match(/^Sitemap:\s*(\S+)/im)?.[1];
  assert.equal(sitemap, address('sitemap.xml'), 'Wrong sitemap URL in robots.txt');
}

console.log(`Verified ${pages.size} pages and ${checkedLinks} internal references under ${base.pathname}`);
