import test from "node:test";
import assert from "node:assert/strict";
import {inMorse, normalizza, tempi, durataTotale, generaCw, nuovoDecodificatoreCw} from "../js/morse.mjs";
import {aggiungiRumore} from "../js/rtty.mjs";

test("normalizza: accenti e maiuscole", () => {
  assert.equal(normalizza("Così è più  già\nfatto"), "COSI E PIU GIA FATTO");
});
test("inMorse: lettere, cifre, prosegni, caratteri sconosciuti scartati", () => {
  const s = inMorse("cq de iu1xjq <SK> €");
  assert.deepEqual(s.map(x => x.spazio ? " " : x.testo).join(""), "CQ DE IU1XJQ <SK>");
  assert.equal(s.find(x => x.testo === "<SK>").codice, "...-.-");
});
test("tempi: PARIS dura 50 unità", () => {
  const seq = tempi(inMorse("PARIS PARIS"), 20);
  // Due PARIS = 50 + 43 unità (l'ultima pausa di parola non c'è; resta la pausa finale di 1 unità).
  assert.ok(Math.abs(durataTotale(seq) - 94 * 0.06) < 1e-9, durataTotale(seq));
});

function decodifica(segnale, fs, opz) {
  const d = nuovoDecodificatoreCw(fs, opz);
  let t = "";
  for (let i = 0; i < segnale.length; i += 1024) {
    t += d.elabora(segnale.subarray(i, i + 1024));
    for (const c of d.correzioni()) t = t.slice(0, t.length - c.togli) + c.metti;
  }
  return {testo: t.trim(), stato: d.stato()};
}
const FRASE = "CQ CQ DE IU1XJQ IU1XJQ PSE K POS 3850N 02042E ALL OK QRX 60 73 ";

for (const [ppm, f, sigma, irr] of [[12, 700, 0.2, 0.1], [20, 600, 0.3, 0.15], [30, 850, 0.2, 0.1], [8, 500, 0.15, 0.1]]) {
  test(`decodifica ${ppm} ppm, tono ${f} Hz trovato da solo, mano irregolare ${irr * 100}%`, () => {
    const fs = 48000;
    const s = aggiungiRumore(generaCw(FRASE.repeat(3), {fs, f, ppm, irregolarita: irr}), sigma, ppm);
    const {testo, stato} = decodifica(s, fs);
    assert.ok(Math.abs(stato.tono - f) < 15, "tono " + stato.tono);
    assert.ok(Math.abs(stato.ppm - ppm) <= Math.max(2, ppm * 0.15), "ppm " + stato.ppm);
    assert.ok(testo.includes("DE IU1XJQ IU1XJQ PSE K POS 3850N 02042E ALL OK QRX 60 73"), testo);
  });
}

test("solo rumore: niente E e T a caso", () => {
  const fs = 48000;
  const s = aggiungiRumore(new Float32Array(fs * 20), 0.3, 4);
  const {testo} = decodifica(s, fs);
  assert.ok(testo.replace(/\s/g, "").length < 5, "uscito: " + testo);
});

test("rumore forte e tono debole: la soglia regolabile tiene fuori il rumore", () => {
  const fs = 48000;
  for (const seme of [1, 2, 3]) {
    const s = aggiungiRumore(new Float32Array(fs * 15), 0.6, seme);
    const {testo} = decodifica(s, fs, {sogliaDb: 8});
    assert.ok(testo.replace(/\s/g, "").length < 4, "seme " + seme + ": " + testo);
  }
});

test("mano umana: irregolarità del 30% ed esitazioni fra le lettere", () => {
  const fs = 48000;
  for (const [ppm, seme] of [[12, 1], [16, 2], [20, 3]]) {
    const s = aggiungiRumore(generaCw(FRASE.repeat(4), {fs, f: 650, ppm, irregolarita: 0.3, esitazioni: 0.25, seme}), 0.25, seme);
    const {testo} = decodifica(s, fs);
    // Le esitazioni possono aggiungere uno spazio: si confrontano le lettere.
    const lettere = testo.replace(/\s/g, "");
    const atteso = "DEIU1XJQIU1XJQPSEKPOS3850N02042EALLOKQRX6073";
    const ultimo = lettere.lastIndexOf("DEIU1XJQ");
    const pezzo = lettere.slice(ultimo, ultimo + atteso.length);
    let giusti = 0; for (let i = 0; i < atteso.length; i++) if (pezzo[i] === atteso[i]) giusti++;
    assert.ok(giusti / atteso.length >= 0.9, ppm + " ppm: " + testo.slice(-120));
  }
});

test("velocità che cambia a metà: da 20 a 10 parole al minuto", () => {
  const fs = 48000;
  const a = generaCw(FRASE.repeat(2), {fs, f: 700, ppm: 20, irregolarita: 0.1, fine: 0.4});
  const b = generaCw(FRASE.repeat(3), {fs, f: 700, ppm: 10, irregolarita: 0.1, inizio: 0.4});
  const s = new Float32Array(a.length + b.length); s.set(a); s.set(b, a.length);
  const {testo, stato} = decodifica(aggiungiRumore(s, 0.2, 8), fs);
  assert.ok(Math.abs(stato.ppm - 10) <= 2, "ppm " + stato.ppm);
  assert.ok(testo.endsWith("DE IU1XJQ IU1XJQ PSE K POS 3850N 02042E ALL OK QRX 60 73"), testo.slice(-100));
});
