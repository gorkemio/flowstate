// Flow State Service Worker
const CACHE_NAME = "flow-state-cache-v1";

// Cache assets list - populated at build-time by inject-sw-assets.js
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./favicon.svg",
  "./apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-192-maskable.png",
  "./icons/icon-512-maskable.png"
  /* INJECT_ASSETS_PLACEHOLDER */
];

// Install Event: Precaches all static shell assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => {
      // Force instant activation for the initial visit
      return self.skipWaiting();
    })
  );
});

// Activate Event: Cleans up obsolete cache storages
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            return caches.delete(name);
          }
        })
      );
    }).then(() => {
      // Claim all clients immediately under new service worker control
      return self.clients.claim();
    })
  );
});

// Fetch Event: Intercepts network requests and returns cached items first
self.addEventListener("fetch", (event) => {
  // Only handle GET requests within same origin
  if (event.request.method !== "GET" || !event.request.url.startsWith(self.location.origin)) {
    return;
  }

  // If loading the app root index path (navigation fallback)
  const isNavigation = event.request.mode === "navigate";
  
  if (isNavigation) {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match("./index.html") || caches.match("./");
      })
    );
    return;
  }

  // Cache-first strategy for precached assets
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request);
    })
  );
});

// Message Event: Receives active skip-waiting update signals from the client UI
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
