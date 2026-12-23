// RR Radio · simulatore di CW per le prove: una macchina perfetta oppure una mano umana
// (irregolare, con linee più o meno lunghe, pause lunghe, esitazioni, velocità che cambia),
// e il canale radio (rumore, evanescenza, deriva del tono, un'altra stazione vicina).
import {inMorse, durataPunto} from "./morse.mjs?v=0.4.1";

export function casuale(seme = 1) {
  let s = (seme >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s + 0.5) / 4294967296; };
}

// Tempi di manipolazione: [{acceso, sec}]. Senza opzioni = macchina perfetta (PARIS).
export function eventiCw(testo, {
  ppm = 15, ppmEffettiva = ppm, rapportoLinea = 3, peso = 0, irregolarita = 0,
  pausaInterna = 1, pausaLettera = 1, pausaParola = 1, esitazioni = 0, esitazioniInterne = 0,
  derivaVelocita = 0, seme = 7
} = {}) {
  const rnd = casuale(seme);
  const g = () => 1 + irregolarita * (2 * rnd() - 1);
  const segni = inMorse(testo);
  const lettere = segni.filter(s => !s.spazio).length || 1;
  const ev = [];
  let n = 0;
  const pausa = sec => { if (ev.length && !ev[ev.length - 1].acceso) ev[ev.length - 1].sec += sec; else ev.push({acceso: false, sec}); };
  segni.forEach((s, i) => {
    // La velocità cambia piano piano lungo il messaggio (derivaVelocita = +0,3 → il 30% più veloce alla fine).
    const fattore = 1 / (1 + derivaVelocita * n / lettere);
    const p = durataPunto(ppm) * fattore;
    const pf = (ppmEffettiva < ppm ? (60 / ppmEffettiva - 31 * durataPunto(ppm)) / 19 : durataPunto(ppm)) * fattore;
    if (s.spazio) { pausa(7 * pf * pausaParola * g() - (ev.length ? 3 * pf * pausaLettera : 0)); return; }
    if (i > 0 && ev.length) {
      pausa(Math.max(p, 3 * pf * pausaLettera * g()));
      if (rnd() < esitazioni) pausa(p * (2 + 4 * rnd()));
    }
    [...s.codice].forEach((e, k) => {
      if (k > 0) {
        pausa(Math.max(0.3 * p, p * (1 - peso) * pausaInterna * g()));
        if (rnd() < esitazioniInterne) pausa(p * (1.5 + 2 * rnd()));
      }
      ev.push({acceso: true, sec: (e === "." ? 1 : rapportoLinea) * p * (1 + peso) * g()});
    });
    n++;
  });
  // Pausa di parola dopo uno spazio già messa: niente pause negative.
  for (const e of ev) if (!e.acceso && e.sec < 0.01) e.sec = 0.01;
  return ev;
}

// Audio dagli eventi, con il canale radio.
export function audioCw(eventi, {
  fs = 48000, f = 700, ampiezza = 0.5, inizio = 0.6, fine = 1.5, rampaMs = 5,
  derivaTono = 0, qsbDb = 0, qsbPeriodo = 5, rumore = 0, seme = 3,
  disturbo = null, // {f, ampiezza, eventi}: un'altra stazione CW
  // Registrazione fatta in stazione mentre si trasmette: il tono locale è pulito, il ricevitore resta muto
  // per «muto» secondi dopo ogni segno e poi lascia passare il rumore della banda (filtro CW stretto).
  ricevitore = null // {ampiezza, muto, banda}
} = {}) {
  const totale = inizio + eventi.reduce((a, e) => a + e.sec, 0) + fine;
  const n = Math.round(totale * fs);
  const out = new Float32Array(n);
  const rampa = Math.max(1, Math.round(rampaMs / 1000 * fs));
  const scrivi = (ev, freq, amp, t0, deriva) => {
    let t = Math.round(t0 * fs), fase = 0;
    for (const e of ev) {
      const m = Math.round(e.sec * fs);
      if (e.acceso) for (let i = 0; i < m && t + i < n; i++) {
        const k = t + i, tt = k / fs;
        const fi = freq + deriva * tt / totale;
        fase += 2 * Math.PI * fi / fs;
        const inv = Math.min(1, i / rampa, (m - i) / rampa);
        const qsb = qsbDb ? Math.pow(10, -qsbDb / 20 * (0.5 - 0.5 * Math.cos(2 * Math.PI * tt / qsbPeriodo))) : 1;
        out[k] += amp * inv * qsb * Math.sin(fase);
      }
      else fase += 2 * Math.PI * freq * m / fs;
      t += m;
    }
  };
  scrivi(eventi, f, ampiezza, inizio, derivaTono);
  if (disturbo) scrivi(disturbo.eventi, disturbo.f, disturbo.ampiezza, disturbo.inizio ?? 0.2, 0);
  if (ricevitore) {
    const {ampiezza: ar = 0.15, muto = 0.12, banda = 200} = ricevitore;
    const rnd = casuale(seme + 1), r = Math.exp(-Math.PI * banda / fs), c = 2 * r * Math.cos(2 * Math.PI * f / fs);
    let y1 = 0, y2 = 0, t = Math.round(inizio * fs), q = 0;
    const aperto = new Uint8Array(n).fill(1), y = new Float32Array(n);
    for (const e of eventi) {
      const m = Math.round(e.sec * fs);
      if (e.acceso) for (let i = Math.max(0, t); i < Math.min(n, t + m + Math.round(muto * fs)); i++) aperto[i] = 0;
      t += m;
    }
    for (let i = 0; i < n; i++) {
      const x = Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
      y[i] = x + c * y1 - r * r * y2; y2 = y1; y1 = y[i]; q += y[i] * y[i];
    }
    const g = ar / Math.sqrt(q / n); // «ampiezza» = valore efficace del rumore
    for (let i = 0; i < n; i++) if (aperto[i]) out[i] += g * y[i];
  }
  if (rumore) {
    const rnd = casuale(seme);
    for (let i = 0; i < n; i++) out[i] += rumore * Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
  }
  return out;
}

// Rapporto segnale/rumore in 2,5 kHz (come lo sentirebbe l'orecchio in SSB), per i resoconti.
export const snr2500 = (ampiezza, rumore, fs = 48000) => 10 * Math.log10((ampiezza * ampiezza / 2) / (rumore * rumore * 2500 / (fs / 2)));

// Telefono davanti a un altoparlante: eco della stanza (riflessioni che si spengono in «coda» secondi),
// rumore e volume che il telefono ritocca da solo.
export function stanza(x, {fs = 48000, eco = 0.5, coda = 0.12, rumore = 0.02, agc = false, seme = 4} = {}) {
  const y = Float32Array.from(x), rnd = casuale(seme);
  for (let k = 0; k < 12; k++) {
    const rit = Math.round((0.005 + rnd() * coda) * fs), g = eco * Math.exp(-3 * rit / fs / coda) * (rnd() < 0.5 ? -1 : 1);
    for (let i = y.length - 1; i >= rit; i--) y[i] += g * x[i - rit];
  }
  if (agc) { let liv = 0.1; for (let i = 0; i < y.length; i++) { liv = 0.99998 * liv + 0.00002 * Math.abs(y[i]); y[i] = y[i] * 0.2 / (liv + 0.02); } }
  for (let i = 0; i < y.length; i++) y[i] += rumore * (rnd() * 2 - 1);
  return y;
}
