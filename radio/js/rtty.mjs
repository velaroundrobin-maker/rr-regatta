// RR Radio · decodificatore RTTY (codice Baudot ITA2, partenza-arresto).
// Demodulazione FSK non coerente con filtro adattato (somma su un bit) e riconoscimento automatico
// di centro, spostamento, velocità e inversione dei toni.
import {nuovoDecimatore, nuovoSpettro, mediana} from "./dsp.mjs";

export const VELOCITA = [45.45, 50, 75, 100];
export const SPOSTAMENTI = [170, 425, 450, 850];
export const LETTERE = ["", "E", "\n", "A", " ", "S", "I", "U", "\r", "D", "R", "J", "N", "F", "C", "K",
  "T", "Z", "L", "W", "H", "Y", "P", "Q", "O", "B", "G", null, "M", "X", "V", null];
export const CIFRE = ["", "3", "\n", "-", " ", "'", "8", "7", "\r", "", "4", "", ",", "!", ":", "(",
  "5", "+", ")", "2", "", "6", "0", "1", "9", "?", "&", null, ".", "/", "=", null];
export const FIGS = 0x1b, LTRS = 0x1f;

// Traduce i codici a 5 bit in testo, con i cambi lettere/cifre e il ritorno alle lettere dopo lo spazio.
export function nuovoBaudot({ritornoSuSpazio = true} = {}) {
  let cifre = false;
  return {
    get cifre() { return cifre; },
    carattere(codice) {
      if (codice === FIGS) { cifre = true; return ""; }
      if (codice === LTRS) { cifre = false; return ""; }
      const c = (cifre ? CIFRE : LETTERE)[codice];
      if (codice === 0x04 && ritornoSuSpazio) cifre = false;
      return c === "\r" ? "" : c;
    }
  };
}

// Codifica (serve alle prove): testo → codici a 5 bit con i cambi necessari.
export function codificaBaudot(testo) {
  const out = []; let cifre = null;
  for (const ch of testo.toUpperCase()) {
    if (ch === " ") { out.push(0x04); if (cifre) cifre = false; continue; }
    if (ch === "\n") { out.push(0x08, 0x02); continue; }
    let i = LETTERE.indexOf(ch);
    if (i > 0 && ch !== "") { if (cifre !== false) { out.push(LTRS); cifre = false; } out.push(i); continue; }
    i = CIFRE.indexOf(ch);
    if (i > 0 && ch !== "") { if (cifre !== true) { out.push(FIGS); cifre = true; } out.push(i); }
  }
  return out;
}

// Ricevitore partenza-arresto: 1 bit di partenza, 5 dati (dal meno significativo), arresto.
// d > 0 = mark, d < 0 = space. I campioni arrivano già passati nel filtro adattato lungo un bit,
// quindi il centro di ogni bit cade mezzo bit dopo il passaggio per lo zero.
export function nuovoUart(lunghezzaBit, inverso = false) {
  let prec = 0, inQuadro = false, t = 0, k = 0, codice = 0, conf = 0;
  let buoni = 0, errori = 0;
  const caratteri = [];
  return {
    inverso, lunghezzaBit, caratteri,
    get buoni() { return buoni; }, get errori() { return errori; },
    punteggio() { return buoni - 2 * errori; },
    decadi(f) { buoni *= f; errori *= f; },
    campione(dd) {
      const d = inverso ? -dd : dd;
      if (!inQuadro) {
        if (prec > 0 && d <= 0) { inQuadro = true; t = 0; k = 0; codice = 0; conf = 0; }
        prec = d; return;
      }
      t++;
      if (t >= (k + 0.5) * lunghezzaBit) {
        conf += Math.abs(d);
        if (k === 0) { if (d >= 0) { inQuadro = false; errori += 0.25; } }
        else if (k <= 5) { if (d > 0) codice |= 1 << (k - 1); }
        else {
          inQuadro = false;
          if (d > 0) { buoni++; caratteri.push({codice, conf: conf / 7}); }
          else errori++;
        }
        k++;
      }
      prec = d;
    }
  };
}

