// Service worker: cache del cascarón de la app (los datos siempre van a la red/Supabase).
const CACHE = "se-especiales-v16";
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
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
