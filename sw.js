// Bump VERSION whenever you change hub files (html/css/js) so users get the update.
const VERSION = 'ezh-v1', GAMES = 'ezh-games';
const SHELL = ['./', 'index.html', 'play.html', 'offline.html', 'css/style.css', 'js/app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== GAMES).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const isGame = u.pathname.includes('/games/');
  if (isGame || u.pathname.endsWith('games.json')) {
    // Network first. Games you have played stay available offline.
    e.respondWith(fetch(r).then(res => {
      if (res.status === 200) { const cp = res.clone(); caches.open(isGame ? GAMES : VERSION).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r)));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).catch(() => r.mode === 'navigate' ? caches.match('offline.html') : Response.error())));
});
