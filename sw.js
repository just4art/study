/* Study: offline support.
   Pages on this site: network first, so a newly published version shows up straight away; the saved copy is
   used when there is no connection or the network takes longer than 3 seconds.
   Fonts: the saved copy is used first. Font files never change, so they are fetched once. */
const CACHE = "study-v1";
/* Saved at install, so these open offline even before the first visit. Add each new page here. */
const PAGES = ["./", "llm/kimi-lineage/"];
const ASSETS = ["manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
const FONT_CSS = "fonts.googleapis.com";
const FONT_FILES = "fonts.gstatic.com";
const TIMEOUT_MS = 3000;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(PAGES.concat(ASSETS).map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === FONT_FILES) e.respondWith(savedFirst(e, false));
  else if (url.hostname === FONT_CSS) e.respondWith(savedFirst(e, true));
  else if (url.origin === self.location.origin) e.respondWith(networkFirst(e));
});

/* Fetch and keep a copy. Opaque responses (the font stylesheet) cannot be inspected, so they are kept as they come. */
function fetchAndSave(req, cache) {
  return fetch(req).then((res) => {
    if (res.ok || res.type === "opaque") cache.put(req, res.clone());
    return res;
  });
}

async function networkFirst(e) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(e.request);
  const fresh = fetchAndSave(e.request, cache);
  if (!saved) return fresh;
  e.waitUntil(fresh.catch(() => {}));
  const slow = new Promise((resolve) => setTimeout(resolve, TIMEOUT_MS));
  try {
    return (await Promise.race([fresh, slow])) || saved;
  } catch (err) {
    return saved;
  }
}

async function savedFirst(e, refresh) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(e.request);
  if (!saved) return fetchAndSave(e.request, cache);
  if (refresh) e.waitUntil(fetchAndSave(e.request, cache).catch(() => {}));
  return saved;
}
