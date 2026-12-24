// Saves the whole game on the device. Change VERSION whenever any file changes.
const VERSION = 'lilbulle-booth-game-2';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest',
  'js/main.js', 'js/engine.js', 'js/flow.js', 'js/stats.js', 'js/rub.js', 'js/sound.js',
  'fonts/mali-thai-500-normal.woff2', 'fonts/mali-thai-700-normal.woff2',
  'fonts/mali-latin-500-normal.woff2', 'fonts/mali-latin-700-normal.woff2',
  'img/mozzie.webp', 'img/foam.webp', 'img/lotion.webp',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', event => event.waitUntil(
  caches.open(VERSION).then(cache => cache.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))));
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('lilbulle-booth-game-') && k !== VERSION).map(k => caches.delete(k))))));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.open(VERSION)
    .then(cache => cache.match(event.request, {ignoreSearch: true}))
    .then(saved => saved || fetch(event.request)));
});
