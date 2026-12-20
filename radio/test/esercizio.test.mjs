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

// Tasto sullo schermo: segni a passi di 20 ms come il telefono.
function batti(it, eventi, t = "") {
  for (const [a, ms] of eventi) { for (let r = ms; r > 0; r -= 20) it.avanza(a, Math.min(20, r)); t = applica(t, it.prendi()); }
  return t;
}
const nuovo = () => nuovoInterprete({punto: 1.2 / 8, minimo: 8, lettera0: 3, scartaBrevi: 0});
test("tasto: O, M, N, P, Q, K battute da un principiante (linee lunghe, pause fra i segni lunghe)", () => {
  const segni = {O: "---", M: "--", N: "-.", P: ".--.", Q: "--.-", K: "-.-", T: "-", R: ".-."};
  for (const [linea, punto, pausa] of [[300, 100, 150], [500, 150, 300], [700, 200, 450]]) {
    const it = nuovo();
    const ev = [[false, 600]];
    for (const ch of "OMNPQKTR") {
      [...segni[ch]].forEach((s, k) => { if (k) ev.push([false, pausa]); ev.push([true, s === "." ? punto : linea]); });
      ev.push([false, 1800]);
    }
    ev.push([false, 4000]);
    assert.equal(batti(it, ev).replace(/\s/g, ""), "OMNPQKTR", `linea ${linea} punto ${punto} pausa ${pausa}`);
  }
});
test("tasto: CANCELLA toglie la lettera in corso o l'ultima scritta, anche fino in fondo", () => {
  const it = nuovo();
  const lettere = txt => { const ev = []; for (const x of tempi(inMorse(txt), 10)) ev.push([x.acceso, Math.round(x.durata * 1000)]); ev.push([false, 1200]); return ev; };
  let t = batti(it, lettere("TUTTP"));
  it.cancella(); t = applica(t, it.prendi());
  assert.equal(t.trim(), "TUTT");
  t = batti(it, lettere("O"), t);
  assert.equal(t.trim(), "TUTTO");
  t = batti(it, [[true, 360], [false, 100]], t); it.cancella(); t = batti(it, [[false, 2000]], t); // a metà lettera
  assert.equal(t.trim(), "TUTTO");
  for (let i = 0; i < 10; i++) { it.cancella(); t = applica(t, it.prendi()); }
  assert.equal(t, "");
  t = batti(it, lettere("OK"), t);
  assert.equal(t.trim(), "OK");
});
