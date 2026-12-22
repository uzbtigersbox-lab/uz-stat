// Keeps opened pages on the device, so they work without a connection. The newest page always comes first from the network.
const base = new URL('./', self.location).pathname;
const pages = 'pages-v1', files = 'files-v1';
const limits = { [pages]:60, [files]:150 };

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (!Object.hasOwn(limits, name)) await caches.delete(name);
    await self.clients.claim();
  })());
});

async function keep(name, key, response) {
  if (!response.ok || response.redirected || response.type !== 'basic') return;
  try {
    const cache = await caches.open(name);
    // A repeated page moves to the end of the list, so the oldest visits leave first.
    await cache.delete(key);
    await cache.put(key, response);
    const keys = await cache.keys();
    for (const old of keys.slice(0, Math.max(0, keys.length - limits[name]))) await cache.delete(old);
  } catch {
    // The device may be out of space. The site works without saved copies.
  }
}

const words = {
  ru:['Нет подключения к интернету', 'Эта страница ещё не сохранена на устройстве.', 'Попробовать снова', 'Сохранённые страницы'],
  uz:['Internetga ulanish yoʻq', 'Bu sahifa hali qurilmada saqlanmagan.', 'Qayta urinish', 'Saqlangan sahifalar'],
  en:['No internet connection', 'This page is not saved on your device yet.', 'Try again', 'Saved pages'],
};
const escape = text => text.replace(/[&<>"]/g, char => `&#${char.charCodeAt(0)};`);

async function offline(path) {
  const lang = path.startsWith(base + 'ru/') ? 'ru' : path.startsWith(base + 'en/') ? 'en' : 'uz';
  const [title, text, retry, saved] = words[lang];
  const cache = await caches.open(pages), list = [];
  for (const request of (await cache.keys()).reverse()) {
    const { pathname } = new URL(request.url), other = /^(ru|en)\//.exec(pathname.slice(base.length))?.[1] ?? 'uz';
    if (other !== lang || list.length === 12) continue;
    const name = /<title>([^<]*)<\/title>/.exec(await (await cache.match(request)).text())?.[1];
    if (name) list.push(`<li><a href="${escape(pathname)}">${name.replace(/ · OʻzStatistika$/, '')}</a></li>`);
  }
  return new Response(`<!doctype html><html lang="${lang === 'uz' ? 'uz-Latn' : lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${title}</title><style>body{font:1.1rem/1.6 system-ui,sans-serif;max-width:34rem;margin:12vh auto;padding:0 1.2rem;background:light-dark(#f4f7fc,#0a1220);color:light-dark(#0e2343,#f2f6fd)}a{color:light-dark(#0f56c9,#8cbcff)}h1{line-height:1.2}li{margin:.5rem 0}</style><h1>${title}</h1><p>${text}</p><p><a href="">${retry}</a></p>${list.length ? `<h2>${saved}</h2><ul>${list.join('')}</ul>` : ''}</html>`,
    { status:503, headers:{ 'Content-Type':'text/html; charset=utf-8' } });
}

async function page(event, url) {
  // Filters after "?" change nothing in the file itself.
  const key = url.origin + url.pathname;
  try {
    const response = await fetch(event.request);
    event.waitUntil(keep(pages, key, response.clone()));
    return response;
  } catch {
    return await caches.match(key) ?? offline(url.pathname);
  }
}

async function file(event, url, fixed) {
  const key = url.origin + url.pathname, stored = await caches.match(key);
  // Files in /_astro/ have a hash in their name and never change.
  if (stored && fixed) return stored;
  const fresh = fetch(event.request).then(response => {
    event.waitUntil(keep(files, key, response.clone()));
    return response;
  });
  if (!stored) return fresh;
  event.waitUntil(fresh.catch(() => {}));
  return stored;
}

self.addEventListener('fetch', event => {
  const { request } = event, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(base)) return;
  const path = url.pathname.slice(base.length);
  if (request.mode === 'navigate') event.respondWith(page(event, url));
  else if (path.startsWith('_astro/')) event.respondWith(file(event, url, true));
  else if (/^(flags\/|icons\/|[^/]+\.(svg|css|js)$|data\/search-)/.test(path)) event.respondWith(file(event, url, false));
});
