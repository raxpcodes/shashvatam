// शाश्वतम् service worker. Built into dist/sw.js by src/pwa/integration.mjs, which fills in
// VERSION (a hash of the whole build, so every deploy that changes anything gets a fresh cache)
// and PRECACHE (the home page, offline page, styles, fonts and paper texture).
const VERSION = '__VERSION__';
const PRECACHE = __PRECACHE__;
const CACHE = 'shashvatam-' + VERSION;
const OFFLINE = '/offline/';
const NETWORK_WAIT = 3000; // ms to wait for the network on a page before falling back to the saved copy

// Never touched by the worker: the Search Console file and Cloudflare's analytics (beacon + reports).
const skip = (url) =>
  url.origin !== self.location.origin ||
  url.pathname.startsWith('/cdn-cgi/') ||
  url.pathname.startsWith('/google7b295c9c2639fec9') || // the server redirects .html to the bare name
  url.pathname === '/sw.js';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('shashvatam-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// '/khoj' and '/khoj/' are the same page (the server redirects to the slash form).
function alternates(url) {
  const u = new URL(url);
  u.search = '';
  const list = [u.href];
  const last = u.pathname.split('/').pop();
  if (!u.pathname.endsWith('/') && !last.includes('.')) list.push(u.href + '/');
  return list;
}

async function fromCache(request) {
  const cache = await caches.open(CACHE);
  for (const key of alternates(request.url)) {
    const hit = await cache.match(key);
    if (hit) return hit;
  }
  return undefined;
}

async function save(request, response) {
  if (response && response.ok && response.type === 'basic' && !response.redirected) {
    const cache = await caches.open(CACHE);
    await cache.put(request.url.split('?')[0], response.clone());
  }
  return response;
}

// Pages: fresh from the network (so new verses show on refresh); if the network is slow or gone,
// the saved copy, and failing that the offline page. The network copy still updates the cache.
async function page(event) {
  const { request } = event;
  const network = fetch(request).then((r) => save(request, r));
  event.waitUntil(network.catch(() => {}));
  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_WAIT));
  try {
    const fast = await Promise.race([network, timeout]);
    if (fast) return fast;
  } catch (e) { /* offline: fall through */ }
  const saved = await fromCache(request);
  if (saved) return saved;
  try { return await network; } catch (e) {
    return (await caches.match(OFFLINE)) || Response.error();
  }
}

// Hashed build files (/_astro/…) never change: cache first.
async function immutable(request) {
  const saved = await caches.match(request);
  return saved || fetch(request).then((r) => save(request, r));
}

// Everything else (paper, icons, scripts): the saved copy at once, refreshed in the background.
async function staleWhileRevalidate(event) {
  const { request } = event;
  const saved = await fromCache(request);
  const network = fetch(request).then((r) => save(request, r));
  if (saved) { event.waitUntil(network.catch(() => {})); return saved; }
  return network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (skip(url)) return;
  if (request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(page(event));
  } else if (url.pathname.startsWith('/_astro/')) {
    event.respondWith(immutable(request));
  } else {
    event.respondWith(staleWhileRevalidate(event));
  }
});
