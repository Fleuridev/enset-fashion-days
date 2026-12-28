const CACHE_NAME = "efd-staff-shell-v1";
const APP_SHELL_URLS = [
  "/staff",
  "/controle",
  "/admin",
  "/staff-manifest.webmanifest",
  "/icons/staff-180.png",
  "/icons/staff-192.png",
  "/icons/staff-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_URLS))
      .catch((err) => {
        console.warn("[SW Staff] Préchargement cache incomplet :", err);
      })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith("efd-staff-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Toujours passer par le réseau pour les appels API (jamais de cache périmé sur les billets/auth)
  if (url.pathname.startsWith("/api/")) {
    if (event.request.method === "GET") {
      event.respondWith(
        fetch(event.request).catch(
          () =>
            new Response(
              JSON.stringify({ error: "Hors ligne — réseau indisponible." }),
              { status: 503, headers: { "Content-Type": "application/json" } }
            )
        )
      );
    }
    return;
  }

  // Ressources statiques Next & icônes staff : Cache-first puis réseau
  if (
    event.request.method === "GET" &&
    (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/"))
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // Pages Staff (/staff, /controle, /admin) : Network-first avec repli cache shell
  if (
    event.request.mode === "navigate" &&
    (url.pathname === "/staff" ||
      url.pathname === "/controle" ||
      url.pathname === "/admin")
  ) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match("/staff")))
    );
  }
});
