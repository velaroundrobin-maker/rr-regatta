// RR Radio · codice Morse: traduzione del testo, tempi di manipolazione e decodificatore del CW ricevuto.
import {nuovoDecimatore, nuovoSpettro, mediana} from "./dsp.mjs";

export const MORSE = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---",
  K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-",
  U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "/": "-..-.", "=": "-...-", "+": ".-.-.", "-": "-....-",
  "(": "-.--.", ")": "-.--.-", ":": "---...", "'": ".----.", "\"": ".-..-.", "@": ".--.-.", "!": "-.-.--"
};
// Segni di procedura: si scrivono fra < >, si trasmettono senza pausa fra le lettere.
export const PROSEGNI = {"<SK>": "...-.-", "<AR>": ".-.-.", "<BT>": "-...-", "<KN>": "-.--.", "<AS>": ".-...", "<SOS>": "...---...", "<HH>": "........"};
const INVERSO = Object.fromEntries([...Object.entries(MORSE), ["<SK>", "...-.-"], ["<AS>", ".-..."], ["<HH>", "........"], ["<SOS>", "...---..."]].map(([k, v]) => [v, k]));

// Lettere accentate e caratteri che il Morse non ha: à → A, è → E, ecc.
export function normalizza(testo) {
  return String(testo ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase()
    .replace(/[’‘`]/g, "'").replace(/[“”«»]/g, "\"").replace(/[\t\r\n]+/g, " ").replace(/ {2,}/g, " ").trim();
}

// Testo → elenco di segni: {testo, codice} oppure {spazio: true}. I caratteri sconosciuti si scartano.
export function inMorse(testo) {
  const t = normalizza(testo);
  const out = [];
  for (let i = 0; i < t.length; i++) {
    if (t[i] === " ") { if (out.length && !out[out.length - 1].spazio) out.push({spazio: true}); continue; }
    if (t[i] === "<") {
      const j = t.indexOf(">", i);
      const tok = j > 0 ? t.slice(i, j + 1) : "";
      if (PROSEGNI[tok]) { out.push({testo: tok, codice: PROSEGNI[tok]}); i = j; continue; }
    }
    if (MORSE[t[i]]) out.push({testo: t[i], codice: MORSE[t[i]]});
  }
  while (out.length && out[out.length - 1].spazio) out.pop();
  return out;
}

export const durataPunto = ppm => 1.2 / ppm; // secondi, parola di riferimento PARIS

// Sequenza dei tempi di manipolazione: [{acceso, durata (s), indice del segno}].
// Farnsworth: lettere alla velocità ppm, pause allungate come se fosse ppmEffettiva.
export function tempi(segni, ppm, ppmEffettiva = ppm) {
  const p = durataPunto(ppm);
  const pf = ppmEffettiva < ppm ? (60 / ppmEffettiva - 31 * p) / 19 : p;
  const seq = [];
  segni.forEach((s, i) => {
    if (s.spazio) { if (seq.length) seq[seq.length - 1].durata += 4 * pf; return; } // 3 + 4 = 7 unità
    if (seq.length) seq[seq.length - 1].durata += (seq[seq.length - 1].fineLettera ? 3 * pf - p : 0);
    [...s.codice].forEach((e, k) => {
      seq.push({acceso: true, durata: e === "." ? p : 3 * p, indice: i});
      seq.push({acceso: false, durata: p, indice: i, fineLettera: k === s.codice.length - 1});
    });
  });
  return seq;
}
export const durataTotale = seq => seq.reduce((a, x) => a + x.durata, 0);
export const ppmDaPunto = s => 1.2 / s;

// Generatore di audio CW (prove e ascolto): tono con fronti morbidi, irregolarità della mano opzionale.
export function generaCw(testo, {fs = 48000, f = 700, ppm = 18, ampiezza = 0.5, irregolarita = 0, esitazioni = 0, seme = 7, inizio = 0.5, fine = 1} = {}) {
  const seq = tempi(inMorse(testo), ppm);
  let s = seme >>> 0 || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const p = durataPunto(ppm);
  const durate = seq.map(x => {
    let d = x.durata * (1 + irregolarita * (2 * rnd() - 1));
    // Esitazione: pausa in più fra due lettere (da 1,5 a 4 punti).
    if (!x.acceso && x.fineLettera && x.durata < 5 * p && rnd() < esitazioni) d += p * (1.5 + 2.5 * rnd());
    return {...x, durata: d};
  });
  const n = Math.round((inizio + durataTotale(durate) + fine) * fs);
  const out = new Float32Array(n);
  let t = Math.round(inizio * fs);
  const rampa = Math.round(0.005 * fs);
  for (const x of durate) {
    const m = Math.round(x.durata * fs);
    if (x.acceso) for (let i = 0; i < m && t + i < n; i++) {
      const inv = Math.min(1, i / rampa, (m - i) / rampa);
      out[t + i] = ampiezza * inv * Math.sin(2 * Math.PI * f * (t + i) / fs);
    }
    t += m;
  }
  return out;
}

// Interprete dei tempi: riceve acceso/spento millisecondo per millisecondo (dal tono della radio
// o dal tasto sullo schermo) e ne ricava punti, linee, lettere e parole. Non usa una velocità fissa:
// misura i punti e le linee di chi trasmette e le sue pause, e si adatta anche a una mano incerta.
export function nuovoInterprete({punto: p0 = 0.06, minimo = 6, quandoCambiaPunto} = {}) {
  let punto = p0, acceso = false, durata = 0, candidato = 0, codice = "", spazioMesso = true, ultimoCodice = "";
  let sogliaLettera = 2.2, sogliaParola = 5; // in punti
  const durateAccese = [], pause = [], correzioni = [];
  let testo = "";
  const DUBBIO = "·";
  const media = a => a.reduce((x, y) => x + y, 0) / a.length;

  function emetti() {
    if (!codice) return;
    const ch = INVERSO[codice];
    // Una lettera spezzata da un'esitazione dà segni senza senso: se unita alla precedente
    // forma una lettera vera, si corregge.
    if (!ch && ultimoCodice && !spazioMesso && INVERSO[ultimoCodice + codice]) {
      const togli = (INVERSO[ultimoCodice] ?? DUBBIO).length, metti = INVERSO[ultimoCodice + codice];
      if (testo.length >= togli) testo = testo.slice(0, testo.length - togli) + metti; else correzioni.push({togli, metti});
      ultimoCodice += codice;
    } else { testo += ch ?? DUBBIO; ultimoCodice = codice; }
    codice = ""; spazioMesso = false;
  }
  function aggiornaPause(sec) {
    const g = sec / punto; // in punti
    if (g > 12) return;
    pause.push(g); if (pause.length > 40) pause.shift();
    if (pause.length < 8) return;
    // Due gruppi in scala logaritmica: pause interne alla lettera e pause più lunghe.
    const lg = pause.map(Math.log);
    let a = Math.log(1), b = Math.log(3);
    for (let it = 0; it < 8; it++) {
      const sep = (a + b) / 2, basse = lg.filter(x => x < sep), alte = lg.filter(x => x >= sep);
      if (basse.length) a = media(basse);
      if (alte.length) b = media(alte);
    }
    if (b - a > Math.log(1.6)) sogliaLettera = Math.min(3, Math.max(1.6, Math.exp((a + b) / 2)));
    const lunghe = pause.filter(x => x >= sogliaLettera).map(Math.log);
    if (lunghe.length >= 6) {
      let c = Math.log(3), d = Math.log(7);
      for (let it = 0; it < 8; it++) {
        const sep = (c + d) / 2, x1 = lunghe.filter(x => x < sep), x2 = lunghe.filter(x => x >= sep);
        if (x1.length) c = media(x1);
        if (x2.length) d = media(x2);
      }
      sogliaParola = d - c > Math.log(1.5) ? Math.min(7, Math.max(sogliaLettera + 1.2, Math.exp((c + d) / 2))) : Math.max(sogliaParola, sogliaLettera + 1.5);
    }
  }
  function aggiornaPunto(sec) {
    durateAccese.push(sec); if (durateAccese.length > 24) durateAccese.shift();
    if (durateAccese.length >= 4) {
      // Due gruppi (punti e linee) separati a metà, in scala logaritmica, fra le più corte e le più lunghe.
      const ord = [...durateAccese].sort((a, b) => a - b);
      const corta = ord[Math.floor(ord.length * 0.1)], lunga = ord[Math.floor(ord.length * 0.9)];
      if (lunga > 2 * corta) {
        const sep = Math.sqrt(corta * lunga);
        const stima = (media(ord.filter(x => x < sep)) + media(ord.filter(x => x >= sep)) / 3) / 2;
        punto = 0.7 * punto + 0.3 * stima;
      } else if (corta < punto * 0.6 || corta > punto * 1.8) {
        // Tutti uguali (solo punti o solo linee): ci si sposta verso il valore più plausibile.
        punto = 0.7 * punto + 0.3 * (corta > punto * 1.8 ? corta / 3 : corta);
      }
    }
    punto = Math.min(1.2 / 5, Math.max(1.2 / 50, punto));
    quandoCambiaPunto?.(punto);
  }
  // Fine di un tratto acceso o spento lungo «ms».
  function chiudi(eraAcceso, ms) {
    const sec = ms / 1000;
    if (eraAcceso) {
      aggiornaPunto(sec);
      codice += sec < 2 * punto ? "." : "-";
      if (codice.length > 9) codice = "";
    } else if (codice || sec < 12 * punto) aggiornaPause(sec);
  }
  function controllaPausa() {
    if (codice && durata / 1000 > sogliaLettera * punto) emetti();
    if (!spazioMesso && !codice && durata / 1000 > sogliaParola * punto) { testo += " "; spazioMesso = true; ultimoCodice = ""; }
  }
  return {
    get punto() { return punto; }, get acceso() { return acceso; },
    get sogliaLettera() { return sogliaLettera; }, get sogliaParola() { return sogliaParola; },
    // ora = acceso adesso; ms = tempo passato dall'ultima chiamata.
    avanza(ora, ms = 1) {
      durata += ms;
      if (ora !== acceso) {
        // Il cambio vale solo se dura: impulsi e buchi più brevi del minimo sono disturbi.
        candidato += ms;
        if (candidato >= Math.max(minimo, punto * 1000 * 0.25)) {
          chiudi(acceso, durata - candidato);
          acceso = ora; durata = candidato; candidato = 0;
        }
      } else { candidato = 0; if (!acceso) controllaPausa(); }
    },
    prendi() { const t = testo; testo = ""; return t; },
    correzioni() { return correzioni.splice(0); },
    azzera() { codice = ""; testo = ""; spazioMesso = true; ultimoCodice = ""; durata = 0; candidato = 0; acceso = false; }
  };
}

// Decodificatore CW: tono cercato da solo (o scelto toccando la cascata), inviluppo, soglia adattiva,
// e l'interprete dei tempi qui sopra.
export function nuovoDecodificatoreCw(fsIn, opzioni = {}) {
  const dec = nuovoDecimatore(fsIn, 8000);
  const fs = dec.fsOut;
  const spettro = nuovoSpettro(fs, 1024, 0.9);
  const imp = {tono: 700, autoTono: true, sogliaDb: 8, min: 300, max: 1200, ...opzioni};
  const passo = Math.round(fs / 1000); // una decisione al millisecondo
  let fase = 0, accI = 0, accQ = 0, k = 0;
  // Filtro dell'inviluppo: media su ~1/3 del punto (rifatto quando cambia molto la velocità).
  let lungFiltro = 0, anelloI, anelloQ, sI = 0, sQ = 0, pa = 0;
  const preparaFiltro = punto => {
    const L = Math.max(4, Math.min(80, Math.round(punto * 1000 / 3)));
    if (L === lungFiltro) return;
    lungFiltro = L; anelloI = new Float32Array(L); anelloQ = new Float32Array(L); sI = sQ = 0; pa = 0;
  };
  const int = nuovoInterprete({quandoCambiaPunto: preparaFiltro});
  preparaFiltro(int.punto);
  let rumore = 1e-6, picco = 1e-6;
  let tempo = 0, presente = false, presenteFinoA = 0, tonoDb = 0;
  let campioniRicerca = 0, rapportoDb = -99, segnale = false, avvio = 0;

  function decisione(ampiezza) {
    // Primo mezzo secondo: solo misura del fondo, nessuna decisione.
    if (avvio < 500) { avvio++; rumore = avvio === 1 ? ampiezza + 1e-9 : rumore + (ampiezza - rumore) / avvio; picco = rumore; return; }
    // Rumore: segue in fretta i minimi e sale piano; picco: segue i massimi e scende piano.
    rumore = ampiezza < rumore ? 0.95 * rumore + 0.05 * ampiezza : rumore * 1.0005 + 1e-9;
    picco = ampiezza > picco ? 0.8 * picco + 0.2 * ampiezza : picco * 0.9995;
    if (picco < rumore) picco = rumore;
    rapportoDb = 20 * Math.log10(picco / rumore);
    segnale = presente && rapportoDb >= imp.sogliaDb;
    const soglia = rumore + (picco - rumore) * (int.acceso ? 0.4 : 0.6);
    int.avanza(segnale && ampiezza > soglia, 1);
  }

  return {
    get fs() { return fs; },
    stato() { return {tono: imp.tono, ppm: Math.round(1.2 / int.punto), rapportoDb, tonoDb, presente, segnale, acceso: int.acceso, autoTono: imp.autoTono, sogliaDb: imp.sogliaDb, sogliaLettera: int.sogliaLettera, sogliaParola: int.sogliaParola}; },
    // Correzioni a testo già consegnato (lettera spezzata riunita): {togli: n caratteri, metti}.
    correzioni() { return int.correzioni(); },
    imposta(n) { Object.assign(imp, n); },
    elabora(campioni) {
      const x = dec.elabora(campioni);
      spettro.elabora(x);
      const w = 2 * Math.PI * imp.tono / fs;
      for (let i = 0; i < x.length; i++) {
        fase += w; if (fase > 1e4) fase %= 2 * Math.PI;
        accI += x[i] * Math.cos(fase); accQ -= x[i] * Math.sin(fase);
        if (++k >= passo) {
          sI += accI - anelloI[pa]; anelloI[pa] = accI; sQ += accQ - anelloQ[pa]; anelloQ[pa] = accQ;
          pa = (pa + 1) % lungFiltro;
          accI = accQ = 0; k = 0;
          decisione(Math.hypot(sI, sQ) / lungFiltro);
        }
      }
      campioniRicerca += x.length; tempo += x.length / fs;
      if (campioniRicerca >= fs / 4 && spettro.blocchi >= 8) {
        campioniRicerca = 0;
        const r = spettro.risoluzione, m = spettro.media;
        const a = Math.floor(imp.min / r), b = Math.ceil(imp.max / r);
        let im = a; for (let i = a; i <= b; i++) if (m[i] > m[im]) im = i;
        const fondo = mediana(m.subarray(a, b)) || 1e-12;
        // Presenza del tono: picco stretto ben sopra il fondo dello spettro (il rumore da solo non lo fa).
        const it = Math.round(imp.tono / r);
        let pt = 0; for (let i = it - 1; i <= it + 1; i++) pt = Math.max(pt, m[i] || 0);
        tonoDb = 10 * Math.log10(pt / fondo);
        if (tonoDb >= 10) { presente = true; presenteFinoA = tempo + 3; }
        else if (tempo > presenteFinoA) presente = false;
        if (imp.autoTono && m[im] / fondo > 20) {
          const y0 = m[im - 1], y1 = m[im], y2 = m[im + 1], den = y0 - 2 * y1 + y2;
          const f = (im + (den ? 0.5 * (y0 - y2) / den : 0)) * r;
          if (Math.abs(f - imp.tono) > 12 && !int.acceso) { imp.tono = f; avvio = 0; }
        }
      }
      return int.prendi();
    }
  };
}
