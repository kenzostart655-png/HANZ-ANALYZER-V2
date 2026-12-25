const CACHE_NAME = "hanz-analyzer-v2-cache-15";

const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./data/historical_daily.json",
  "./js/historical-chart.js",
  "./js/hanz-sound.js",
  "./assets/sounds/hanz_confirm.wav",
  "./assets/sounds/hanz_navigation.wav",
  "./assets/sounds/hanz_click.wav",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key =>
            key.startsWith("hanz-analyzer-v") &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then(async cached => {
      if (cached) return cached;

      const response = await fetch(event.request);
      if (!response || !response.ok) return response;

      const path = url.pathname;
      const isTimeframeData =
        /\/data\/timeframes\/historical_(M1|M5|M15|M30|H1|H4|D1|W1|MN)\.json$/.test(path);

      if (isTimeframeData) {
        try {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(event.request, response.clone());
        } catch (cacheError) {
          console.warn("Timeframe offline cache skipped:", cacheError);
        }
      }

      return response;
    })
  );
});
