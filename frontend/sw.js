const CACHE_NAME = "mana-gudi-v10";
const API_ORIGIN = "http://127.0.0.1:8080";
const ASSETS = [
  "./",
  "./index.html",
  "./admin.html",
  "./accounts.html",
  "./styles.css",
  "./public.js",
  "./admin.js",
  "./accounts.js",
  "./manifest.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = event.request.url;
  if (
    url.includes("/api/") ||
    url.includes("/uploads/") ||
    (url.startsWith(API_ORIGIN) && url.includes("/api/")) ||
    event.request.method !== "GET"
  ) {
    return;
  }
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
