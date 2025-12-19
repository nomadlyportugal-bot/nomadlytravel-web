// Safer service worker: only cache truly static assets.
// Avoid caching Vite/React JS chunks to prevent "stale bundle" runtime crashes.

const CACHE_NAME = "nomadly-static-v2";
const OFFLINE_URL = "/offline.html";

// Cache only stable, versioned-by-us assets
const PRECACHE_RESOURCES = [
  OFFLINE_URL,
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_RESOURCES);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) return caches.delete(name);
        })
      );
    })
  );
  self.clients.claim();
});

function isNavigationRequest(request) {
  return request.mode === "navigate";
}

function shouldBypassCache(request) {
  const url = new URL(request.url);

  // Only deal with same-origin GET requests
  if (request.method !== "GET") return true;
  if (url.origin !== self.location.origin) return true;

  // Never cache any API / backend calls
  if (url.pathname.startsWith("/api/")) return true;
  if (url.pathname.includes("supabase")) return true;

  // Never cache dev/build JS/CSS chunks (prevents stale React bundles)
  const dest = request.destination;
  if (dest === "script" || dest === "style" || dest === "worker") return true;

  // Vite dev modules
  if (url.pathname.startsWith("/src/")) return true;
  if (url.pathname.startsWith("/node_modules/")) return true;

  // Any hashed or versioned module URLs (common in Vite: ?v=...)
  if (url.searchParams.has("v")) return true;

  return false;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (shouldBypassCache(request)) {
    // Always go to network for scripts/styles/modules.
    return;
  }

  if (isNavigationRequest(request)) {
    // Network-first for navigation, fallback to offline page.
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const cachedOffline = await cache.match(OFFLINE_URL);
        return cachedOffline || new Response("Offline", { status: 503 });
      })
    );
    return;
  }

  // Cache-first for static assets (icons/images/fonts), with background revalidate.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        event.waitUntil(
          fetch(request)
            .then((res) => {
              if (res.ok) {
                return caches.open(CACHE_NAME).then((cache) => cache.put(request, res.clone()));
              }
            })
            .catch(() => {})
        );
        return cached;
      }

      return fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => new Response("Offline", { status: 503 }));
    })
  );
});

// Handle push notifications (optional)
self.addEventListener("push", (event) => {
  if (!event.data) return;
  const data = event.data.json();

  const options = {
    body: data.body,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    vibrate: [100, 50, 100],
    data: {
      url: data.url || "/",
    },
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data.url));
});
