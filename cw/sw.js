// Corso CW: tutto salvato nel telefono, funziona senza internet. I motori del Morse sono quelli della Stazione (../radio/js).
const CACHE = "rr-corso-cw-0.2.1";
const FILE = ["./", "./index.html", "./base.css?v=0.2.1", "./corso.css?v=0.2.1", "./manifest.webmanifest", "./round-robin-logo.png", "./js/app.mjs?v=0.2.1",
  "./js/termini.mjs", "./js/lezioni.mjs", "./js/testo.mjs", "./js/qso.mjs", "./js/ripasso.mjs", "./js/mano.mjs", "./js/scrittura.mjs",
  "../radio/js/morse.mjs", "../radio/js/dsp.mjs", "../radio/js/suono.mjs", "../radio/js/esercizio.mjs", "../radio/js/icone.mjs"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("rr-corso-cw-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(r => r || fetch(e.request).catch(() => e.request.mode === "navigate" ? c.match("./index.html") : Response.error()))));
});
