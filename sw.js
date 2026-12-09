// Service Worker — Latvisky
// Network-first with cache fallback. Updates content when online.

const VERSION = '13';   // súbelo junto con los ?v= de index.html
const CACHE = 'latvisky-v' + VERSION;
const SHELL = [
  './',
  './index.html',
  './css/style.css?v=' + VERSION,
  './js/blocks.js?v=' + VERSION,
  './js/content.js?v=' + VERSION,
  './js/data.js?v=' + VERSION,
  './js/oral-data.js?v=' + VERSION,
  './js/app.js?v=' + VERSION,
  './js/interactive.js?v=' + VERSION,
  './js/oral.js?v=' + VERSION,
  './vendor/tailwind.js',
  './vendor/marked.min.js',
  './manifest.json',
  './descargas/hoja-declinaciones-verbos.pdf'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Bypass cross-origin requests entirely (prevents breaking external audio/APIs).
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then(res => res || caches.match('./index.html')))
  );
});
