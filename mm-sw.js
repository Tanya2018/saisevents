// MatchMarket app: shows a branded "no connection" screen when the phone is offline.
// Pages always come fresh from the internet, so members never see an old version,
// and no member data is ever stored on the phone by this file.
const CACHE = "mm-offline-v1";
const PAGE = "/mm-offline.html";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add(new Request(PAGE, { cache: "reload" }))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith("mm-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(async () => (await caches.match(PAGE)) || Response.error()));
});