// Cerca nello spettro medio la coppia di toni più forte fra gli spostamenti ammessi.
export function trovaToni(media, risoluzione, {min = 300, max = 3000, spostamenti = SPOSTAMENTI} = {}) {
  const n = media.length;
  const rumore = mediana(media.subarray(Math.floor(min / risoluzione), Math.ceil(max / risoluzione))) || 1e-12;
  const picco = f => {
    const c = Math.round(f / risoluzione); let m = 0, im = c;
    for (let i = c - 2; i <= c + 2; i++) if (i > 0 && i < n && media[i] > m) { m = media[i]; im = i; }
    return {p: m, i: im};
  };
  let meglio = null;
  for (const s of spostamenti) {
    for (let fc = min + s / 2; fc <= max - s / 2; fc += risoluzione) {
      const a = picco(fc - s / 2), b = picco(fc + s / 2);
      const forza = Math.min(a.p, b.p) / rumore;
      if (!meglio || forza > meglio.forza) meglio = {fc, shift: s, forza, ia: a.i, ib: b.i};
    }
  }
  if (!meglio) return null;
  // Rifinitura: interpolazione parabolica dei due picchi.
  const affina = i => {
    if (i <= 0 || i >= n - 1) return i * risoluzione;
    const y0 = media[i - 1], y1 = media[i], y2 = media[i + 1];
    const den = y0 - 2 * y1 + y2;
    return (i + (den ? 0.5 * (y0 - y2) / den : 0)) * risoluzione;
  };
  const fa = affina(meglio.ia), fb = affina(meglio.ib);
  const misurato = fb - fa;
  const shift = spostamenti.reduce((x, y) => Math.abs(y - misurato) < Math.abs(x - misurato) ? y : x);
  // Ogni tono si misura col baricentro della sua metà di spettro: regge i toni allargati
  // (velocità alte, spostamento stretto) e non si sposta se un tono resta acceso più dell'altro.
  let fc = (fa + fb) / 2;
  const w = Math.min(shift / 2 - 5, 80);
  const baricentro = (f0) => {
    const da = Math.max(1, Math.floor((f0 - w) / risoluzione)), a = Math.min(n - 1, Math.ceil((f0 + w) / risoluzione));
    let sp = 0, sf = 0;
    for (let i = da; i <= a; i++) { const p = Math.max(0, media[i] - 3 * rumore); sp += p; sf += p * i * risoluzione; }
    return sp > 0 ? sf / sp : f0;
  };
  for (let giro = 0; giro < 3; giro++) fc = (baricentro(fc - shift / 2) + baricentro(fc + shift / 2)) / 2;
  return {fc, shift, forza: meglio.forza, snrDb: 10 * Math.log10(meglio.forza)};
}

// Canale di demodulazione per una velocità: somme su un bit di I e Q per i due toni.
function nuovoCanale(fs, baud) {
  const N = Math.max(2, Math.round(fs / baud));
  const anelli = [new Float32Array(N), new Float32Array(N), new Float32Array(N), new Float32Array(N)];
  const somme = [0, 0, 0, 0];
  const T = fs / baud;
  let p = 0, n = 0, segno = 0, ultimo = -1, coeAcc = 0, coeN = 0;
  return {
    baud, N, lunghezzaBit: T,
    uart: [nuovoUart(T, false), nuovoUart(T, true)],
    // Coerenza dei passaggi per lo zero con la durata del bit: gli intervalli fra due transizioni
    // sono multipli di mezzo bit (l'arresto dura 1,5 bit). Vicino a 1 = velocità giusta.
    get coerenza() { return coeN > 3 ? coeAcc / coeN : 0; },
    decadi(f) { coeAcc *= f; coeN *= f; },
    campione(mi, mq, si, sq) {
      const v = [mi, mq, si, sq];
      for (let j = 0; j < 4; j++) { somme[j] += v[j] - anelli[j][p]; anelli[j][p] = v[j]; }
      p = (p + 1) % N; n++;
      const m = Math.hypot(somme[0], somme[1]), s = Math.hypot(somme[2], somme[3]);
      const d = (m - s) / (m + s + 1e-9);
      const nuovo = d > 0.2 ? 1 : d < -0.2 ? -1 : segno;
      if (nuovo !== segno) {
        if (segno !== 0 && ultimo >= 0) {
          const delta = n - ultimo;
          if (delta < 8 * T && delta > 0.6 * T) { coeAcc += Math.cos(4 * Math.PI * delta / T); coeN++; }
          else if (delta <= 0.6 * T) { coeAcc -= 1; coeN++; }
        }
        ultimo = n; segno = nuovo;
      }
      return d;
    }
  };
}

