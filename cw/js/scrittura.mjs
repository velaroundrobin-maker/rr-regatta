// Corso CW · legge lo stampatello scritto col dito, senza internet. Non conta l'ordine né il verso dei tratti:
// si guarda dove passano le linee e con quale inclinazione (quattro direzioni su una griglia 8 × 8),
// e una piccola rete, allenata su lettere scritte da 60 persone vere, dice quale carattere è (scrittura-pesi.mjs).
import {CARATTERI, PESI} from "./scrittura-pesi.mjs";
const arco = (cx, cy, rx, ry, a, b, n = 14) => Array.from({length: n + 1}, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
const V = x => [[x, 0], [x, 1]], sx = V(0);
// Forme disegnate a mano: servono alle prove e a completare l'allenamento.
export const MODELLI = {
  A: [[[[0, 1], [.5, 0], [1, 1]], [[.2, .62], [.8, .62]]], [[[0, 1], [0, .4], ...arco(.4, .4, .4, .4, 180, 360), [.8, 1]], [[0, .6], [.8, .6]]]],
  B: [[sx, [[0, 0], [.3, 0], ...arco(.35, .24, .3, .24, -90, 90), [0, .48]], [[0, .48], [.35, .48], ...arco(.38, .74, .36, .26, -90, 90), [0, 1]]]],
  C: [[arco(.5, .5, .5, .5, -50, -310)], [arco(.6, .5, .6, .5, -75, -285)]],
  D: [[sx, [[0, 0], [.2, 0], ...arco(.2, .5, .6, .5, -90, 90), [0, 1]]]],
  E: [[sx, [[0, 0], [.65, 0]], [[0, .5], [.55, .5]], [[0, 1], [.65, 1]]], [[...arco(.5, .25, .4, .25, -40, -270), ...arco(.5, .75, .5, .25, -90, -320)]]],
  F: [[sx, [[0, 0], [.65, 0]], [[0, .48], [.55, .48]]]],
  G: [[[...arco(.5, .5, .5, .5, -50, -350), [1, .55], [.55, .55]]], [[...arco(.5, .5, .5, .5, -50, -330)], [[.55, .55], [1, .55], [1, 1]]]],
  H: [[sx, V(.75), [[0, .5], [.75, .5]]]],
  I: [[V(.5)], [V(.5), [[.2, 0], [.8, 0]], [[.2, 1], [.8, 1]]]],
  J: [[[[.7, 0], [.7, .7], ...arco(.4, .7, .3, .3, 0, 160)]], [[[.3, 0], [1, 0]], [[.7, 0], [.7, .7], ...arco(.4, .7, .3, .3, 0, 160)]]],
  K: [[sx, [[.7, 0], [0, .55]], [[.2, .42], [.75, 1]]], [sx, [[.7, 0], [.05, .5], [.75, 1]]]],
  L: [[[[0, 0], [0, 1], [.65, 1]]]],
  M: [[[[0, 1], [0, 0], [.5, .6], [1, 0], [1, 1]]], [[[0, 1], [.2, 0], [.5, .8], [.8, 0], [1, 1]]], [[[0, 1], [0, 0], [.5, 1], [1, 0], [1, 1]]]],
  N: [[[[0, 1], [0, 0], [.75, 1], [.75, 0]]]],
  O: [[arco(.5, .5, .5, .5, -90, 270, 24)], [arco(.4, .5, .4, .5, -90, 270, 24)]],
  P: [[sx, [[0, 0], [.3, 0], ...arco(.35, .27, .33, .27, -90, 90), [0, .54]]]],
  Q: [[arco(.5, .5, .5, .5, -90, 270, 24), [[.6, .65], [1, 1.05]]]],
  R: [[sx, [[0, 0], [.3, 0], ...arco(.35, .26, .33, .26, -90, 90), [0, .52]], [[.25, .52], [.7, 1]]]],
  S: [[[...arco(.4, .25, .38, .25, -30, -250), ...arco(.4, .75, .4, .25, -70, 150)]]],
  T: [[[[0, 0], [.8, 0]], V(.4)]],
  U: [[[[0, 0], [0, .65], ...arco(.38, .65, .38, .35, 180, 0), [.76, 0]]]],
  V: [[[[0, 0], [.4, 1], [.8, 0]]]],
  W: [[[[0, 0], [.25, 1], [.5, .3], [.75, 1], [1, 0]]], [[[0, 0], [.25, 1], [.5, 0], [.75, 1], [1, 0]]], [[[0, 0], [0, .7], ...arco(.25, .7, .25, .3, 180, 0), [.5, .2], [.5, .7], ...arco(.75, .7, .25, .3, 180, 0), [1, 0]]]],
  X: [[[[0, 0], [.8, 1]], [[.8, 0], [0, 1]]]],
  Y: [[[[0, 0], [.4, .5], [.8, 0]], [[.4, .5], [.4, 1]]], [[[0, 0], [.4, .5]], [[.8, 0], [.15, 1]]]],
  Z: [[[[0, 0], [.75, 0], [0, 1], [.75, 1]]], [[[0, 0], [.75, 0], [0, 1], [.75, 1]], [[.15, .5], [.6, .5]]]],
  0: [[arco(.3, .5, .3, .5, -90, 270, 24)], [arco(.35, .5, .35, .5, -90, 270, 24), [[.65, .1], [.05, .9]]]],
  1: [[[[0, .3], [.35, 0], [.35, 1]]], [[[0, .3], [.35, 0], [.35, 1]], [[0, 1], [.7, 1]]]],
  2: [[[...arco(.35, .3, .35, .3, 190, 385), [0, 1], [.72, 1]]]],
  3: [[[...arco(.3, .25, .33, .25, -150, 90), ...arco(.3, .75, .38, .25, -90, 150)]], [[[0, 0], [.65, 0], [.3, .4], ...arco(.3, .7, .38, .3, -80, 150)]]],
  4: [[[[.5, 0], [0, .65], [.8, .65]], [[.55, .35], [.55, 1]]], [[[.55, 1], [.55, 0], [0, .68], [.8, .68]]], [[[0, 0], [0, .5], [.65, .5]], V(.65)]],
  5: [[[[.65, 0], [.08, 0], [.05, .42], ...arco(.3, .68, .37, .32, -110, 145)]]],
  6: [[[[.55, 0], [.15, .4], ...arco(.35, .72, .33, .28, 200, -160)]], [[...arco(.6, .6, .58, .6, -100, -180), ...arco(.35, .7, .33, .3, 180, -180)]]],
  7: [[[[0, 0], [.7, 0], [.25, 1]]], [[[0, 0], [.7, 0], [.25, 1]], [[.2, .5], [.65, .5]]]],
  8: [[[...arco(.35, .24, .28, .24, 90, 450, 20), ...arco(.35, .74, .35, .26, -90, 270, 20)]]],
  9: [[[...arco(.33, .28, .32, .28, 0, 360, 20), [.62, 1]]], [[...arco(.33, .28, .32, .28, 0, 360, 20), [.65, .7], ...arco(.35, .75, .3, .25, 0, 140)]]],
  "?": [[[...arco(.33, .28, .33, .28, 190, 420), [.35, .65], [.35, .72]], [[.35, .95], [.35, 1]]]],
  "/": [[[[.6, 0], [0, 1]]]]
};
const LATO = 8, CANALI = 4;
// Tratti → vettore. Le proporzioni si conservano in parte, così I resta stretta e O larga.
export function vettore(tratti) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const t of tratti) for (const [x, y] of t) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = Math.max(1e-6, x1 - x0), h = Math.max(1e-6, y1 - y0), m = Math.max(w, h);
  const lx = Math.sqrt(w / m), ly = Math.sqrt(h / m), v = new Float32Array(LATO * LATO * CANALI);
  const nx = x => ((x - (x0 + x1) / 2) / w * (w / m < 0.12 ? w / m : lx) + 0.5) * (LATO - 1.6) + 0.3, ny = y => ((y - (y0 + y1) / 2) / h * (h / m < 0.12 ? h / m : ly) + 0.5) * (LATO - 1.6) + 0.3;
  for (const t of tratti) for (let i = 1; i < t.length; i++) {
    const ax = nx(t[i - 1][0]), ay = ny(t[i - 1][1]), bx = nx(t[i][0]), by = ny(t[i][1]), l = Math.hypot(bx - ax, by - ay); if (l < 1e-6) continue;
    const ang = ((Math.atan2(by - ay, bx - ax) / Math.PI * CANALI) % CANALI + CANALI) % CANALI, c0 = Math.floor(ang) % CANALI, f = ang - Math.floor(ang), n = Math.max(1, Math.ceil(l / 0.2));
    for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * (k + .5) / n, y = ay + (by - ay) * (k + .5) / n;
      for (let gy = Math.max(0, Math.floor(y - 1.5)); gy <= Math.min(LATO - 1, y + 1.5); gy++) for (let gx = Math.max(0, Math.floor(x - 1.5)); gx <= Math.min(LATO - 1, x + 1.5); gx++) {
        const p = l / n * Math.exp(-((gx + .5 - x) ** 2 + (gy + .5 - y) ** 2) / 0.9), q = (gy * LATO + gx) * CANALI; v[q + c0] += p * (1 - f); v[q + (c0 + 1) % CANALI] += p * f; } }
  }
  let s = 0; for (let i = 0; i < v.length; i++) { v[i] = Math.sqrt(v[i]); s += v[i] * v[i]; } s = Math.sqrt(s) || 1; for (let i = 0; i < v.length; i++) v[i] /= s;
  return v;
}
export const LEGGIBILI = [...Object.keys(MODELLI), ".", ","];
// Coppie che in stampatello si scrivono uguali: a deciderle non può essere la forma.
const UGUALI = ["O0", "I1", "S5", "Z2"];
const gemella = c => { const u = UGUALI.find(u => u.includes(c)); return u ? u.replace(c, "") : null; };
export const stessaForma = (a, b) => a === b || gemella(a) === b;
// La rete: pesi interi a 8 bit, rimessi in scala alla prima lettura.
let rete = null;
const prepara = () => rete ??= PESI.map(([scala, b64]) => { const s = atob(b64), v = new Float32Array(s.length); for (let i = 0; i < v.length; i++) v[i] = ((s.charCodeAt(i) << 24) >> 24) * scala; return v; });
function probabilita(v) {
  const [a, ba, b, bb] = prepara(), H = ba.length, C = bb.length, h = new Float32Array(H), o = new Float32Array(C); let max = -1e9, tot = 0;
  for (let i = 0; i < v.length; i++) if (v[i]) for (let j = 0; j < H; j++) h[j] += v[i] * a[i * H + j];
  for (let j = 0; j < H; j++) { const x = h[j] + ba[j]; if (x > 0) for (let k = 0; k < C; k++) o[k] += x * b[j * C + k]; }
  for (let k = 0; k < C; k++) { o[k] += bb[k]; max = Math.max(max, o[k]); }
  for (let k = 0; k < C; k++) { o[k] = Math.exp(o[k] - max); tot += o[k]; }
  return o.map(x => x / tot);
}
// La mano di chi scrive: quando corregge una lettera, la sua forma si tiene come esempio (testo compatto da salvare).
export const esempio = tratti => btoa(String.fromCharCode(...vettore(tratti).map(x => Math.round(x * 127))));
const somiglia = (v, b64) => { const s = atob(b64); let p = 0, q = 0; for (let i = 0; i < v.length; i++) { const x = (s.charCodeAt(i) << 24) >> 24; p += x * v[i]; q += x * x; } return q ? p / Math.sqrt(q) : 0; };
// tratti: [[ [x, y], … ], …] in punti; lato: altezza del foglio. ammessi: i caratteri possibili.
// noti: quelli già studiati, un po' più probabili; miei: {carattere: [esempio, …]}.
// → {car, incerti: [car, …], sospesa: 0-1} ; incerti ha più voci quando due letture sono troppo vicine;
// sospesa è alta quando sembra una lettera a metà. Null se non c'è scritto nulla, o solo un tocco.
export function leggi(tratti, lato, ammessi = LEGGIBILI, {noti, miei} = {}) {
  const pieni = tratti.filter(t => t.length); if (!pieni.length) return null;
  const pt = pieni.flat(), xs = pt.map(p => p[0]), ys = pt.map(p => p[1]), g = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / lato;
  if (pieni.length === 1 && g < 0.2 && (ammessi.includes(".") || ammessi.includes(","))) { const c = g < 0.07 ? "." : ","; return {car: ammessi.includes(c) ? c : c === "." ? "," : ".", incerti: [c], sospesa: 0}; }
  if (g < 0.08) return null;
  const v = vettore(pieni), p = probabilita(v), pp = c => { const k = CARATTERI.indexOf(c); return k < 0 ? 0 : p[k]; }, voti = [];
  for (const car of ammessi) {
    const k = gemella(car); let x = 1.02 * pp(car) + (k ? pp(k) : 0); // fra due gemelle vince quella disegnata meglio
    if (noti && !noti.includes(car)) x *= 0.4;
    for (const e of miei?.[car] ?? []) x = Math.max(x, 1.5 * Math.min(1, Math.max(0, (somiglia(v, e) - 0.88) / 0.08)));
    if (CARATTERI.includes(car)) voti.push([car, x]);
  }
  voti.sort((a, b) => b[1] - a[1]); if (!voti.length) return null;
  return {car: voti[0][0], incerti: voti.filter(o => o[1] >= voti[0][1] * 0.35 && gemella(o[0]) !== voti[0][0]).slice(0, 3).map(o => o[0]), sospesa: p[CARATTERI.length]};
}
