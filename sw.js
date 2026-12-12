// Service worker de « Courses & repas » (limité au dossier courses/) : l'app s'ouvre aussi hors connexion.
const CACHE = 'courses-v6';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'idees.js', 'photos.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png',
  'config.js', 'vendor/supabase.js', 'fonts.css', 'confidentialite.html', 'fonts/nunito-latin-400-normal.woff2', 'fonts/nunito-latin-600-normal.woff2',
  'fonts/nunito-latin-700-normal.woff2', 'fonts/baloo-2-latin-700-normal.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('courses-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord, cache si hors ligne. Les appels Supabase (autre origine) ne passent pas par ici.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Photos des recettes : elles ne changent pas, le cache d'abord.
  if (u.pathname.includes('/photos/') && u.pathname.endsWith('.webp')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) { const c = n.clone(); caches.open(CACHE).then(x => x.put(e.request, c)) } return n })));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
