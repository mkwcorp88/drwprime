const STATIC_CACHE = "drwprime-static-v5";
const RUNTIME_CACHE = "drwprime-runtime-v5";
const STATIC_ASSETS = [
  "/offline.html",
  "/drwprime-icon.png",
  "/icon-192x192.png",
  "/icon-512x512.png",
  "/drwprime-logo.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  const keepCaches = [STATIC_CACHE, RUNTIME_CACHE];

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (!keepCaches.includes(cacheName)) {
            return caches.delete(cacheName);
          }
          return undefined;
        })
      );
    })
  );

  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  const privatePaths = ['/api', '/my-prime', '/affiliate-dashboard', '/sign-in', '/sign-up', '/staff', '/front-office', '/admin', '/marketing', '/treatment-ops', '/cms', '/cms-api', '/crm', '/payment', '/product-gallery/order'];
  const isPrivate = privatePaths.some((path) => url.pathname === path || url.pathname.startsWith(path + '/'));
  if (isPrivate) {
    if (request.mode === 'navigate') {
      event.respondWith(fetch(request).catch(() => caches.match('/offline.html')));
    }
    return;
  }

  // For page navigations, always try network first so HTML stays fresh.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // A cached redirect or error page would be replayed when offline.
          if (response.ok && !response.redirected) {
            const responseClone = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, responseClone));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/offline.html")))
    );
    return;
  }

  const isSameOrigin = url.origin === self.location.origin;
  const isNextStatic = isSameOrigin && url.pathname.startsWith("/_next/static/");
  const isPublicAsset = isSameOrigin && /\.(?:js|css|png|jpg|jpeg|gif|webp|svg|ico|woff2?)$/i.test(url.pathname);

  if (isNextStatic || isPublicAsset) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response.ok) {
              const responseClone = response.clone();
              caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, responseClone));
            }
            return response;
          })
          .catch(() => cachedResponse || Response.error());

        return cachedResponse || networkFetch;
      })
    );
  }
});

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    message = {};
  }
  event.waitUntil(
    self.registration.showNotification(message.title || "DRW Prime", {
      body: message.body || "",
      icon: "/icon-192x192.png",
      badge: "/icon-badge-96.png",
      tag: message.tag,
      renotify: Boolean(message.tag),
      data: { url: message.url || "/" }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin);
  const url = target.origin === self.location.origin ? target.href : self.location.origin;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (windows) => {
      for (const client of windows) {
        try {
          await client.navigate(url);
          return client.focus();
        } catch {
          // Window belum dikendalikan service worker ini; buka yang baru.
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
