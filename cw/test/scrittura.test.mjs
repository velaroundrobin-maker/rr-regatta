import test from "node:test"; import assert from "node:assert/strict";
import {leggi, MODELLI, stessaForma, LEGGIBILI} from "../js/scrittura.mjs";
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
