const CACHE_NAME = "chesshub-v1-4";
const CHESS_JS_URL = "https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js";
const PIECE_FILES = ["wK","wQ","wR","wB","wN","wP","bK","bQ","bR","bB","bN","bP"].map(name => `./assets/pieces/${name}.svg`);
const LOCAL_FILES = ["./", "./index.html", "./css/style.css", "./js/app.js", ...PIECE_FILES];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(LOCAL_FILES);
    // Cache the legacy global build used by this project. A failed network
    // request does not prevent the site itself from installing.
    try {
      const response = await fetch(CHESS_JS_URL, { mode: "no-cors", cache: "reload" });
      await cache.put(CHESS_JS_URL, response);
    } catch (error) {
      console.warn("Chess.js was not cached yet; visit once while online.", error);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("chesshub-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET") return;
  if (url.origin === self.location.origin || request.url === CHESS_JS_URL) {
    event.respondWith((async () => {
      const cached = await caches.match(request, { ignoreSearch: false });
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === "opaque")) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, response.clone());
        }
        return response;
      } catch (error) {
        if (url.origin === self.location.origin) {
          const fallback = await caches.match("./index.html");
          if (fallback) return fallback;
        }
        throw error;
      }
    })());
  }
});
