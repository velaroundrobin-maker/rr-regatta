import test from "node:test"; import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {leggi, esempio, MODELLI, stessaForma, LEGGIBILI} from "../js/scrittura.mjs";
let s = 99; const R = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }, N = a => (R() + R() + R() - 1.5) * a;
const mano = (tr, k) => { const r = N(.2 * k), i = N(.3 * k), w = 1 + N(.4 * k); return tr.map(t => { const dx = N(.09 * k), dy = N(.09 * k); return t.map(([x, y]) => { const X = x * w + dx + i * (.5 - y), Y = y + dy; return [(X * Math.cos(r) - Y * Math.sin(r)) * 150 + 90, (X * Math.sin(r) + Y * Math.cos(r)) * 150 + 40]; }); }); };
test("stampatello: ci sono tutte le lettere e le cifre", () => { for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789?/.,") assert.ok(LEGGIBILI.includes(c), c); });
test("stampatello: almeno 97 su 100 con una mano normale, qualunque ordine e verso dei tratti", () => {
  let ok = 0, n = 0; for (const c in MODELLI) for (const f of MODELLI[c]) for (let i = 0; i < 40; i++) { let t = mano(f, .8).map(x => R() < .5 ? x.reverse() : x); if (R() < .5) t.reverse(); n++; if (stessaForma(leggi(t, 240).car, c)) ok++; }
  assert.ok(ok / n > .97, (100 * ok / n).toFixed(1));
});
test("stampatello: punto, virgola, foglio vuoto, forme uguali", () => {
  assert.equal(leggi([[[50, 50], [52, 51]]], 240).car, "."); assert.equal(leggi([[[50, 50], [40, 80]]], 240).car, ","); assert.equal(leggi([], 240), null);
  assert.ok(stessaForma("O", "0") && stessaForma("5", "S") && !stessaForma("U", "V"));
  assert.ok("ENT".includes(leggi(MODELLI.E[0].map(t => t.map(p => [p[0] * 150, p[1] * 150])), 240, [..."ENT"]).car));
});

const vere = JSON.parse(readFileSync(new URL("./lettere-vere.json", import.meta.url))).lettere.map(([c, tr]) => [c, tr.map(t => { const r = []; for (let i = 0; i < t.length; i += 2) r.push([t[i], t[i + 1]]); return r; })]);
test("scrittura vera di quattro persone: letta giusta almeno 96 volte su 100, fra tutti i caratteri", () => {
  let ok = 0; for (const [c, t] of vere) if (stessaForma(leggi(t, 140).car, c)) ok++; assert.ok(ok / vere.length >= .96, `${ok} su ${vere.length}`);
});
test("lettera a metà: se ne accorge, e un tocco da solo non diventa una lettera", () => {
  let intere = 0, n = 0, meta = 0, m = 0; for (const [c, t] of vere) { n++; if (leggi(t, 140).sospesa > .3) intere++; if (/[AEFH]/.test(c) && t.length > 2) { m++; if (leggi(t.slice(0, 1), 140).sospesa > .3) meta++; } }
  assert.ok(intere / n < .08, `${intere} su ${n}`); assert.ok(meta / m > .7, `${meta} su ${m}`);
  assert.equal(leggi([[[50, 50], [51, 51]]], 240, [..."ABC"]), null);
});
test("la mano di chi scrive: dopo una correzione la stessa forma si legge giusta", () => {
  const strana = [[[0, 0], [20, 60], [40, 20], [60, 80], [80, 0]], [[0, 90], [80, 90]]], q = strana.map(t => t.map(([x, y]) => [x * 1.1 + 3, y * .95 + 2]));
  assert.notEqual(leggi(q, 140, [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]).car, "K");
  assert.equal(leggi(q, 140, [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], {miei: {K: [esempio(strana)]}}).car, "K");
});
