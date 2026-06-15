// ── GeoCheck Service Worker ──────────────────────────────────────
// Version: bump this string to force all clients to update
const VERSION = 'geocheck-v1.2';

// Assets to cache on install (app shell)
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './img/GeoCheck.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
];

// ── Install: cache app shell ─────────────────────────────────────
self.addEventListener('install', event => {
  console.log('[SW] Install', VERSION);
  event.waitUntil(
    caches.open(VERSION).then(cache => {
      // Cache what we can; don't fail if one external URL is slow
      return Promise.allSettled(
        SHELL.map(url => cache.add(url).catch(err => console.warn('[SW] cache miss:', url, err))
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// ── Activate: delete old caches ──────────────────────────────────
self.addEventListener('activate', event => {
  console.log('[SW] Activate', VERSION);
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== VERSION).map(k => {
          console.log('[SW] Deleting old cache:', k);
          return caches.delete(k);
        })
      )
    ).then(() => self.clients.claim())
  );
});

// ── Fetch: stale-while-revalidate for tiles; cache-first for shell ──
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET and chrome-extension requests
  if (request.method !== 'GET') return;
  if (url.protocol === 'chrome-extension:') return;

  // OpenStreetMap / Nominatim: network first, cache fallback
  if (url.hostname.endsWith('openstreetmap.org') ||
      url.hostname.endsWith('nominatim.openstreetmap.org')) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Leaflet CDN: cache first
  if (url.hostname === 'unpkg.com') {
    event.respondWith(cacheFirst(request));
    return;
  }

  // App shell: cache first
  event.respondWith(cacheFirst(request));
});

// ── Strategies ───────────────────────────────────────────────────

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(VERSION);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    return new Response('Offline – recurso não disponível', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(VERSION);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response('Offline', { status: 503 });
  }
}

// ── Background sync placeholder (future use) ─────────────────────
self.addEventListener('sync', event => {
  if (event.tag === 'sync-checks') {
    console.log('[SW] Background sync triggered');
  }
});

// ── Push notification placeholder (future use) ───────────────────
self.addEventListener('push', event => {
  const data = event.data ? event.data.json() : { title: 'GeoCheck', body: '' };
  self.registration.showNotification(data.title, {
    body:    data.body,
    icon:    './img/GeoCheck.png',
    badge:   './img/GeoCheck.png',
    vibrate: [200, 100, 200],
  });
});
