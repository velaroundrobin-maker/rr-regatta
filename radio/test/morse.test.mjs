import test from "node:test";
import assert from "node:assert/strict";
import {inMorse, normalizza, tempi, durataTotale, nuovoDecodificatoreCw, nuovoInterprete, applica, nonTrasmissibili, MORSE, PROSEGNI} from "../js/morse.mjs";
import {eventiCw, audioCw} from "../js/simula.mjs";
import {SCENARI, prova} from "./scenari-cw.mjs";

test("normalizza: accenti e maiuscole", () => {
  assert.equal(normalizza("Così è più  già\nfatto"), "COSI E PIU GIA FATTO");
});
test("inMorse: lettere, cifre, prosegni, caratteri sconosciuti scartati e segnalati", () => {
  const s = inMorse("cq de iu1xjq <SK> €");
  assert.deepEqual(s.map(x => x.spazio ? " " : x.testo).join(""), "CQ DE IU1XJQ <SK>");
  assert.equal(s.find(x => x.testo === "<SK>").codice, "...-.-");
  assert.deepEqual(nonTrasmissibili("Perché 50 € & #"), ["€", "#"]);
});
test("tempi: PARIS dura 50 unità", () => {
  const seq = tempi(inMorse("PARIS PARIS"), 20);
  assert.ok(Math.abs(durataTotale(seq) - 94 * 0.06) < 1e-9, durataTotale(seq));
});

function decodifica(audio, fs, opz, blocco = 2048) {
  const d = nuovoDecodificatoreCw(fs, opz);
  let t = "";
  for (let i = 0; i < audio.length; i += blocco) t = applica(t, d.elabora(audio.subarray(i, i + blocco)));
  return {testo: t, stato: d.stato(), d};
}
const dec = (audio, fs) => decodifica(audio, fs).testo;

// Banco di prova: macchina e mano umana, con il canale radio. Soglie minime di lettere e parole giuste.
const MINIMI = {
  "principiante 6 ppm": [99, 0],            // pause fra lettere e fra parole che si confondono: lettere giuste, spazi no
  "principiante lettera per lettera": [99, 80], // esitazioni lunghe quanto una pausa fra parole
  "esitazioni dentro la lettera": [95, 80], // un'esitazione dentro il «1» lo spezza in «A» e «O»
  "evanescenza 15 dB": [98, 95],
  "altra stazione a 150 Hz, -6 dB": [98, 95],
  // tono pulito della propria stazione con colpi di rumore della banda nelle pause (prova presa da una
  // registrazione vera di un QSO col tasto verticale): la versione 0.2.3 faceva 86-92% di lettere
  "registrata in stazione: rumore della banda fra i segni, mano 13 ppm": [95, 75],
  "dall'altoparlante: eco corta, mano 18 ppm": [97, 90],
  "dall'altoparlante: eco lunga e volume automatico, mano 13 ppm": [97, 90]
};
for (const sc of SCENARI) {
  test("banco CW: " + sc.nome, () => {
    const r = prova(sc, dec);
    const [l, p] = MINIMI[sc.nome] || [100, 98];
    assert.ok(r.lettere >= l && r.parole >= p, `${r.lettere}% lettere, ${r.parole}% parole: ${r.letto}`);
  });
}

