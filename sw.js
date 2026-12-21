const CACHE_NAME = "portfolio-pwa-v4";
const APP_SHELL = [
  "./", "./index.html", "./manifest.webmanifest", "./app-icon.svg",
  "./assets/monowar-portrait.jpg",
  "./assets/logos/g4s.png", "./assets/logos/dubai-municipality.png",
  "./assets/logos/amazon.png", "./assets/logos/burj-khalifa.png",
  "./assets/logos/uae-exchange.png", "./assets/logos/spinneys.png",
  "./assets/logos/alshaya.png",
  "./assets/documents/g4s-recognition-1.pdf",
  "./assets/documents/g4s-recognition-2.pdf"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put("./index.html", copy));
      return response;
    }).catch(() => caches.match("./index.html").then(response => response || caches.match("./"))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  })));
});