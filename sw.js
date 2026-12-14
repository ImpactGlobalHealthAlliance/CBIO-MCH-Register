// Service worker: keeps the app available with no connection.
// Change VERSION whenever index.html changes, so tablets fetch the new files.
const VERSION = "cbio-mch-register-0.55";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "img/logo-igha.png", "img/logo-cbioigh.png",
  "map/default.js?v=4", "map/kenema.js?v=1", "pages/anc.jpg", "pages/bf.jpg", "pages/cf.jpg", "pages/cord.jpg", "pages/deworm.jpg", "pages/ebf.jpg", "pages/eibf.jpg", "pages/feces.jpg", "pages/fever.jpg", "pages/fp.jpg", "pages/hiv.jpg", "pages/hw.jpg", "pages/ifa.jpg", "pages/itn.jpg", "pages/lat.jpg", "pages/mdanger.jpg", "pages/mdd.jpg", "pages/meal.jpg", "pages/ndanger.jpg", "pages/ors.jpg", "pages/partner.jpg", "pages/pdanger.jpg", "pages/plan.jpg", "pages/pnc.jpg", "pages/pneu.jpg", "pages/td.jpg", "pages/vax.jpg", "pages/vita.jpg", "pages/warm.jpg", "pages/water.jpg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
// Only this app's own older caches are removed: other apps at the same address (the flipcharts, the other Register) keep theirs.
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("cbio-mch-register-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const page = req.mode === "navigate" || req.url.endsWith("index.html");
  // Other pages under this address (docs/example-workplan.html) are left to the browser,
  // so they are never stored in place of the app's index.html.
  const root = new URL("./", self.registration.scope).href, bare = req.url.split(/[?#]/)[0];
  if (page && bare !== root && bare !== root + "index.html") return;
  if (page) {
    // Pages: try the network first so updates arrive, fall back to the stored copy when offline.
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put("index.html", copy)); return res; })
      .catch(() => caches.match("index.html")));
    return;
  }
  // Everything else (icons, fonts): stored copy first, then network, storing what arrives.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  })));
});
