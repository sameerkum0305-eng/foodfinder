// Save the app files so the basic chatbot can work offline.
const files = ['./', './index.html', './style.css', './script.js', './restaurants.js', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open('foodfinder-v4').then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});

self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('foodfinder-') && k !== 'foodfinder-v4').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
