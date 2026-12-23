// Stazione Ottobre Rosso · dal QSO detto a voce ai campi del registro.
import {breveAntenna, breveApparato} from "./registro.mjs?v=0.5.3";
// Il testo arriva dal riconoscimento vocale (del browser o della tastiera del telefono); qui si cercano
// nominativo (anche compitato con l'alfabeto fonetico), nome, QTH, rapporti, frequenza, ponte, modo, potenza, antenna.

const FONETICO = {
  alfa: "A", alpha: "A", bravo: "B", charlie: "C", charly: "C", delta: "D", echo: "E", eco: "E", foxtrot: "F", fox: "F", golf: "G",
  hotel: "H", india: "I", juliett: "J", juliet: "J", giulietta: "J", kilo: "K", chilo: "K", lima: "L", mike: "M", maik: "M", november: "N",
  oscar: "O", papa: "P", quebec: "Q", romeo: "R", sierra: "S", tango: "T", uniform: "U", victor: "V", viktor: "V", whiskey: "W", whisky: "W",
  xray: "X", "x ray": "X", ics: "X", yankee: "Y", zulu: "Z",
  // alfabeto italiano
  ancona: "A", bologna: "B", bari: "B", como: "C", domodossola: "D", empoli: "E", firenze: "F", genova: "G", imola: "I", jolly: "J",
  kappa: "K", livorno: "L", milano: "M", napoli: "N", otranto: "O", palermo: "P", padova: "P", quarto: "Q", roma: "R", savona: "S",
  torino: "T", udine: "U", venezia: "V", washington: "W", xeres: "X", york: "Y", yacht: "Y", zara: "Z"
};
const CIFRE = {zero: "0", uno: "1", una: "1", due: "2", tre: "3", quattro: "4", cinque: "5", sei: "6", sette: "7", otto: "8", nove: "9",
  one: "1", two: "2", three: "3", tree: "3", four: "4", fower: "4", five: "5", fife: "5", six: "6", seven: "7", eight: "8", nine: "9", niner: "9"};
const NUMERI_PAROLA = {...CIFRE, dieci: "10", venti: "20", trenta: "30", quaranta: "40", cinquanta: "50", cento: "100"};

const NOMINATIVO = /^(?:[A-Z]{1,2}|[A-Z]\d|\d[A-Z])\d{1,2}[A-Z]{1,4}$/;
const LOCATORE = /^[A-R]{2}\d{2}(?:[A-X]{2}(?:\d{2})?)?$/;

const piano = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Parole del testo, in minuscolo e senza accenti; «x-ray» e «s-meter» diventano una parola sola.
function parole(testo) {
  return piano(testo).replace(/x[\s-]?ray/g, "xray").replace(/\b(s|esse)[\s-]?(meter|metro|mitter|miter)\b/g, "smeter")
    .replace(/(\d),(\d)/g, "$1.$2").replace(/[^a-z0-9.+/]+/g, " ").replace(/(^|\s)\.+|\.+(?=\s|$)/g, " ").trim().split(/\s+/).filter(Boolean);
}

// Una parola come lettera o cifra di un nominativo compitato (o null).
function compitata(p) {
  if (FONETICO[p]) return FONETICO[p];
  if (CIFRE[p]) return CIFRE[p];
  if (/^\d$/.test(p)) return p;
  if (/^[a-z]$/.test(p)) return p.toUpperCase();
  if (/^[a-z0-9]{2,8}$/.test(p) && /\d/.test(p) && /[a-z]/.test(p)) return p.toUpperCase(); // «iu3xq» già scritto
  return null;
}

// Tutte le sequenze di parole compitabili, con la loro posizione.
function sequenze(ps) {
  const out = [];
  for (let i = 0; i < ps.length; i++) {
    if (compitata(ps[i]) === null) continue;
    let s = "", j = i;
    for (; j < ps.length && compitata(ps[j]) !== null; j++) {
      s += compitata(ps[j]);
      // ogni pezzo che comincia in i ed è un nominativo o un locatore
      out.push({da: i, a: j + 1, testo: s});
    }
  }
  return out;
}

const CHIAVI_FINE = ["comprensibilita", "leggibilita", "segnale", "smeter", "rapporto", "rst", "frequenza", "ponte", "simplex", "potenza", "watt",
  "antenna", "locatore", "nome", "chiama", "qth", "modo", "in", "con", "su", "e", "ricevo", "mi", "gli", "lo", "la", "nominativo", "operatore", "apparato", "radio", "via"];

