// Service worker: el cascarón HTML se pide SIEMPRE a la red primero (para
// que las actualizaciones del tablero/app se vean de inmediato) y la caché
// solo es respaldo sin conexión. Los datos siempre van a la red/Supabase.
const CACHE = "se-especiales-v18";
const SHELL = ["./", "./index.html", "./tablero.html", "./instructivo.html", "./celebracion.html", "./plantilla-demo.jpg", "./config.js", "./manifest.webmanifest", "./icon.svg", "./settepi-logo.png", "./settepi-logo-transparente.png", "./instructivo.png", "./fondo.jpg"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // Supabase y mapas: siempre red
  const esHTML = e.request.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/");
  if (esHTML) {
    // Red primero: la versión nueva manda; la caché solo si no hay conexión.
    e.respondWith(
      fetch(e.request).then((r) => {
        const copia = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
        return r;
      }).catch(() => caches.match(e.request))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
