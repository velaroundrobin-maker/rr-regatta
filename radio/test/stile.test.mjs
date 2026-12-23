// Regole di scrittura dell'interfaccia (vedi README, «Scritte e icone»): le prove le fanno rispettare.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {NOMI_ICONE, svgIcona} from "../js/icone.mjs";
import {GUIDE} from "../js/guide.mjs";

const leggi = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
// Le sole parole che si scrivono tutte maiuscole: sigle della radio (quelle fino a tre lettere passano da sole).
const SIGLE = new Set(["ICAO", "SINPO", "SINFO", "ADIF", "RTTY", "NAVTEX", "IU1XJQ", "IK1YYY", "MORSE"]);
const senzaTag = s => s.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, " ").trim();
const urlate = s => (s.match(/[A-ZÀ-Ý]{4,}/g) || []).filter(p => !SIGLE.has(p));

function scritteDellaPagina() {
  const html = leggi("index.html"), out = [];
  for (const m of html.matchAll(/<(button|h1|h2|h3|summary|option|strong)\b[^>]*>([\s\S]*?)<\/\1>/g)) out.push(senzaTag(m[2]));
  for (const m of html.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/g)) out.push(senzaTag(m[1].replace(/<(select|button)[\s\S]*?<\/\1>/g, "")));
  for (const m of html.matchAll(/<b>([^<]+)<\/b><small>([^<]+)<\/small>/g)) out.push(m[1], m[2]);
  for (const m of html.matchAll(/placeholder="([^"]+)"/g)) out.push(m[1]);
  return out.filter(Boolean);
}
function scritteDelCodice() {
  const out = [];
  for (const f of ["js/app.mjs", "js/vista-registro.mjs", "js/vista-stazione.mjs", "js/vista-guide.mjs", "js/vista-codici.mjs"]) {
    const js = leggi(f);
    for (const m of js.matchAll(/bottone\(\s*(?:[^"`(),]+\?\s*)?"([^"]+)"/g)) out.push(m[1]);
    for (const m of js.matchAll(/etichetta\([^,]+,\s*[^,]+,\s*(?:[^"`]+\?\s*)?"([^"]+)"/g)) out.push(m[1]);
    // Le scritte messe sui bottoni dal codice (id che finiscono in -btn, btn-, o bottoni noti); le letture di stato restano fuori.
    for (const m of js.matchAll(/\$\("(btn-[\w-]+|cw-prova|tx-guida|tx-suona|tx-prova)"\)\.textContent = (?:[^;"`]*\?\s*)?"([^"]+)"(?:\s*:\s*"([^"]+)")?/g)) out.push(m[2], m[3]);
    for (const m of js.matchAll(/\b(?:el|b\w*)\.textContent = "([^"]+)"/g)) out.push(m[1]);
    for (const m of js.matchAll(/crea\("h2", "titoletto", "([^"]+)"\)/g)) out.push(m[1]);
    for (const m of js.matchAll(/\bl: "([^"]+)"/g)) out.push(m[1]);
    for (const m of js.matchAll(/placeholder = "([^"]+)"/g)) out.push(m[1]);
  }
  return out.filter(Boolean);
}

test("stile: nessuna scritta tutta maiuscola, a parte le sigle della radio", () => {
  const tutte = [...scritteDellaPagina(), ...scritteDelCodice()];
  assert.ok(tutte.length > 120, "scritte trovate: " + tutte.length);
  const sbagliate = tutte.filter(s => urlate(s).length);
  assert.deepEqual(sbagliate, []);
});

test("stile: bottoni, titoli ed etichette cominciano con la maiuscola (o con un simbolo, una cifra, una sigla)", () => {
  const sbagliate = [...scritteDellaPagina(), ...scritteDelCodice()].filter(s => /^[a-zà-ÿ]/.test(s.replace(/^[^\p{L}\p{N}]+/u, "")));
  assert.deepEqual(sbagliate, []);
});

test("stile: le guide dicono i nomi dei bottoni come sono scritti nell'app", () => {
  const testo = JSON.stringify(GUIDE);
  for (const vecchio of ["LOG DI STAZIONE", "DAL TESTO AL MORSE", "ESERCIZI", "DECODIFICA", "QSO A VOCE", "NUOVO QSO", "PREPARA IL RAPPORTO", "SUONA", "CODICI ›", "STAZIONE ›"]) assert.ok(!testo.includes(vecchio), vecchio);
  // I nomi citati fra «» nelle guide esistono davvero nell'app.
  const app = leggi("index.html") + ["app", "vista-registro", "vista-stazione", "vista-guide", "vista-codici"].map(f => leggi(`js/${f}.mjs`)).join("\n");
  for (const nome of ["Nuovo QSO", "QSO a voce", "Nuovo ascolto", "Prepara il rapporto d'ascolto", "Dal testo al Morse", "Suona", "Batti il tasto", "in Morse"]) {
    assert.ok(testo.includes("«" + nome + "»"), "la guida non cita «" + nome + "»");
    assert.ok(app.includes(nome), "nell'app non c'è «" + nome + "»");
  }
});

test("icone: un solo disegno a tratto; le guide e i mattoncini usano icone che esistono", () => {
  assert.ok(NOMI_ICONE.length >= 12);
  for (const n of NOMI_ICONE) { const s = svgIcona(n); assert.ok(s.startsWith("<svg") && s.includes('stroke="currentColor"') && s.endsWith("</svg>"), n); }
  assert.equal(svgIcona("non-esiste"), "");
  for (const g of GUIDE) assert.ok(NOMI_ICONE.includes(g.icona), g.id + ": " + g.icona);
  const html = leggi("index.html");
  const mattoncini = [...html.matchAll(/class="mattoncino[^"]*" data-vai="(\w+)">(<span class="ico">[\s\S]*?<\/span>)/g)];
  assert.deepEqual(mattoncini.map(m => m[1]), ["log", "cw", "codici", "guide", "stazione"]);
  for (const m of mattoncini) assert.ok(m[2].includes("<svg"), m[1] + ": icona disegnata, non una faccina");
  // Nessuna faccina del sistema nelle scritte dei bottoni: cambiano da telefono a telefono.
  const faccine = [...scritteDellaPagina(), ...scritteDelCodice()].filter(s => /\p{Extended_Pictographic}/u.test(s.replace(/[▶■●◀⌫↻★☆⚠❚]/gu, "")));
  assert.deepEqual(faccine, []);
});

test("stile: anche gli avvisi e i testi di aiuto non gridano (niente «poi SALVA»)", () => {
  const frasi = [];
  for (const f of ["app", "vista-registro", "vista-stazione", "vista-guide", "vista-codici", "rapporto", "dettato", "archivio"]) {
    for (const m of leggi(`js/${f}.mjs`).matchAll(/(["`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)) {
      const s = m[2].replace(/\$\{[^}]*\}/g, "");
      if (/[a-zà-ÿ]{3,} [a-zà-ÿ]/.test(s)) frasi.push(s); // solo le frasi, non i codici e i messaggi in Morse
    }
  }
  assert.ok(frasi.length > 150, "frasi trovate: " + frasi.length);
  assert.deepEqual(frasi.filter(s => urlate(s).length), []);
  const aiuto = [...leggi("index.html").matchAll(/<p class="nota[^"]*">([\s\S]*?)<\/p>/g)].map(m => senzaTag(m[1]));
  assert.ok(aiuto.length >= 8);
  assert.deepEqual(aiuto.filter(s => urlate(s).filter(p => p !== "TUTTO").length), []);
});