// Pezzo di testo originale dopo una parola chiave, fino alla punteggiatura o alla prossima parola chiave.
function dopo(testo, chiave, stop = CHIAVI_FINE) {
  const re = new RegExp("(?:^|[^\\p{L}])" + chiave + "\\s+(?:e\\s+|è\\s+|a\\s+|di\\s+|:\\s*)?([^,.;:!?\\n]+)", "iu");
  const m = testo.match(re);
  if (!m) return "";
  const pezzi = m[1].trim().split(/\s+/), out = [];
  for (let i = 0; i < pezzi.length; i++) {
    const p = pezzi[i], q = piano(pezzi[i + 1] || "");
    if (out.length && stop.includes(piano(p))) break;
    if (out.length && /^\d/.test(p) && (stop.includes(q) || /^(w|watt)$/.test(q))) break; // «… Malanotte 5 watt»
    out.push(p);
  }
  return out.join(" ").replace(/\s+(e|ed)$/i, "").trim();
}

const maiuscola = s => s.replace(/(^|[\s'-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());


// testo: quello dettato. stazione: dati di stazione (per riconoscere antenne e apparati). mio: il mio nominativo.
export function interpreta(testo, {stazione = {}, mio = ""} = {}) {
  const campi = {}, ps = parole(testo), t = piano(testo);
  const trovati = [];
  const metti = (k, v, nome) => { if (v !== undefined && v !== null && String(v).trim() !== "") { campi[k] = String(v).trim(); trovati.push(nome); } };

  // --- locatore (dopo «locatore», «loc», «quadrato», «qra») e nominativo ---
  const seq = sequenze(ps);
  const iLoc = ps.findIndex((p, i) => ["locatore", "loc", "quadrato", "qra", "wwl"].includes(p) && i < ps.length - 1);
  let loc = null;
  if (iLoc >= 0) loc = seq.filter(s => s.da === iLoc + 1 && LOCATORE.test(s.testo)).sort((a, b) => b.testo.length - a.testo.length)[0];
  if (loc) metti("locatore", loc.testo, "locatore");
  const candidati = seq.filter(s => NOMINATIVO.test(s.testo) && s.testo !== mio.toUpperCase() && !(loc && s.da >= loc.da && s.da < loc.a));
  // Si preferisce quello dopo «con», «nominativo», «stazione», «corrispondente»; poi il più lungo.
  const dopoChiave = s => ["con", "nominativo", "stazione", "corrispondente", "chiama", "qso"].includes(ps[s.da - 1]);
  candidati.sort((a, b) => dopoChiave(b) - dopoChiave(a) || (b.a - b.da) - (a.a - a.da) || b.testo.length - a.testo.length);
  // Il nominativo più lungo che parte nel punto migliore.
  if (candidati.length) {
    const da = candidati[0].da;
    const migliore = candidati.filter(s => s.da === da).sort((a, b) => b.testo.length - a.testo.length)[0];
    metti("nominativo", migliore.testo, "nominativo");
  }

  // --- nome, QTH ---
  const nome = dopo(testo, "si chiama") || dopo(testo, "nome") || dopo(testo, "operatore") || dopo(testo, "op");
  if (nome) metti("nome", maiuscola(nome.split(/\s+/).slice(0, 2).join(" ")), "nome");
  let qth = dopo(testo, "qth") || dopo(testo, "si trova a") || dopo(testo, "abita a") || dopo(testo, "da (?=\\p{Lu})");
  if (qth) metti("qth", maiuscola(qth), "QTH");

  // --- rapporti: R e S, con il verso (inviato: come ricevo lui; ricevuto: come lui riceve me) ---
  const frasi = testo.split(/[,.;!?\n]+|\s+(?:e poi|poi|mentre|invece)\s+/i);
  let verso = "rstInv";
  const rapporti = {rstInv: {}, rstRic: {}};
  for (const f of frasi) {
    const fp = piano(f);
    if (/\b(mi (da|ha dato|passa|ha passato|riceve|sente|copia)|lui mi|ricevuto da|rapporto ricevuto|mi arriva)\b/.test(fp)) verso = "rstRic";
    else if (/\b(lo ricevo|la ricevo|ti ricevo|ricevo|gli (do|ho dato|passo|ho passato)|rapporto (inviato|dato)|ricezione|lo sento|arriva)\b/.test(fp)) verso = "rstInv";
    const r = rapporti[verso];
    let m;
    const fn = fp.replace(/\b(zero|uno|una|due|tre|quattro|cinque|sei|sette|otto|nove)\b/g, w => CIFRE[w]).replace(/(s|esse)[\s-]?(meter|metro|mitter|miter)/g, "smeter");
    if ((m = fn.match(/\b(?:rapporto|rst)\s+(\d)\s?(\d)\s?(\d)?\b/))) { r.R = m[1]; r.S = m[2]; if (m[3]) r.T = m[3]; continue; }
    if ((m = fn.match(/\b(?:comprensibilita|leggibilita|intelligibilita|integrale|r)\s*(\d)\b/)) || (m = fn.match(/\b([1-5])\s*su\s*5\b/))) r.R = m[1];
    if ((m = fn.match(/\b(?:smeter|segnale|s)\s*(\d)\b(?:\s*(?:piu|\+|-|e)\s*(\d0))?/))) { r.S = m[1]; if (m[2]) r.piu = m[2]; }
    if (!r.R && !r.S && (m = fn.match(/\b([1-5])\s?([1-9])\b/)) && /\b(rapporto|rst|segnale|ricevo|ricezione|passa|passo|dato|do|da|riceve|sente|sento|arriva|copia)\b/.test(fn)) { r.R = m[1]; r.S = m[2]; }
  }
  for (const k of ["rstInv", "rstRic"]) {
    const r = rapporti[k];
    if (r.R || r.S) metti(k, (r.R || "5") + (r.S || "9") + (r.T || ""), k === "rstInv" ? "RST inviato" : "RST ricevuto");
    if (r.piu) campi.notaRapporto = `S${r.S}+${r.piu}`;
  }

  // --- frequenza (MHz) ---
  let mhz = null;
  const iF = ps.findIndex(p => ["frequenza", "su", "sui", "qrg"].includes(p));
  const cerca = da => {
    for (let i = Math.max(0, da); i < ps.length; i++) {
      const p = ps[i], q = ps[i + 1];
      let v = null;
      const KHZ = ["khz", "kilohertz", "chilohertz", "k", "kilo"];
      const coppia = /^\d{1,4}$/.test(p) && q && /^\d{3}$/.test(q);
      const unita = ps[i + (coppia ? 2 : 1)];
      if (/^\d+\.\d+$/.test(p)) v = +p;
      else if (coppia) v = KHZ.includes(unita) ? +(p + q) : +(p + "." + q); // «7 055 kHz» = 7055 kHz; «145 575» = 145,575 MHz
      else if (/^\d{2,6}$/.test(p) && ["mhz", "mega", "megahertz", ...KHZ].includes(q)) v = +p;
      if (v === null) continue;
      if (KHZ.includes(unita) || v > 3000) v = v / 1000;
      if (v >= 0.1 && v <= 3000) return v;
    }
    return null;
  };
  mhz = iF >= 0 ? cerca(iF + 1) : null;
  if (mhz === null) mhz = cerca(0);
  if (mhz !== null) metti("freq", String(Math.round(mhz * 1e6) / 1e6), "frequenza");

  // --- via: ponte o simplex ---
  if (/\b(simplex|diretta|in diretto|isoonda)\b/.test(t)) metti("via", "Simplex", "via");
  else { const p = dopo(testo, "ponte"); if (p) metti("via", "Ponte " + maiuscola(p), "ponte"); }

  // --- modo ---
  const modo = (t.match(/\b(fm|ssb|usb|lsb|cw|am|rtty|ft8|ft4|dmr|c4fm|telegrafia|fonia)\b/) || [])[1];
  if (modo) metti("modo", modo === "telegrafia" ? "CW" : modo === "fonia" ? "" : modo.toUpperCase(), "modo");
  if (campi.modo === "") delete campi.modo;

  // --- potenza ---
  const pw = t.match(/\b(\d+(?:\.\d+)?)\s*(?:watt|w)\b/) || t.match(/\bpotenza\s+(\d+(?:\.\d+)?)\b/);
  if (pw) metti("pot", pw[1], "potenza");

  // --- antenna e apparato, presi dai dati di stazione ---
  const scegli = (elenco, parole) => {
    let meglio = null, punti = 0;
    for (const x of elenco || []) {
      const px = piano(x);
      const p = parole.filter(w => w.length > 2 && px.includes(w)).length;
      if (p > punti) { punti = p; meglio = x; }
    }
    return meglio;
  };
  const frAnt = piano(dopo(testo, "antenna", CHIAVI_FINE.filter(k => k !== "e")) || "");
  const paroleAnt = (frAnt || t).split(/\s+/).filter(w => ["discone", "gommino", "stilo", "boomerang", "loop", "megaloop", "mla", "blizzard", "direttiva", "sirio", "dipolo", "verticale", "yagi"].includes(w) || frAnt);
  if (paroleAnt.length) { const a = scegli([...(stazione.antenne || []), ...(stazione.antenneDaMontare || [])], paroleAnt); if (a) metti("antenna", breveAntenna(a), "antenna"); }
  const app = stazione.ricetrasmettitori || [];
  if (/\b(quansheng|uv ?k5)\b/.test(t)) {
    const q = app.filter(x => /quansheng/i.test(x));
    const x = /\bbravo\b/.test(t) ? q.find(y => /bravo/i.test(y)) : /\balfa\b/.test(t) ? q.find(y => /alfa/i.test(y)) : q[q.length - 1];
    if (x) metti("apparato", breveApparato(x), "apparato");
  } else if (/\b(crt|6900|superstar)\b/.test(t)) { const x = app.find(y => /crt/i.test(y)); if (x) metti("apparato", breveApparato(x), "apparato"); }

  return {campi, trovati};
}
