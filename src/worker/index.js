// Sends the old workers.dev address to the same path on the real domain; everything else is the static site.
const HOME = 'shashvatam.raxp.dev';

// Browsers refuse a service worker script that arrives through a redirect, so on the old address
// /sw.js is answered directly with one that clears the saved copies, removes itself and sends open
// tabs to the new address.
const RETIRE = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: 'window' })) {
      const u = new URL(client.url);
      u.hostname = '${HOME}';
      client.navigate(u.href).catch(() => {});
    }
  })());
});
`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname !== HOME && url.hostname.endsWith('.workers.dev')) {
      if (url.pathname === '/sw.js') {
        return new Response(RETIRE, {
          headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache' },
        });
      }
      url.protocol = 'https:';
      url.hostname = HOME;
      url.port = '';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
