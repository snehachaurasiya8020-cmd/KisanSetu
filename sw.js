// KisanSetu offline-first cache
const CACHE = "kisansetu-v7";
const ASSETS = [
  "./",
  "./frontend/index.html",
  "./frontend/css/main.css",
  "./frontend/css/upgrades.css",
  "./frontend/css/farmer.css",
  "./frontend/js/utils.js",
  "./frontend/js/app.js",
  "./frontend/js/location.js",
  "./frontend/js/bot.js",
  "./frontend/js/farmer.js",
  "./frontend/data/crops.js",
  "./frontend/data/indiaLocations.js",
  "./database/database.js",
  "./manifest.json",
];
self.addEventListener("install",  e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  e.respondWith(
    fetch(e.request).then(response => {
      if (response && response.status === 200) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(e.request, copy));
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(e.request);
      return cached || caches.match("./frontend/index.html");
    })
  );
});
