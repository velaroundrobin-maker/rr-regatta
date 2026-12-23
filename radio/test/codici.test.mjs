import test from "node:test";
import assert from "node:assert/strict";
import {VOCI, CODICE_Q, SIGLE, PROSEGNI_SPIEGATI, RST, SINPO, ALFABETO, NUMERI, cerca, tabellaCercata} from "../js/codici.mjs";
import {inMorse, nonTrasmissibili, PROSEGNI} from "../js/morse.mjs";

test("codici: ogni voce ha un significato e si può trasmettere in Morse", () => {
  for (const v of VOCI) {
    assert.ok(v.risposta || v.significato, v.sigla);
    assert.ok(v.parole, v.sigla);
    assert.deepEqual(nonTrasmissibili(v.sigla), [], v.sigla);
    assert.ok(inMorse(v.sigla).length > 0, v.sigla);
  }
  for (const q of CODICE_Q) assert.match(q.sigla, /^Q[A-Z]{2}$/);
  for (const g of [CODICE_Q, SIGLE, PROSEGNI_SPIEGATI]) assert.equal(new Set(g.map(v => v.sigla)).size, g.length);
});

test("codici: i prosegni hanno il codice giusto (una sola sequenza, senza pause)", () => {
  const atteso = {"<AR>": ".-.-.", "<KN>": "-.--.", "<SK>": "...-.-", "<BT>": "-...-", "<BK>": "-...-.-", "<AS>": ".-...", "<KA>": "-.-.-", "<SN>": "...-.", "<HH>": "........", "<SOS>": "...---..."};
  for (const p of PROSEGNI_SPIEGATI) {
    const s = inMorse(p.sigla);
    assert.equal(s.length, 1, p.sigla);
    assert.equal(s[0].codice, atteso[p.sigla], p.sigla);
    assert.equal(PROSEGNI[p.sigla], atteso[p.sigla]);
  }
});

test("codici: si trova una sigla anche dal significato in italiano", () => {
  const primi = (q, n = 3) => cerca(q).slice(0, n).map(v => v.sigla);
  assert.equal(cerca("qsy")[0].sigla, "QSY");
  assert.equal(cerca("QRZ?")[0].sigla, "QRZ");
  assert.ok(primi("frequenza", 4).includes("QSY") && primi("frequenza", 4).includes("QRG"), primi("frequenza", 4).join());
  assert.ok(primi("ripeti", 5).includes("QSM") && primi("ripeti", 5).includes("AGN"), primi("ripeti", 5).join());
  assert.ok(primi("dove").includes("QTH"));
  assert.ok(primi("potenza", 4).includes("QRO") && primi("potenza", 4).includes("QRP"));
  assert.ok(primi("chi mi chiama").includes("QRZ"));
  assert.ok(primi("saluti").includes("73"));
  assert.ok(primi("lentamente").includes("QRS"));
  assert.ok(primi("evanescenza").includes("QSB"));
  assert.equal(cerca("zzzz").length, 0);
  assert.equal(cerca("").length, VOCI.length);
});

test("codici: tabelle RST, SINPO e alfabeto", () => {
  assert.deepEqual(RST.colonne.map(c => c.valori.length), [5, 9, 9]);
  assert.deepEqual(SINPO.colonne.map(c => c.lettera).join(""), "SINPO");
  for (const c of SINPO.colonne) assert.equal(c.valori.length, 5);
  assert.equal(tabellaCercata("simpo"), "sinpo");
  assert.equal(tabellaCercata("SINPO"), "sinpo");
  assert.equal(tabellaCercata("rst"), "rst");
  assert.equal(tabellaCercata("alfabeto"), "alfabeto");
  assert.equal(ALFABETO.map(a => a[0]).join(""), "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  assert.equal(NUMERI.length, 10);
});
