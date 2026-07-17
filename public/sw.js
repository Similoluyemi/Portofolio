/* FameCliff Digital Pro — App Shell Service Worker
 * Fail-safe install: cache what we can, log 404s, never block activation.
 */
const CACHE = "famecliff-shell-v1";
const SHELL = ["/", "/manifest.webmanifest", "/favicon.ico"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(
        SHELL.map(async (url) => {
          try {
            const res = await fetch(url, { cache: "no-cache" });
            if (!res || !res.ok) {
              console.warn("[sw] skip (non-ok)", url, res && res.status);
              return;
            }
            await cache.put(url, res.clone());
          } catch (err) {
            console.warn("[sw] skip (error)", url, err);
          }
        }),
      );
      // Fail-safe: always proceed regardless of 404s above.
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigation: network-first with cached shell fallback
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const net = await fetch(req);
          const cache = await caches.open(CACHE);
          cache.put("/", net.clone()).catch(() => {});
          return net;
        } catch {
          const cache = await caches.open(CACHE);
          return (
            (await cache.match("/")) ||
            new Response("Offline", { status: 503, statusText: "Offline" })
          );
        }
      })(),
    );
    return;
  }

  // Static: cache-first, then network
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
        return res;
      } catch {
        return new Response("", { status: 504 });
      }
    })(),
  );
});
