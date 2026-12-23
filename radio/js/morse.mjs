// RR Radio · codice Morse: traduzione del testo, tempi di manipolazione e decodificatore del CW ricevuto.
import {nuovoDecimatore, nuovoSpettro, mediana, fft} from "./dsp.mjs";

export const MORSE = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---",
  K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-",
  U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "/": "-..-.", "=": "-...-", "+": ".-.-.", "-": "-....-",
  "(": "-.--.", ")": "-.--.-", ":": "---...", "'": ".----.", "\"": ".-..-.", "@": ".--.-.", "!": "-.-.--",
  ";": "-.-.-.", "_": "..--.-", "$": "...-..-", "&": ".-..."
};
// Segni di procedura: si scrivono fra < >, si trasmettono senza pausa fra le lettere.
export const PROSEGNI = {"<SK>": "...-.-", "<AR>": ".-.-.", "<BT>": "-...-", "<KN>": "-.--.", "<AS>": ".-...", "<SOS>": "...---...", "<HH>": "........",
  "<BK>": "-...-.-", "<KA>": "-.-.-", "<SN>": "...-."};
// Per la ricezione: anche i segni che non si scrivono da tastiera (lettere straniere, segni di procedura).
const INVERSO = Object.fromEntries([...Object.entries(MORSE), ["<SK>", "...-.-"], ["<AS>", ".-..."], ["<HH>", "........"], ["<SOS>", "...---..."],
  ["<SN>", "...-."], ["<KA>", "-.-.-"], ["<BK>", "-...-.-"], ["À", ".--.-"], ["Ä", ".-.-"], ["É", "..-.."], ["Ö", "---."], ["Ü", "..--"], ["CH", "----"], ["Ñ", "--.--"]].map(([k, v]) => [v, k]));
export const decodificaCodice = codice => INVERSO[codice];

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


// Caratteri che il Morse non ha (dopo aver tolto gli accenti): si segnalano a chi scrive.
export function nonTrasmissibili(testo) {
  const t = normalizza(testo).replace(/<[A-Z]+>/g, p => PROSEGNI[p] ? "" : p);
  return [...new Set([...t].filter(c => c !== " " && !MORSE[c]))];
}

const DUBBIO = "·";
const lettera = codice => INVERSO[codice] ?? DUBBIO;
const media = a => a.reduce((x, y) => x + y, 0) / a.length;
const limita = (x, a, b) => Math.min(b, Math.max(a, x));

// Due gruppi (k-medie in scala logaritmica): null se i valori non si separano almeno di «rapporto».
// Due gruppi in scala logaritmica, col metodo di Otsu: si prova ogni confine possibile e si tiene quello
// che separa meglio i due gruppi (risultato stabile, non dipende da come si parte). Null se i gruppi
// non si separano almeno di «rapporto», se uno ha meno di «minimo» valori o se il gruppo alto
// supera la quota «maxAlti» (le pause fra parole sono meno di quelle fra lettere).
function dueGruppi(lg, rapporto, minimo = lg.length >= 8 ? 2 : 1, maxAlti = 1) {
  const n = lg.length;
  if (n < 2) return null;
  const v = [...lg].sort((x, y) => x - y);
  const tot = v.reduce((x, y) => x + y, 0);
  let meglio = null, somma = 0;
  for (let k = 1; k < n; k++) {
    somma += v[k - 1];
    if (k < minimo || n - k < minimo || (n - k) / n > maxAlti) continue;
    if (v[k] - v[k - 1] <= 0) continue;
    const a = somma / k, b = (tot - somma) / (n - k);
    const tra = k * (n - k) * (b - a) ** 2;
    if (!meglio || tra > meglio.tra) meglio = {tra, k, a, b};
  }
  if (!meglio || meglio.b - meglio.a < Math.log(rapporto)) return null;
  const basse = v.slice(0, meglio.k), alte = v.slice(meglio.k);
  // Rifinitura con una miscela di due gaussiane (EM): il confine è dove i due gruppi, con la loro
  // larghezza e il loro numero, diventano ugualmente probabili.
  const sd = (x, m) => Math.max(0.04, Math.sqrt(media(x.map(y => (y - m) ** 2))) || 0.04);
  let m1 = meglio.a, m2 = meglio.b, s1 = sd(basse, m1), s2 = sd(alte, m2), w1 = basse.length / n;
  // Logaritmo della densità (niente numeri che svaniscono quando i gruppi sono molto stretti).
  const ld = (x, w, m, s) => Math.log(w) - Math.log(s) - 0.5 * ((x - m) / s) ** 2;
  for (let it = 0; it < 25; it++) {
    let r1 = 0, a1 = 0, q1 = 0, a2 = 0, q2 = 0;
    const resp = v.map(x => 1 / (1 + Math.exp(ld(x, 1 - w1, m2, s2) - ld(x, w1, m1, s1))));
    v.forEach((x, i) => { r1 += resp[i]; a1 += resp[i] * x; a2 += (1 - resp[i]) * x; });
    const r2 = n - r1;
    if (r1 < 0.5 || r2 < 0.5) break;
    const n1 = a1 / r1, n2 = a2 / r2;
    v.forEach((x, i) => { q1 += resp[i] * (x - n1) ** 2; q2 += (1 - resp[i]) * (x - n2) ** 2; });
    m1 = n1; m2 = n2; s1 = Math.max(0.04, Math.sqrt(q1 / r1)); s2 = Math.max(0.04, Math.sqrt(q2 / r2)); w1 = limita(r1 / n, 0.02, 0.98);
  }
  let lo = m1, hi = m2;
  if (hi - lo < Math.log(rapporto) * 0.7) { lo = meglio.a; hi = meglio.b; m1 = lo; m2 = hi; }
  for (let it = 0; it < 40; it++) { const x = (lo + hi) / 2; if (ld(x, w1, m1, s1) > ld(x, 1 - w1, m2, s2)) lo = x; else hi = x; }
  let confine = (lo + hi) / 2;
  if (!Number.isFinite(confine) || !Number.isFinite(m1) || !Number.isFinite(m2)) { m1 = meglio.a; m2 = meglio.b; confine = (m1 + m2) / 2; }
  // Il confine resta nella fascia centrale fra i due gruppi (un gruppo molto largo non lo trascina
  // addosso all'altro).
  confine = limita(confine, m1 + 0.35 * (m2 - m1), m1 + 0.65 * (m2 - m1));
  return {a: m1, b: m2, confine, nBasse: basse.length, nAlte: alte.length};
}