export function nuovoRtty(fsIn, opzioni = {}) {
  const dec = nuovoDecimatore(fsIn, 8000);
  const fs = dec.fsOut;
  const spettro = nuovoSpettro(fs, 2048, 0.85);
  const imp = {
    fc: 1900, shift: 450, baud: 50, inverso: false,
    auto: {centro: true, shift: true, baud: true, inverso: true},
    ritornoSuSpazio: true, soglia: 0.25,
    ...opzioni
  };
  imp.auto = {centro: true, shift: true, baud: true, inverso: true, ...(opzioni.auto || {})};
  let canali = [], fm = 0, fsp = 0, ph = 0, faseM = 0, faseS = 0;
  let campioniDaUltimaScelta = 0, campioniDaUltimaRicerca = 0;
  let guida = null, snrDb = -99, agganciato = false, sfidante = null, conferme = 0, proposta = null;
  const baudot = nuovoBaudot({ritornoSuSpazio: imp.ritornoSuSpazio});

  function costruisci() {
    const bauds = imp.auto.baud ? VELOCITA : [imp.baud];
    const prima = guida ? {baud: guida.c.baud, inverso: guida.u.inverso} : {baud: imp.baud, inverso: imp.inverso};
    canali = bauds.map(b => nuovoCanale(fs, b));
    fm = imp.fc + imp.shift / 2; fsp = imp.fc - imp.shift / 2;
    // Dopo una nuova sintonia si riparte dalla velocità e dal verso che si stavano usando.
    const c = canali.find(c => c.baud === prima.baud) || canali[0];
    const u = c.uart.find(u => u.inverso === prima.inverso) || c.uart[0];
    guida = {c, u};
    scegliGuida(false);
  }
  function uartAmmessi() {
    const out = [];
    for (const c of canali) for (const u of c.uart) if (imp.auto.inverso || u.inverso === imp.inverso) out.push({c, u});
    return out;
  }
  // Punteggio: cornici giuste meno errori, solo fra le velocità con transizioni coerenti.
  const valore = x => x.u.punteggio() * Math.max(0, x.c.coerenza);
  function scegliGuida(forza) {
    const cand = uartAmmessi();
    let meglio = cand[0];
    for (const x of cand) if (valore(x) > valore(meglio)) meglio = x;
    // Si cambia ricevitore solo se lo sfidante resta nettamente migliore per tre controlli di fila
    // (un secondo e mezzo): così un buon aggancio non si perde per un colpo di rumore.
    const migliore = valore(meglio) > valore(guida) * (guida && agganciato ? 1.6 : 1.2) + 0.5;
    if (forza || !guida || !cand.some(x => x.u === guida.u)) { conferme = 0; sfidante = null; guida = meglio; }
    else if (migliore && meglio.u !== guida.u) {
      conferme = sfidante === meglio.u ? conferme + 1 : 1; sfidante = meglio.u;
      if (conferme >= (agganciato ? 3 : 1)) { guida = meglio; conferme = 0; sfidante = null; }
    } else { conferme = 0; sfidante = null; }
    agganciato = guida.u.buoni >= 3 && guida.u.punteggio() > 2 && guida.c.coerenza > 0.45;
  }

  function sintonizza() {
    const r = trovaToni(spettro.media, spettro.risoluzione, imp.auto.shift ? {} : {spostamenti: [imp.shift]});
    if (!r) return;
    snrDb = r.snrDb;
    if (r.forza < 4) return; // nessun segnale degno di nota: si resta dove si è
    const cambiaShift = imp.auto.shift && r.shift !== imp.shift;
    const scarto = Math.abs(r.fc - imp.fc);
    // Un salto (altro spostamento o più di 25 Hz) vale solo se la ricerca lo conferma due volte di fila.
    const salto = cambiaShift || scarto >= 25;
    if (salto) {
      const uguale = proposta && proposta.shift === r.shift && Math.abs(proposta.fc - r.fc) < 15;
      proposta = r;
      if (!uguale) return;
    } else proposta = null;
    if (imp.auto.centro && (scarto > 4 || cambiaShift)) {
      if (cambiaShift) { imp.shift = r.shift; }
      // Piccoli scarti: correzione morbida senza azzerare i ricevitori.
      if (scarto < 25 && !cambiaShift) { imp.fc += 0.5 * (r.fc - imp.fc); fm = imp.fc + imp.shift / 2; fsp = imp.fc - imp.shift / 2; }
      else { imp.fc = r.fc; costruisci(); }
    }
  }

  costruisci();
  const tw = 2 * Math.PI / fs;

  return {
    get fs() { return fs; },
    stato() {
      return {fc: imp.fc, shift: imp.shift, baud: guida.c.baud, inverso: guida.u.inverso, snrDb, agganciato, coerenza: guida.c.coerenza,
        auto: {...imp.auto}, buoni: guida.u.buoni, errori: guida.u.errori};
    },
    imposta(nuove) {
      const prima = JSON.stringify([imp.fc, imp.shift, imp.baud, imp.auto.baud]);
      Object.assign(imp, nuove, {auto: {...imp.auto, ...(nuove.auto || {})}});
      if (JSON.stringify([imp.fc, imp.shift, imp.baud, imp.auto.baud]) !== prima) costruisci(); else scegliGuida(true);
    },
    azzeraSpettro() { spettro.azzera(); },
    elabora(campioni) {
      const x = dec.elabora(campioni);
      if (imp.auto.centro || imp.auto.shift) spettro.elabora(x);
      let testo = "";
      for (let k = 0; k < x.length; k++) {
        faseM += tw * fm; faseS += tw * fsp;
        if (faseM > 1e4) faseM %= 2 * Math.PI;
        if (faseS > 1e4) faseS %= 2 * Math.PI;
        const v = x[k];
        const mi = v * Math.cos(faseM), mq = -v * Math.sin(faseM), si = v * Math.cos(faseS), sq = -v * Math.sin(faseS);
        for (const c of canali) {
          const d = c.campione(mi, mq, si, sq);
          c.uart[0].campione(d); c.uart[1].campione(d);
        }
      }
      campioniDaUltimaScelta += x.length; campioniDaUltimaRicerca += x.length;
      if (campioniDaUltimaRicerca >= fs * 1.0 && spettro.blocchi >= 6) { campioniDaUltimaRicerca = 0; sintonizza(); }
      if (campioniDaUltimaScelta >= fs * 0.5) {
        campioniDaUltimaScelta = 0;
        for (const c of canali) { c.decadi(0.85); for (const u of c.uart) u.decadi(0.85); }
        scegliGuida(false);
      }
      // Solo il ricevitore guida scrive; gli altri svuotano.
      for (const c of canali) for (const u of c.uart) {
        if (u === guida.u) {
          if (agganciato || !imp.auto.baud) for (const ch of u.caratteri) if (ch.conf >= imp.soglia) testo += baudot.carattere(ch.codice) ?? "";
        }
        u.caratteri.length = 0;
      }
      return testo;
    }
  };
}

