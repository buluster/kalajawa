const CACHE = "kalender-jawa-pawukon-v1.0-rc13.2-security6";
const APP_SHELL = [
  "./", "./index.html", "./offline.html", "./styles.css", "./calendar-core.js", "./pawukon-engine.js",
  "./jabung-engine.js", "./app.js", "./manifest.webmanifest", "./privacy.html", "./sources.html",
  "./methodology.html", "./glossary.html", "./glossary.json", "./wuku-aksara.json", "./provenance.json",
  "./script-map.json", "./kawruh.html", "./pawukon-data.json", "./pawukon-210-days.json",
  "./jabung-kalajaya.json", "./petungan-source-profile.json", "./pawukon.js", "./pawukon.html",
  "./naga-dina.html", "./naga-dina.js", "./traditional-modules.js", "./data/traditional-modules.json",
  "./firasat.html", "./firasat.js", "./data/firasat-data.json", "./date-input.js", "./pranata-mangsa.js",
  "./historical-kurup-profile.json", "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/icon-maskable-512.png", "./icons/apple-touch-icon-180.png", "./icons/favicon-32.png",
  "./pwa-init.js", "./glossary.js"
];
const CACHEABLE_PATHS = new Set(APP_SHELL);
const NAVIGATION_PATHS = new Set(APP_SHELL.filter(p => p === "./" || p.endsWith(".html")));

function relativePath(url) {
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return null;
  const path = url.pathname.slice(scope.pathname.length).replace(/^\/+/, "");
  return path ? `./${path}` : "./";
}

function canonicalUrl(relative) {
  return new URL(relative, self.registration.scope).href;
}

function cacheableResponse(response) {
  return Boolean(response && response.ok && response.type === "basic");
}

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const relative = relativePath(url);
  if (!relative) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (NAVIGATION_PATHS.has(relative) && cacheableResponse(response)) {
          const cache = await caches.open(CACHE);
          await cache.put(canonicalUrl(relative), response.clone());
        }
        return response;
      } catch (_) {
        // Query strings are deliberately removed from the offline cache key.
        const querylessShell = NAVIGATION_PATHS.has(relative) ? canonicalUrl(relative) : null;
        if (querylessShell) {
          const cached = await caches.match(querylessShell);
          if (cached) return cached;
        }
        return (await caches.match(canonicalUrl("./offline.html"))) || Response.error();
      }
    })());
    return;
  }

  // Unknown same-origin requests are never persisted. This prevents unbounded
  // query-key caching and keeps only the audited application shell in CacheStorage.
  if (!CACHEABLE_PATHS.has(relative)) {
    event.respondWith(fetch(request));
    return;
  }

  event.respondWith((async () => {
    const key = canonicalUrl(relative);
    try {
      const response = await fetch(request, { cache: "no-store" });
      if (cacheableResponse(response)) {
        const cache = await caches.open(CACHE);
        await cache.put(key, response.clone());
      }
      return response;
    } catch (_) {
      return (await caches.match(key)) || Response.error();
    }
  })());
});
