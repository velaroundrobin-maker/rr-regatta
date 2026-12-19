import test from "node:test";
import assert from "node:assert/strict";
import {gruppo, confronta, casuale, KOCH} from "../js/esercizio.mjs";
import {nuovoInterprete, inMorse, tempi, applica} from "../js/morse.mjs";

test("gruppo: solo lettere del livello", () => {
  const g = gruppo(4, 50, casuale(3));
  assert.equal(g.length, 50);
  for (const c of g) assert.ok(KOCH.slice(0, 4).includes(c), c);
});
test("confronta: giusto, sbagliato, mancante, in più", () => {
  const r = confronta("CQ DE IU1XJQ", "cq de iu1xq");
  assert.equal(r.lettere, 10);
  assert.equal(r.giuste, 9);
  assert.ok(r.passi.some(p => p.tipo === "mancante" && p.atteso === "J"));
  assert.equal(confronta("ABC", "ABXC").passi.filter(p => p.tipo === "in più").length, 1);
});

// Tasto sullo schermo: un principiante che batte piano e in modo irregolare, eventi ogni 10-20 ms.
test("tasto sullo schermo: mano lenta e irregolare", () => {
  const rnd = casuale(5);
  const seq = tempi(inMorse("TUTTO BENE A BORDO QRX 60 MIN"), 8);
  const int = nuovoInterprete();
  let testo = "";
  for (const x of seq) {
    let resto = Math.round(x.durata * 1000 * (1 + 0.35 * (2 * rnd() - 1)));
    while (resto > 0) { const dt = Math.min(resto, 10 + Math.floor(rnd() * 10)); int.avanza(x.acceso, dt); resto -= dt; }
    testo = applica(testo, int.prendi());
  }
  for (let i = 0; i < 300; i++) int.avanza(false, 20);
  testo = applica(testo, int.prendi());
  const r = confronta("TUTTO BENE A BORDO QRX 60 MIN", testo);
  assert.ok(r.percento >= 85, testo + " → " + r.percento + "%");
});