// Interprete dei tempi: riceve acceso/spento (dal tono della radio o dal tasto sullo schermo) e ne ricava
// punti, linee, lettere e parole. Nessuna velocità fissa: separa da sé le durate dei segni (punti e linee)
// e delle pause (dentro la lettera, fra lettere, fra parole) di chi trasmette, macchina o mano umana.
// All'inizio di ogni trasmissione, finché la mano non è conosciuta, rilegge tutto da capo e corregge.
// L'uscita è a correzioni: prendi() → {togli: caratteri da togliere in fondo, metti: testo da aggiungere}.
export function nuovoInterprete({punto: p0 = 0.06, minimo = 6, quandoCambiaPunto, ricalcoloIniziale = 40, lettera0 = 2.2, parola0 = 5, scartaBrevi = 0.45} = {}) {
  let punto = p0, sogliaLinea = 2 * p0;      // secondi
  let sogliaLettera = lettera0, sogliaParola = parola0; // in punti
  let acceso = false, durata = 0, candidato = 0;
  let codice = "", ultimoCodice = "", spazioMesso = true;
  const accese = [], pause = [];
  let uscita = "", base = 0, consegnato = 0, sporco = 0; // indici assoluti nel testo
  let eventi = [], inizioTx = 0, elementiTx = 0;
  // L'ultima pausa chiusa: se il segno che la segue si rivela un disturbo, la pausa riprende da lì.
  let pausaPrima = 0, pausaContata = false, pausaInEventi = false;
  // L'ultimo segno chiuso: se la pausa che lo segue è solo un buco (un'eco, un'evanescenza), il segno continua.
  let segnoPrima = 0, segnoScritto = false, segnoContato = false, segnoInEventi = false;
  const lunghezza = () => base + uscita.length;

  function sostituisci(da, t) {
    const rel = da - base;
    if (rel < 0) return;
    const vecchio = uscita.slice(rel);
    if (vecchio === t) return;
    let k = 0;
    while (k < vecchio.length && k < t.length && vecchio[k] === t[k]) k++;
    uscita = uscita.slice(0, rel + k) + t.slice(k);
    sporco = Math.min(sporco, da + k);
  }
  function impostaPunto(v) {
    const nuovo = limita(v, 0.02, 0.45);
    if (Math.abs(nuovo - punto) / punto > 0.01) { punto = nuovo; quandoCambiaPunto?.(punto); } else punto = nuovo;
  }
  // Segni tutti uguali (solo punti o solo linee, come in «O» o «S»): non c'è un altro gruppo con cui
  // confrontarli. Si decide così: oltre 0,2 s è una linea, sotto 0,1 s un punto (sono i tempi di una
  // mano umana); in mezzo si guarda la pausa fra i segni della stessa lettera, che vale un punto:
  // un segno lungo almeno il doppio della pausa è una linea.
  function stimaSingola() {
    const c = Math.exp(media(accese.slice(-8).map(Math.log)));
    const interne = pause.filter(g => g * punto < 2.5 * c).map(g => g * punto);
    let linea;
    if (c >= 0.2) linea = true;
    else if (c <= 0.1) linea = false;
    else if (interne.length) linea = c / mediana(interne) >= 1.6;
    else linea = c >= sogliaLinea;
    impostaPunto(0.5 * punto + 0.5 * (linea ? c / 3 : c));
    sogliaLinea = linea ? Math.min(0.7 * c, 2 * punto) : Math.max(1.6 * c, 2 * punto);
  }
  function aggiornaAccese(sec) {
    if (sec < 0.35 * Math.min(punto, sogliaLinea / 2) && accese.length >= 4) return false; // disturbo, non fa statistica
    accese.push(sec); if (accese.length > 30) accese.shift();
    const g = accese.length >= 3 ? dueGruppi(accese.map(Math.log), 1.5) : null;
    if (!g) { stimaSingola(); return true; }
    const cP = Math.exp(g.a), cL = Math.exp(g.b);
    sogliaLinea = Math.sqrt(cP * cL);
    impostaPunto((cP + cL / 3) / 2);
    return true;
  }
  function aggiornaPause(sec) {
    const g = sec / punto;
    if (g > 150 || g < 0.2) return false;
    pause.push(g); if (pause.length > 60) pause.shift();
    if (pause.length < 8) return true; // con poche pause si tengono le soglie di partenza
    const lg = pause.map(Math.log);
    let d = dueGruppi(lg, 1.6, 3);
    if (!d) return true;
    // Se ci sono anche pause molto lunghe (fra parole, o un esercizio fatto con calma) la prima divisione
    // può mettere insieme pause interne e pause fra lettere: si divide ancora la parte bassa e si tiene
    // la divisione il cui gruppo basso sta attorno a un punto (la pausa dentro la lettera).
    const sotto = lg.filter(x => x < d.confine);
    const d2 = sotto.length >= 6 ? dueGruppi(sotto, 1.6, 3) : null;
    if (d2 && d2.nBasse >= Math.max(4, 0.3 * sotto.length) && Math.exp(d2.a) < 1.4 && d2.b - d2.a >= Math.log(2.2) && d.b - d2.b >= Math.log(2)) d = d2;
    sogliaLettera = limita(Math.exp(d.confine), 1.5, 10);
    // Pause lunghe: la loro mediana è una pausa fra lettere (le pause fra parole sono di meno). Le pause
    // fra parole sono quelle ben più lunghe (oltre 1,25 volte); il confine sta a metà, in scala logaritmica.
    const lunghe = pause.filter(x => x >= sogliaLettera);
    let nuova;
    if (lunghe.length >= 3) {
      const cL = mediana(lunghe), alte = lunghe.filter(x => x > 1.25 * cL);
      const cW = alte.length ? mediana(alte) : 0, r = cL / Math.exp(d.a);
      if (cW / cL >= 1.4) nuova = limita(Math.sqrt(cL * cW), sogliaLettera * 1.2, 120);
      // Una sola famiglia di pause lunghe: di solito sono fra lettere; se sono circa 7 volte le pause
      // interne sono pause fra parole (parole di una lettera sola, come «5 7 9»).
      else nuova = r >= 5.5 && r <= 11 ? limita(0.6 * cL, sogliaLettera * 1.2, 120) : limita(cL * 1.8, Math.max(5, sogliaLettera * 1.5), 120);
    }
    // La soglia delle parole si muove con calma: una pausa strana non la sposta di colpo.
    if (nuova) sogliaParola = pause.length < 12 ? nuova : Math.exp(0.75 * Math.log(sogliaParola) + 0.25 * Math.log(nuova));
    return true;
  }
  // Rilettura della trasmissione da capo con le soglie di adesso (solo all'inizio).
  function ricalcola(conSpazio) {
    let t = "", cod = "", prec = "", dopoSpazio = true;
    const chiudiLettera = () => {
      const ch = INVERSO[cod];
      if (!ch && prec && !dopoSpazio && INVERSO[prec + cod]) { t = t.slice(0, t.length - lettera(prec).length) + INVERSO[prec + cod]; prec += cod; }
      else { t += ch ?? DUBBIO; prec = cod; }
      cod = ""; dopoSpazio = false;
    };
    for (const e of eventi) {
      if (e.acceso) { cod += e.sec < sogliaLinea ? "." : "-"; continue; }
      const g = e.sec / punto;
      if (cod && g > sogliaLettera) chiudiLettera();
      if (g > sogliaParola && t && !dopoSpazio) { t += " "; dopoSpazio = true; prec = ""; }
    }
    if (cod) chiudiLettera();
    if (conSpazio && t && !dopoSpazio) t += " ";
    sostituisci(inizioTx, t);
  }
  const iniziale = () => elementiTx <= ricalcoloIniziale && inizioTx >= base;

  function emetti() {
    if (!codice) return;
    if (iniziale()) ricalcola(false);
    else {
      const ch = INVERSO[codice];
      // Lettera spezzata da un'esitazione: se i due pezzi insieme fanno una lettera vera, si riuniscono.
      if (!ch && ultimoCodice && !spazioMesso && INVERSO[ultimoCodice + codice]) {
        sostituisci(lunghezza() - lettera(ultimoCodice).length, INVERSO[ultimoCodice + codice]);
        ultimoCodice += codice;
      } else { uscita += ch ?? DUBBIO; ultimoCodice = codice; }
    }
    if (iniziale()) ultimoCodice = codice;
    codice = ""; spazioMesso = false;
  }
  function spazio() {
    if (iniziale()) ricalcola(true); else uscita += " ";
    spazioMesso = true; ultimoCodice = "";
  }
  function chiudi(eraAcceso, ms) {
    if (ms <= 0) return; // all'avvio non c'è una pausa prima del primo segno
    const sec = ms / 1000;
    if (eraAcceso) {
      // Più di due secondi acceso non è Morse (una portante, una sintonia): non si conta.
      segnoScritto = segnoContato = segnoInEventi = false;
      if (sec > 2) { codice = ""; return; }
      segnoContato = aggiornaAccese(sec);
      codice += sec < sogliaLinea ? "." : "-";
      segnoScritto = codice.length <= 9;
      if (codice.length > 9) codice = codice.slice(-9);
      segnoInEventi = elementiTx <= ricalcoloIniziale;
      if (segnoInEventi) { eventi.push({acceso: true, sec}); elementiTx++; }
      return;
    }
    // Silenzio lungo: comincia una trasmissione nuova (si rilegge da capo il suo inizio).
    pausaContata = pausaInEventi = false;
    if (sec > Math.max(8, 3 * sogliaParola * punto)) { eventi = []; elementiTx = 0; inizioTx = lunghezza(); return; }
    pausaContata = aggiornaPause(sec);
    if (elementiTx <= ricalcoloIniziale && elementiTx > 0) { eventi.push({acceso: false, sec}); pausaInEventi = true; }
  }
  // Un «segno» molto più corto di un punto, quando la velocità è ormai nota, è un disturbo (un colpo di
  // rumore fra i segni, frequente con un segnale forte e il filtro stretto della radio): non si scrive e
  // la pausa in cui è caduto continua come se non ci fosse stato.
  function disturbo(ms) {
    return scartaBrevi > 0 && accese.length >= 8 && ms < Math.min(50, 1000 * scartaBrevi * Math.min(punto, sogliaLinea / 2));
  }
  // Un buco molto più corto della pausa fra i segni (un'eco che si cancella, un attimo di evanescenza)
  // non divide il segno in due.
  function buco(ms) {
    return scartaBrevi > 0 && accese.length >= 8 && segnoPrima > 0 && ms < Math.min(40, 750 * scartaBrevi * Math.min(punto, sogliaLinea / 2));
  }
  function annullaSegno() {
    if (segnoScritto) codice = codice.slice(0, -1);
    if (segnoContato) accese.pop();
    if (segnoInEventi && eventi.length && eventi[eventi.length - 1].acceso) { eventi.pop(); elementiTx--; }
    segnoScritto = segnoContato = segnoInEventi = false;
  }
  function annullaPausa() {
    if (pausaContata) pause.pop();
    if (pausaInEventi && eventi.length && !eventi[eventi.length - 1].acceso) eventi.pop();
    pausaContata = pausaInEventi = false;
  }
  function controllaPausa() {
    if (codice && durata / 1000 > sogliaLettera * punto) emetti();
    if (!spazioMesso && !codice && durata / 1000 > sogliaParola * punto) spazio();
  }
  return {
    get punto() { return punto; }, get acceso() { return acceso; }, get sogliaLinea() { return sogliaLinea; },
    get sogliaLettera() { return sogliaLettera; }, get sogliaParola() { return sogliaParola; },
    // Per mostrare la lettera mentre si batte: segni già battuti e quanto manca alla chiusura (0-1).
    get inCorso() { return codice; },
    get chiusura() { return codice && !acceso ? Math.min(1, durata / 1000 / (sogliaLettera * punto)) : 0; },
    // ora = acceso adesso; ms = tempo passato dall'ultima chiamata.
    avanza(ora, ms = 1) {
      durata += ms;
      if (ora !== acceso) {
        // Il cambio vale solo se dura: impulsi e buchi più brevi del minimo sono disturbi.
        candidato += ms;
        // (al più 30 ms: se la velocità stimata fosse molto più lenta del vero, i segni non sparirebbero)
        if (candidato >= Math.max(minimo, Math.min(30, punto * 1000 * 0.2))) {
          const ms = durata - candidato;
          if (acceso && disturbo(ms)) {
            annullaPausa();
            acceso = false; durata = pausaPrima + ms + candidato; candidato = 0; segnoPrima = 0;
            return;
          }
          if (!acceso && buco(ms)) {
            annullaSegno();
            acceso = true; durata = segnoPrima + ms + candidato; candidato = 0; pausaPrima = 0;
            return;
          }
          chiudi(acceso, ms);
          if (acceso) segnoPrima = ms; else pausaPrima = ms;
          acceso = ora; durata = candidato; candidato = 0;
        }
      } else { candidato = 0; if (!acceso) controllaPausa(); }
    },
    prendi() {
      const da = Math.min(sporco, consegnato);
      const r = {togli: consegnato - da, metti: uscita.slice(da - base)};
      consegnato = sporco = lunghezza();
      if (uscita.length > 4000) { const via = uscita.length - 2000; uscita = uscita.slice(via); base += via; }
      return r;
    },
    // Cancella: la lettera che si sta battendo, oppure (se non ce n'è) l'ultima lettera scritta.
    // Da lì in poi niente riletture dell'inizio: quello che si cancella resta cancellato.
    cancella() {
      eventi = []; elementiTx = ricalcoloIniziale + 1; candidato = 0;
      if (codice) { codice = ""; return; }
      const m = uscita.match(/(<[A-Z]+>|\S)\s*$/);
      if (!m) return;
      const da = lunghezza() - m[0].length;
      if (da < base) return;
      uscita = uscita.slice(0, da - base);
      sporco = Math.min(sporco, da);
      ultimoCodice = ""; spazioMesso = !uscita.length || /\s$/.test(uscita);
    },
    azzera() { segnoPrima = 0; segnoScritto = segnoContato = segnoInEventi = false; pausaPrima = 0; pausaContata = pausaInEventi = false; codice = ""; ultimoCodice = ""; spazioMesso = true; durata = 0; candidato = 0; acceso = false; eventi = []; elementiTx = 0; inizioTx = lunghezza(); }
  };
}
// Applica un'uscita a correzioni a un testo.
export const applica = (testo, r) => testo.slice(0, testo.length - r.togli) + r.metti;

