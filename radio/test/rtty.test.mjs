import test from "node:test";
import assert from "node:assert/strict";
import {nuovoRtty, generaRtty, aggiungiRumore, codificaBaudot, nuovoBaudot} from "../js/rtty.mjs";

const TESTO = "RYRYRYRY CQ CQ DE DDK9 DWD WETTERDIENST 1234567890 GALE WARNING NR 42 THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG ";

function decodifica(segnale, fs, opz = {}, blocco = 2048) {
  const r = nuovoRtty(fs, opz);
  let testo = "";
  for (let i = 0; i < segnale.length; i += blocco) testo += r.elabora(segnale.subarray(i, i + blocco));
  return {testo, stato: r.stato()};
}
const ripeti = (t, n) => Array(n).fill(t).join("");

test("Baudot: andata e ritorno con lettere e cifre", () => {
  const b = nuovoBaudot();
  const t = codificaBaudot("CQ DE DDK9 1234 OK").map(c => b.carattere(c)).join("");
  assert.equal(t, "CQ DE DDK9 1234 OK");
});

for (const [baud, shift, inverso, fc] of [[50, 450, false, 1900], [50, 450, true, 1830], [45.45, 170, false, 1500], [75, 850, true, 2000], [100, 170, false, 1200]]) {
  test(`automatico: ${baud} baud, ${shift} Hz, ${inverso ? "inverso" : "normale"}, centro ${fc} Hz, con rumore`, () => {
    const fs = 48000;
    const s = aggiungiRumore(generaRtty(ripeti(TESTO, 3), {fs, fc, shift, baud, inverso}), 0.35, baud * 7);
    const {testo, stato} = decodifica(s, fs);
    assert.equal(stato.shift, shift);
    assert.equal(stato.baud, baud);
    assert.ok(Math.abs(stato.fc - fc) < 12, "centro " + stato.fc);
    // Dopo l'aggancio l'ultimo giro del testo deve uscire quasi intero.
    assert.ok(testo.includes("THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG"), testo.slice(-300));
  });
}

test("44,1 kHz e blocchi piccoli come nel browser", () => {
  const fs = 44100;
  const s = aggiungiRumore(generaRtty(ripeti(TESTO, 3), {fs, fc: 2100, shift: 450, baud: 50, inverso: true}), 0.3, 9);
  const {testo} = decodifica(s, fs, {}, 128);
  assert.ok(testo.includes("GALE WARNING NR 42"), testo.slice(-300));
});

test("solo rumore: niente valanga di caratteri a caso", () => {
  const fs = 48000;
  const s = aggiungiRumore(new Float32Array(fs * 20), 0.3, 3);
  const {testo} = decodifica(s, fs);
  assert.ok(testo.replace(/\s/g, "").length < 40, "uscito: " + testo.length);
});

test("impostazioni manuali: centro e velocità fissi", () => {
  const fs = 48000;
  const s = aggiungiRumore(generaRtty(ripeti(TESTO, 2), {fs, fc: 1700, shift: 170, baud: 45.45}), 0.2, 5);
  const {testo, stato} = decodifica(s, fs, {fc: 1700, shift: 170, baud: 45.45, inverso: false, auto: {centro: false, shift: false, baud: false, inverso: false}});
  assert.equal(stato.baud, 45.45);
  assert.ok(testo.includes("THE QUICK BROWN FOX"), testo);
});
