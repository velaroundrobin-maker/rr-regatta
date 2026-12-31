// Corso CW: tutto salvato nel telefono, funziona senza internet. I motori del Morse sono quelli della Stazione (../radio/js).
const CACHE = "rr-corso-cw-0.8.2";
const FILE = ["./", "./index.html", "./base.css?v=0.8.2", "./corso.css?v=0.8.2", "./manifest.webmanifest", "./round-robin-logo.png", "./js/app.mjs?v=0.8.2",
  "./js/termini.mjs", "./js/lezioni.mjs", "./js/testo.mjs", "./js/qso.mjs", "./js/ripasso.mjs", "./js/mano.mjs", "./js/deboli.mjs", "./js/valori.mjs", "./js/letture.mjs", "./js/manuale.mjs", "./js/disegni.mjs", "./js/scrittura.mjs", "./js/scrittura-pesi.mjs", "./js/voce.mjs",
  "../radio/js/morse.mjs", "../radio/js/dsp.mjs", "../radio/js/suono.mjs", "../radio/js/esercizio.mjs"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting())));
// Le versioni fino alla 0.2 non sanno ricaricarsi da sole: la prima volta lo fa questo file, così non resta aperta quella vecchia.
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("rr-corso-cw-") && x !== CACHE).map(x => caches.delete(x))).then(() => self.clients.claim())
  // Senza aspettarla: la pagina che si ricarica passa di qui, e aspettarla dentro «activate» bloccherebbe tutto.
  .then(() => { if (k.some(x => /^rr-corso-cw-0\.[12]\./.test(x))) self.clients.matchAll({type: "window"}).then(t => t.filter(x => x.url.startsWith(self.registration.scope)).forEach(x => x.navigate(x.url).catch(() => {}))); }))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(r => r || fetch(e.request).catch(() => e.request.mode === "navigate" ? c.match("./index.html") : Response.error()))));
});