// Decodificatore CW dall'audio: tono cercato da solo (il più forte) o scelto toccando la cascata e poi
// seguito entro ±50 Hz; inviluppo con filtro adatto alla velocità; soglia fra fondo e picco che segue
// l'evanescenza; l'interprete dei tempi qui sopra.
export function nuovoDecodificatoreCw(fsIn, opzioni = {}) {
  const dec = nuovoDecimatore(fsIn, 8000);
  const fs = dec.fsOut;
  const spettro = nuovoSpettro(fs, 1024, 0.85);
  const imp = {tono: 700, autoTono: true, sogliaDb: 8, min: 300, max: 1200, maxLargo: 3000, ...opzioni};
  const passo = Math.round(fs / 1000); // una decisione al millisecondo
  let fase = 0, accI = 0, accQ = 0, k = 0;
  // Filtro dell'inviluppo: media degli ultimi L millisecondi (L ≈ un quarto di punto, fra 4 e 40 ms).
  // La storia resta sempre la stessa: cambiare L non spezza i segni.
  const storiaI = new Float32Array(64), storiaQ = new Float32Array(64);
  let ps = 0, lungFiltro = 10;
  const preparaFiltro = punto => { lungFiltro = limita(Math.round(punto * 1000 / 4), 4, 40); };
  // Un interprete per rivelatore: entrambi leggono sempre, si mostra quello del rivelatore in uso.
  const intS = nuovoInterprete({quandoCambiaPunto: preparaFiltro}), intL = nuovoInterprete();
  preparaFiltro(intS.punto);
  let testoS = "", testoL = "";                 // testo di ciascuno (per poter passare dall'uno all'altro)
  const tappe = [];                             // ogni secondo: {t, lS, lL}
  let ultimoCambio = 0, uscitaExtra = null;
  // Due rivelatori lavorano insieme sullo stesso audio:
  // «stretto» = il tono della radio, fisso, con un filtro stretto (il migliore col rumore della radio);
  // «largo» = il tono più forte istante per istante fra 300 e 3.000 Hz, anche se cambia nota (un fischio,
  // un oscillatore che scivola). Si usa quello che separa meglio i segni dal fondo.
  function nuovoLivello(interprete) {
    const l = {livS: 0, livN: 0, rapportoDb: -99, sopra: false, primi: [], coda: new Float32Array(40), nCoda: 0, pausa: [], tPausa: 0, eraAcceso: false};
    // Coda dell'eco: quanto resta del segnale dopo la fine di un segno, a 10, 20, … 400 ms (media su
    // tante pause, senza il pezzo finale dove sta già salendo il segno seguente). In una stanza che
    // rimbomba (telefono davanti a un altoparlante) è alta: la soglia, in quel momento, sale sopra di lei.
    const chiudiCoda = finita => {
      const guardia = finita ? lungFiltro + Math.min(30, interprete.punto * 200) + 5 : 0;
      const a = l.pausa.length - guardia;
      if (a > lungFiltro) {
        l.nCoda++;
        const v = Math.max(0.1, 1 / l.nCoda);
        for (let b = 0; b < 40 && b * 10 < a; b++) {
          let somma = 0, n = 0;
          for (let i = Math.max(b * 10, lungFiltro); i < Math.min(a, b * 10 + 10); i++) { somma += l.pausa[i]; n++; }
          if (n) l.coda[b] += v * (somma / n - l.coda[b]);
        }
      }
      l.pausa.length = 0;
    };
    l.codaA = t => l.nCoda >= 5 ? l.coda[Math.min(39, Math.max(Math.floor(lungFiltro / 10), Math.floor(t / 10)))] : 0;
    l.aggiorna = (ampiezza, acceso) => {
      if (l.primi.length < 60) {
        l.primi.push(ampiezza);
        if (l.primi.length === 60) { const o = [...l.primi].sort((x, y) => x - y); l.livN = o[15] + 1e-9; l.livS = Math.max(4 * l.livN, o[59]); }
        return false;
      }
      if (acceso) { if (!l.eraAcceso && l.tPausa) chiudiCoda(true); l.tPausa = 0; }
      else {
        if (++l.tPausa <= 400) l.pausa.push(ampiezza);
        if (l.tPausa === 400) chiudiCoda(false);
      }
      l.eraAcceso = acceso;
      // Soglia a metà fra fondo e segnale (in decibel), con un po' di isteresi.
      // Mai più di ~9 dB sotto il segnale: con poco rumore (telefono vicino all'altoparlante) la coda
      // dell'eco della stanza resterebbe sopra la soglia e riempirebbe le pause. E sopra la coda dell'eco.
      const base = Math.max(Math.sqrt(l.livS * l.livN), 0.5 * l.livS);
      const codaOn = l.codaA(l.tPausa), codaOff = l.codaA(0);
      const soglia = acceso ? Math.max(0.8 * base, Math.min(1.8 * codaOff, 0.5 * l.livS)) : Math.max(1.2 * base, Math.min(3 * codaOn, 0.7 * l.livS));
      l.sopra = ampiezza > soglia;
      if (l.sopra) l.livS += (ampiezza > l.livS ? 0.05 : 0.01) * (ampiezza - l.livS); // segue i segni e l'evanescenza
      else l.livN += (ampiezza < l.livN ? 0.01 : 0.003) * (ampiezza - l.livN);       // il fondo, solo fra i segni
      l.livS = Math.max(l.livS * 0.99985, 2 * l.livN);                                // senza segni il segnale scende piano
      l.rapportoDb = 20 * Math.log10(l.livS / l.livN);
      return true;
    };
    return l;
  }
  const stretto = nuovoLivello(intS), largo = nuovoLivello(intL);
  let contaNote = 0;
  let modo = "stretto", contaModo = 0, rapportoDb = -99, segnale = false, ultimoLargo = 0, tonoLargo = 0;
  // Rivelatore largo: spettro di 16 ms ogni 2 ms, si prende la riga più forte nella banda.
  const NL = 128, finL = new Float32Array(NL), bufL = new Float32Array(NL), reL = new Float32Array(NL), imL = new Float32Array(NL);
  for (let i = 0; i < NL; i++) finL[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (NL - 1));
  let pL = 0, contaL = 0;
  function campioneLargo(v) {
    bufL[pL] = v; pL = (pL + 1) % NL;
    if (++contaL < 16) return;
    contaL = 0;
    for (let i = 0; i < NL; i++) { reL[i] = bufL[(pL + i) % NL] * finL[i]; imL[i] = 0; }
    fft(reL, imL);
    const da = Math.max(1, Math.floor(300 / fs * NL)), a = Math.min(NL / 2 - 1, Math.ceil(imp.maxLargo / fs * NL));
    let m = 0, im = da;
    for (let i = da; i <= a; i++) { const q = reL[i] * reL[i] + imL[i] * imL[i]; if (q > m) { m = q; im = i; } }
    ultimoLargo = Math.sqrt(m) / (NL / 4); tonoLargo = im * fs / NL;
  }
  // Quanto cambia la nota durante i segni (scarto mediano dal suo valore tipico, in Hz).
  const noteSegni = [];
  function scegliModo() {
    // Scelta fatta a mano (radio o fischio): niente automatismi.
    if (imp.rivelatore === "stretto" || imp.rivelatore === "largo") { if (modo !== imp.rivelatore) cambiaModo(imp.rivelatore); return; }
    if (noteSegni.length < 40) return;
    const med = mediana(noteSegni), scarto = mediana(noteSegni.map(f => Math.abs(f - med)));
    // In automatico si resta sul rivelatore della radio finché c'è un tono fermo nella banda della radio;
    // si passa al largo solo se lì non c'è niente e il largo sente segni netti (per esempio un fischio
    // acuto). Per un fischio in qualsiasi nota si sceglie «fischio» a mano.
    void scarto;
    const vLargo = !presente && largo.rapportoDb >= 14;
    const vStretto = presente;
    let nuovo = modo;
    if (modo === "stretto" && vLargo) { if (++contaModo >= 3) nuovo = "largo"; }
    else if (modo === "largo" && vStretto) { if (++contaModo >= 3) nuovo = "stretto"; }
    else contaModo = 0;
    if (nuovo !== modo) cambiaModo(nuovo);
  }
  // Cambiando rivelatore si rilegge con l'altro interprete il testo dall'ultimo cambio (al più 20 secondi fa).
  function cambiaModo(nuovo) {
    const da = Math.max(ultimoCambio, tempo - 20);
    const c = tappe.find(x => x.t >= da) || {lS: testoS.length, lL: testoL.length};
    const [vecchio, lv, nuovoTesto, ln] = modo === "stretto" ? [testoS, c.lS, testoL, c.lL] : [testoL, c.lL, testoS, c.lS];
    uscitaExtra = {togli: vecchio.length - lv, metti: nuovoTesto.slice(ln)};
    modo = nuovo; contaModo = 0; ultimoCambio = tempo;
  }
  let tempo = 0, campioniRicerca = 0, presente = false, presenteFinoA = 0, tonoDb = -99, candidatoTono = null;
  const r = spettro.risoluzione;
  // L'audio passa al rivelatore con 250 ms di ritardo: così lo spettro ha già visto il tono quando arriva
  // il primo segno, e il primo segno di una trasmissione non si perde né si accorcia.
  const RIT = Math.round(0.25 * fs), ritardo = new Float32Array(RIT);
  let ri = 0, riempito = 0;
  // Presenza immediata: il tono si vede già in un solo blocco dello spettro.
  function bloccoSpettro(re, im) {
    const n = re.length, i0 = Math.round(imp.tono / fs * n);
    let pt = 0;
    for (let j = i0 - 1; j <= i0 + 1; j++) pt = Math.max(pt, re[j] * re[j] + im[j] * im[j]);
    const a = Math.floor(imp.min / fs * n), b = Math.ceil(imp.max / fs * n), banda = [];
    for (let j = a; j <= b; j++) banda.push(re[j] * re[j] + im[j] * im[j]);
    if (pt / (mediana(banda) || 1e-12) > 30) { presente = true; presenteFinoA = Math.max(presenteFinoA, tempo + 4); }
  }

  function decisione(ampiezza) {
    const ok1 = stretto.aggiorna(ampiezza, intS.acceso), ok2 = largo.aggiorna(ultimoLargo, intL.acceso);
    if (!ok1 || !ok2) return;
    const segS = presente && stretto.rapportoDb >= imp.sogliaDb, segL = largo.rapportoDb >= imp.sogliaDb + 4;
    intS.avanza(segS && stretto.sopra, 1);
    intL.avanza(segL && largo.sopra, 1);
    if (segL && largo.sopra && (contaNote = (contaNote + 1) % 4) === 0) { noteSegni.push(tonoLargo); if (noteSegni.length > 150) noteSegni.shift(); }
    rapportoDb = modo === "stretto" ? stretto.rapportoDb : largo.rapportoDb;
    segnale = modo === "stretto" ? segS : segL;
    imp.traccia?.(modo === "stretto" ? segS && stretto.sopra : segL && largo.sopra, ampiezza, stretto.livS, stretto.livN, stretto.codaA(0), intS.punto);
  }
  // Potenza dello spettro medio vicino a una frequenza (±1 riga).
  const potenza = (m, f) => { const i = Math.round(f / r); let p = 0; for (let j = i - 1; j <= i + 1; j++) p = Math.max(p, m[j] || 0); return p; };
  const piccoFine = (m, im) => {
    const y0 = m[im - 1], y1 = m[im], y2 = m[im + 1], den = y0 - 2 * y1 + y2;
    return (im + (den ? 0.5 * (y0 - y2) / den : 0)) * r;
  };
  function cercaPicco(m, da, a) {
    let im = Math.max(1, Math.floor(da / r));
    for (let i = im; i <= Math.ceil(a / r); i++) if (m[i] > m[im]) im = i;
    return im;
  }
  function sintonia() {
    const m = spettro.media;
    const fondo = mediana(m.subarray(Math.floor(imp.min / r), Math.ceil(imp.max / r))) || 1e-12;
    tonoDb = 10 * Math.log10(potenza(m, imp.tono) / fondo);
    if (tonoDb >= 10) { presente = true; presenteFinoA = tempo + 4; } else if (tempo > presenteFinoA) presente = false;
    // Il tono si sposta solo fra un segno e l'altro, e di poco senza ripartire da zero.
    if (intS.acceso) return;
    let f = null;
    if (imp.autoTono) {
      const im = cercaPicco(m, imp.min, imp.max);
      if (m[im] / fondo < 20) return;
      const fp = piccoFine(m, im);
      const lontano = Math.abs(fp - imp.tono) > 50;
      // Un'altra stazione più forte: si cambia solo se lo è di 6 dB per due controlli di fila, o se la nostra tace.
      if (lontano && presente && m[im] < 4 * potenza(m, imp.tono)) { candidatoTono = null; return; }
      if (lontano && presente) { if (!candidatoTono || Math.abs(candidatoTono - fp) > 20) { candidatoTono = fp; return; } }
      candidatoTono = null; f = fp;
    } else {
      // Tono scelto: si segue entro ±50 Hz (la radio o la stazione possono scivolare).
      const im = cercaPicco(m, imp.tono - 50, imp.tono + 50);
      if (m[im] / fondo < 20) return;
      f = piccoFine(m, im);
    }
    const scarto = Math.abs(f - imp.tono);
    if (scarto > Math.max(2, 100 / lungFiltro)) {
      imp.tono = f;
      if (scarto > 60) stretto.livS = 4 * stretto.livN; // stazione diversa: si rimisura il segnale, il fondo resta
    }
  }
  return {
    get fs() { return fs; },
    stato() {
      return {tono: modo === "largo" ? tonoLargo : imp.tono, modo, ppm: Math.round(1.2 / (modo === "stretto" ? intS : intL).punto), rapportoDb, tonoDb, presente: presente || modo === "largo" && segnale, segnale, acceso: (modo === "stretto" ? intS : intL).acceso,
        autoTono: imp.autoTono, sogliaDb: imp.sogliaDb, sogliaLettera: intS.sogliaLettera, sogliaParola: intS.sogliaParola};
    },
    imposta(n) {
      const prima = imp.tono;
      Object.assign(imp, n);
      if (n.tono !== undefined && Math.abs(n.tono - prima) > 60) stretto.livS = 4 * stretto.livN;
    },
    // Toccando la cascata: si aggancia il picco più vicino entro ±60 Hz.
    aggancia(f) {
      const m = spettro.media;
      const im = cercaPicco(m, f - 60, f + 60);
      const fondo = mediana(m.subarray(Math.floor(imp.min / r), Math.ceil(imp.max / r))) || 1e-12;
      imp.tono = m[im] / fondo > 10 ? piccoFine(m, im) : f;
      imp.autoTono = false; stretto.livS = 4 * stretto.livN; modo = "stretto";
      return imp.tono;
    },
    azzera() { intS.azzera(); intL.azzera(); intS.prendi(); intL.prendi(); testoS = testoL = ""; tappe.length = 0; ultimoCambio = tempo; uscitaExtra = null; },
    // Restituisce l'uscita a correzioni {togli, metti} (vedi applica).
    elabora(campioni) {
      const x = dec.elabora(campioni);
      spettro.elabora(x, bloccoSpettro);
      const w = 2 * Math.PI * imp.tono / fs;
      for (let i = 0; i < x.length; i++) {
        const v = ritardo[ri]; ritardo[ri] = x[i]; ri = ri + 1 === RIT ? 0 : ri + 1;
        if (riempito < RIT) { riempito++; continue; }
        campioneLargo(v);
        fase += w; if (fase > 1e4) fase %= 2 * Math.PI;
        accI += v * Math.cos(fase); accQ -= v * Math.sin(fase);
        if (++k >= passo) {
          storiaI[ps] = accI; storiaQ[ps] = accQ; accI = accQ = 0; k = 0;
          let sI = 0, sQ = 0;
          for (let j = 0, q = ps; j < lungFiltro; j++, q = (q + 63) & 63) { sI += storiaI[q]; sQ += storiaQ[q]; }
          ps = (ps + 1) & 63;
          decisione(Math.hypot(sI, sQ) / lungFiltro);
        }
      }
      campioniRicerca += x.length; tempo += x.length / fs;
      if (campioniRicerca >= fs / 16 && spettro.blocchi >= 4) { campioniRicerca = 0; sintonia(); scegliModo(); }
      const rS = intS.prendi(), rL = intL.prendi();
      testoS = applica(testoS, rS); testoL = applica(testoL, rL);
      if (!tappe.length || tempo - tappe[tappe.length - 1].t >= 1) { tappe.push({t: tempo, lS: testoS.length, lL: testoL.length}); if (tappe.length > 40) tappe.shift(); }
      // Testi lunghi: si tiene la coda (le tappe si spostano con lei).
      for (const [chiave, l] of [["S", testoS.length], ["L", testoL.length]]) if (l > 6000) {
        const via = l - 3000;
        if (chiave === "S") testoS = testoS.slice(via); else testoL = testoL.slice(via);
        for (const t of tappe) t["l" + chiave] = Math.max(0, t["l" + chiave] - via);
      }
      let r = modo === "stretto" ? rS : rL;
      if (uscitaExtra) {
        // Cambio di rivelatore: prima si sostituisce la coda del vecchio con quella del nuovo, poi si
        // applica quello che il nuovo ha aggiunto in quest'ultimo pezzo (le due correzioni in una sola).
        const e = uscitaExtra; uscitaExtra = null;
        r = r.togli <= e.metti.length
          ? {togli: e.togli, metti: e.metti.slice(0, e.metti.length - r.togli) + r.metti}
          : {togli: e.togli + r.togli - e.metti.length, metti: r.metti};
      }
      return r;
    }
  };
}
