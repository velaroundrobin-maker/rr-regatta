// Stazione Ottobre Rosso (già RR Radio): tutto salvato nel telefono, funziona senza internet.
const CACHE = "rr-radio-0.5.0";
const FILE = ["./", "./index.html", "./radio.css?v=0.5.0", "./manifest.webmanifest", "./round-robin-logo.png",
  "./js/app.mjs?v=0.5.0", "./js/dsp.mjs?v=0.5.0", "./js/rtty.mjs?v=0.5.0", "./js/morse.mjs?v=0.5.0", "./js/esercizio.mjs?v=0.5.0",
  "./js/suono.mjs?v=0.5.0", "./js/codici.mjs?v=0.5.0", "./js/vista-codici.mjs?v=0.5.0", "./js/dsp.mjs", "./js/cattura.js?v=0.5.0",
  "./js/locatore.mjs?v=0.5.0", "./js/registro.mjs?v=0.5.0", "./js/xlsx.mjs?v=0.5.0", "./js/dettato.mjs?v=0.5.0", "./js/archivio.mjs?v=0.5.0",
  "./js/guide.mjs?v=0.5.0", "./js/vista-guide.mjs?v=0.5.0", "./js/rapporto.mjs?v=0.5.0", "./js/vista-registro.mjs?v=0.5.0", "./js/vista-stazione.mjs?v=0.5.0", "./dati/localita.txt?v=0.5.0"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("rr-radio-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(risposta => {
    if (risposta.ok && new URL(e.request.url).origin === location.origin) { const copia = risposta.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return risposta;
  }).catch(() => caches.match("./index.html"))));
});