test("tutti i caratteri e i segni di procedura, a 18 ppm", () => {
  // Prima una frase normale (così si conoscono le pause fra parole), poi un carattere per parola.
  const txt = "CQ CQ DE IU1XJQ IU1XJQ PSE K " + Object.keys(MORSE).join(" ") + " " + Object.keys(PROSEGNI).join(" ");
  const {testo} = decodifica(audioCw(eventiCw(txt, {ppm: 18}), {rumore: 0.2}), 48000);
  // & e <AS> hanno lo stesso segno; <AR> = «+», <BT> = «=», <KN> = «(».
  const atteso = txt.replace("&", "<AS>").replace("<AR>", "+").replace("<BT>", "=").replace("<KN>", "(");
  assert.equal(testo.trim(), atteso);
});
test("solo rumore, anche forte: nessuna lettera inventata", () => {
  for (const [rumore, seme] of [[0.3, 1], [0.3, 2], [1, 3]]) {
    const {testo} = decodifica(audioCw([{acceso: false, sec: 30}], {rumore, seme}), 48000);
    assert.equal(testo.trim(), "", testo);
  }
});
test("una portante di 5 secondi (sintonia) non rovina quello che viene dopo", () => {
  const ev = [{acceso: true, sec: 5}, {acceso: false, sec: 2}, ...eventiCw("CQ CQ DE IU1XJQ K", {ppm: 15})];
  const {testo} = decodifica(audioCw(ev, {rumore: 0.3}), 48000);
  assert.ok(testo.endsWith("CQ CQ DE IU1XJQ K "), testo);
});
test("44,1 kHz a blocchi di 128 campioni, come nel telefono", () => {
  const a = audioCw(eventiCw("TUTTO BENE A BORDO QRX 60 MIN", {ppm: 16, irregolarita: 0.2}), {fs: 44100, rumore: 0.3, f: 620});
  assert.equal(decodifica(a, 44100, {}, 128).testo.trim(), "TUTTO BENE A BORDO QRX 60 MIN");
});
test("tono scelto toccando la cascata 25 Hz più in là: si aggancia la stazione", () => {
  const a = audioCw(eventiCw("CQ CQ DE IU1XJQ IU1XJQ K", {ppm: 15}), {rumore: 0.3, f: 640, inizio: 2});
  const d = nuovoDecodificatoreCw(48000);
  let t = "";
  for (let i = 0; i < a.length; i += 2048) { if (i === 96000) d.aggancia(665); t = applica(t, d.elabora(a.subarray(i, i + 2048))); }
  assert.ok(Math.abs(d.stato().tono - 640) < 5, d.stato().tono);
  assert.equal(t.trim(), "CQ CQ DE IU1XJQ IU1XJQ K");
});
test("interprete: l'inizio si rilegge quando la mano è conosciuta (principiante lento)", () => {
  // Il primo segno di un principiante a 5 ppm sembra una linea a chi si aspetta 20 ppm: poi si corregge.
  const it = nuovoInterprete();
  let t = "";
  for (const e of [{acceso: false, sec: 0.5}, ...eventiCw("ECCO TUTTO", {ppm: 5}), {acceso: false, sec: 5}]) {
    for (let i = 0; i < Math.round(e.sec * 1000); i++) it.avanza(e.acceso, 1);
    t = applica(t, it.prendi());
  }
  assert.equal(t.trim(), "ECCO TUTTO");
});
test("interprete: colpi di rumore nelle pause e buchi nei segni non cambiano le lettere", () => {
  // 15 ppm (punto 80 ms): un colpo di 25 ms in ogni pausa fra lettere e un buco di 15 ms in ogni linea.
  const ev = [];
  for (const e of eventiCw("PARIS PARIS PARIS PARIS SOS TEST", {ppm: 15})) {
    if (!e.acceso && e.sec > 0.2) ev.push({acceso: false, sec: e.sec / 2 - 0.0125}, {acceso: true, sec: 0.025}, {acceso: false, sec: e.sec / 2 - 0.0125});
    else if (e.acceso && e.sec > 0.2) ev.push({acceso: true, sec: e.sec / 2 - 0.0075}, {acceso: false, sec: 0.015}, {acceso: true, sec: e.sec / 2 - 0.0075});
    else ev.push(e);
  }
  const it = nuovoInterprete();
  let t = "";
  for (const e of [{acceso: false, sec: 0.5}, ...ev, {acceso: false, sec: 3}]) {
    for (let i = 0; i < Math.round(e.sec * 1000); i++) it.avanza(e.acceso, 1);
    t = applica(t, it.prendi());
  }
  assert.equal(t.trim().split(" ").slice(-3).join(" "), "PARIS SOS TEST", t);
});
