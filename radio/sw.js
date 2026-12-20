// RR Radio: tutto salvato nel telefono, funziona senza internet.
const CACHE = "rr-radio-0.2.2";
const FILE = ["./", "./index.html", "./radio.css?v=0.2.2", "./manifest.webmanifest", "./round-robin-logo.png",
  "./js/app.mjs?v=0.2.2", "./js/dsp.mjs?v=0.2.2", "./js/rtty.mjs?v=0.2.2", "./js/morse.mjs?v=0.2.2", "./js/esercizio.mjs?v=0.2.2",
  "./js/suono.mjs?v=0.2.2", "./js/dsp.mjs", "./js/cattura.js?v=0.2.2"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("rr-radio-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(risposta => {
    if (risposta.ok && new URL(e.request.url).origin === location.origin) { const copia = risposta.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return risposta;
  }).catch(() => caches.match("./index.html"))));
});
