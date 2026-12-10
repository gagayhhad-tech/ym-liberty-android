const CACHE_NAME = "ym-liberty-v12";
const ASSETS_TO_CACHE = [
  "./",
  "index.html",
  "app.css",
  "app.js",
  "yandex.js",
  "fck-censor.js",
  "fck-local.js",
  "fck-ui.js",
  "fck-lyrics.js",
  "playlist-state.js",
  "cover-placeholder.svg",
  "ui-icons.svg",
  "player-icons.svg",
  "manifest.json",
  "favicon.png",
  "icon-192.png",
  "icon-512.png"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  // Never cache API or streaming media
  if (
    event.request.url.includes("/api/") ||
    event.request.url.includes(".mp3") ||
    event.request.url.includes("huggingface.co") ||
    event.request.url.includes("yandex")
  ) {
    return;
  }

  // Network-first strategy: always fetch fresh from server when online
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const cloned = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, cloned));
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});
