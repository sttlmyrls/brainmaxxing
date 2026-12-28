/*
 * Brainmaxxing Service Worker — Network-First mit Offline-Fallback.
 * Network-First stellt sicher, dass tägliche plan.js-Updates (Briefings)
 * immer frisch laden; offline fällt die App auf den gecachten Stand zurück.
 * CACHE-Version bumpen, wenn App-Dateien geändert werden.
 */
var CACHE = 'brainmaxxing-v1';
var ASSETS = [
  './',
  './index.html',
  './engine.js',
  './motion.js',
  './app.js',
  './plan.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys.filter(function (k) { return k !== CACHE; })
            .map(function (k) { return caches.delete(k); })
        );
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (res && res.ok && e.request.url.indexOf(self.location.origin) === 0) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true })
        .then(function (m) { return m || caches.match('./index.html'); });
    })
  );
});
