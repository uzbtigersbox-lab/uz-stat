import source from '../service-worker.js?raw';

// A service worker controls the folder it is served from, so it lives at the root of the site.
export const GET = () => new Response(source, { headers:{ 'Content-Type':'text/javascript; charset=utf-8' } });