// Generatore di segnale RTTY a fase continua (per le prove e per la demo).
export function generaRtty(testo, {fs = 48000, fc = 1900, shift = 450, baud = 50, inverso = false, stop = 1.5, ampiezza = 0.5, preambolo = 1, ritardo = 0} = {}) {
  const codici = codificaBaudot(testo);
  const bit = [];
  const mark = inverso ? -1 : 1;
  const metti = (val, n) => { for (let i = 0; i < n; i++) bit.push(val); };
  const durata = fs / baud;
  let acc = 0;
  const seq = [];
  const aggiungi = (val, durataBit) => { acc += durataBit * durata; const n = Math.round(acc); seq.push([val, n]); acc -= n; };
  for (let i = 0; i < Math.round(preambolo * baud); i++) aggiungi(1, 1);
  for (const c of codici) {
    aggiungi(-1, 1);
    for (let b = 0; b < 5; b++) aggiungi(c >> b & 1 ? 1 : -1, 1);
    aggiungi(1, stop);
  }
  for (let i = 0; i < baud / 2; i++) aggiungi(1, 1);
  const tot = Math.round(ritardo * fs) + seq.reduce((a, s) => a + s[1], 0);
  const out = new Float32Array(tot);
  let fase = 0, j = Math.round(ritardo * fs);
  for (const [val, n] of seq) {
    const f = fc + (val * mark) * shift / 2;
    for (let i = 0; i < n; i++) { fase += 2 * Math.PI * f / fs; out[j++] = ampiezza * Math.sin(fase); }
  }
  void metti; void bit;
  return out;
}

// Rumore gaussiano additivo (Box-Muller), con seme per prove ripetibili.
export function aggiungiRumore(segnale, sigma, seme = 1) {
  let s = seme >>> 0 || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s + 0.5) / 4294967296; };
  const out = new Float32Array(segnale.length);
  for (let i = 0; i < out.length; i++) out[i] = segnale[i] + sigma * Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
  return out;
}
