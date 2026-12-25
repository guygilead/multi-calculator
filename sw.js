// Lets the calculator open without a connection. The page itself comes from the
// network when it answers within 3 seconds, so a new version shows up at once;
// otherwise the last copy is used. Exchange rates are never kept here: the page
// keeps the last ones it received, with their date.
const CACHE = "multi-calculator-1";
const FILES = ["./", "manifest.webmanifest", "icon-64.png", "icon-256.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));   // a newer worker takes over when the page is next closed
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith("multi-calculator-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url), home = new URL("./", self.location);
  if (e.request.method !== "GET" || url.origin !== home.origin || !url.pathname.startsWith(home.pathname)) return;
  const page = e.request.mode === "navigate" || url.pathname === home.pathname;
  const key = page ? home.href : url.origin + url.pathname;
  const fresh = fetch(page ? new Request(home.href, { cache: "no-cache" }) : e.request).then(async res => {
    if (!res.ok) throw new Error(res.status);
    const whole = new Response(await res.blob(), { status: res.status, headers: res.headers });   // not half a page when the connection breaks
    await caches.open(CACHE).then(c => c.put(key, whole.clone())).catch(() => {});
    return whole;
  });
  const kept = () => caches.match(key);
  e.respondWith(new Promise((resolve, reject) => {
    const timer = setTimeout(() => kept().then(r => { if (r) resolve(r); }), 3000);
    fresh.then(resolve, err => kept().then(r => { if (r) resolve(r); else reject(err); })).finally(() => clearTimeout(timer));
  }));
  e.waitUntil(fresh.catch(() => {}));
});
