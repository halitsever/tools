/** Offline support for tools.halit.org. The build fills in BUILD and PRECACHE; pages are network first so a deploy is never hidden behind the cache. */
const BUILD = "dev";
const PRECACHE = [];
const CACHE = `tools-${BUILD}`;

self.addEventListener("install", (event) => {
  // cache: "reload" skips the HTTP cache, which could still hold files from the previous deploy.
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("tools-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

/** Offline fallback for a page: the cached copy, else the home page of its language. */
async function cachedPage(url) {
  const cache = await caches.open(CACHE);
  const path = url.pathname.endsWith("/") || url.pathname.endsWith(".html") ? url.pathname : `${url.pathname}/`;
  return (await cache.match(path)) ?? (await cache.match(path.startsWith("/tr/") ? "/tr/" : "/")) ?? Response.error();
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Cross-origin requests (fonts, the analytics beacon) go straight to the network under the page's own CSP.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => cachedPage(url)));
    return;
  }

  event.respondWith(caches.open(CACHE).then((cache) => cache.match(request)).then((hit) => hit ?? fetch(request)));
});
