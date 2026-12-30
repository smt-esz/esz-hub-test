const cacheName = 'esz-hub-b754c234dde74cde';
// Relativ zum eigenen Ordner, damit der Hub auch unter /name-des-repos/ läuft.
const files = ["./", "manifest.webmanifest", "192.png", "512.png", "vendor/jsQR.js", "vendor/pdf.min.mjs", "vendor/pdf.worker.min.mjs", "bausteine/ma-1.pdf", "bausteine/ma-2.pdf", "bausteine/de-1.pdf", "bausteine/de-2.pdf", "bausteine/en-1.pdf", "bausteine/en-2.pdf", "bausteine/bio-1.pdf", "bausteine/bio-2.pdf", "bausteine/geo-1.pdf", "bausteine/geo-2.pdf"];
const urls = files.map((f) => new URL(f, location.href).href);
self.oninstall = (e) => e.waitUntil(caches.open(cacheName).then((c) => c.addAll(urls)));
self.onmessage = (e) => {
  if (e.data === 'update') self.skipWaiting();
};
self.onactivate = (e) =>
  e.waitUntil(
    Promise.all([
      clients.claim(),
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.startsWith('esz-hub-') && k !== cacheName)
              .map((k) => caches.delete(k)),
          ),
        ),
    ]),
  );
self.onfetch = (e) => {
  const req = e.request,
    u = new URL(req.url);
  if (
    req.method !== 'GET' ||
    u.origin !== location.origin ||
    u.search ||
    !urls.includes(u.origin + u.pathname) ||
    req.headers.has('authorization')
  )
    return;
  e.respondWith(
    (async () => {
      try {
        const c = await caches.open(cacheName),
          r = await c.match(req);
        if (r?.ok) return r;
      } catch {}
      try {
        return await fetch(req);
      } catch {
        return new Response('Offline-Kopie fehlt. Bitte online neu laden.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        });
      }
    })(),
  );
};
