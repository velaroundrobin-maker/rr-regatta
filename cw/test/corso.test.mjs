import test from "node:test";
import assert from "node:assert/strict";
import {LEZIONI, NOMI, FONTI, caratteri, terminiFino, lezioneDi} from "../js/lezioni.mjs";
import {TERMINI, termine, inOnda} from "../js/termini.mjs";
import {inMorse, nonTrasmissibili, tempi, generaCw, applica, nuovoInterprete} from "../../radio/js/morse.mjs";
import {CODICE_Q} from "../../radio/js/codici.mjs";
import {valuta, canone, attaccato, trova} from "../js/testo.mjs";
import {nuovoQso, corrispondente, leggiRst, PAESI} from "../js/qso.mjs";
import {segna, daRipassare, scelte} from "../js/ripasso.mjs";
import {giudica, leggiBattuto} from "../js/mano.mjs";

const usati = t => inMorse(t).filter(x => !x.spazio).map(x => x.testo);
test("sedici lezioni: 44 caratteri come la CW Academy, nessuno ripetuto", () => {
  assert.equal(LEZIONI.length, 16);
  const c = caratteri(16); assert.equal(new Set(c).size, c.length); 
  for (const x of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") assert.ok(c.includes(x), x);
  for (const l of LEZIONI) { assert.equal(l.storia.length, 3); assert.ok(l.storia[2].length >= 3); assert.equal(l.chicca.length, 2); assert.ok(l.termini.length >= 1 && l.parole.length >= 3 && l.frasi.length >= 2, l.titolo); }
  assert.ok(FONTI.every(f => f.length === 3 && f[2].startsWith("https://")));
});
test("nessuna lezione usa caratteri non ancora insegnati", () => {
  for (const l of LEZIONI) {
    const noti = new Set(caratteri(l.n));
    for (const t of [...l.parole, ...l.frasi.map(f => f[0]), ...l.termini.filter(x => x !== "SOS").map(x => termine(x).es), ...l.termini.filter(x => x !== "SOS").map(inOnda)]) {
      assert.deepEqual(nonTrasmissibili(t), [], t);
      for (const c of usati(t)) assert.ok(noti.has(c) || ["<AS>", "<HH>"].includes(c), `lezione ${l.n}: «${t}» usa ${c}`);
    }
  }
});
test("REGOLA DEL PRESIDENTE: ogni sigla è spiegata quando compare o prima; niente sigle senza spiegazione", () => {
  const italiane = new Set([...LEZIONI.flatMap(l => l.parole), ...NOMI, "A", "IN", "TANTE", "ANTENNE", "SONO", "SITO", "MARIO"]);
  for (const l of LEZIONI) {
    const spiegate = new Set(terminiFino(l.n));
    for (const f of [...l.frasi.map(f => f[0]), ...l.termini.map(x => termine(x).es)]) for (const p of f.split(" ").filter(Boolean)) {
      const pulita = p.replace(/[?,.]+$/, "");
      const t = termine(p);
      if (t) assert.ok(spiegate.has(t.sigla), `lezione ${l.n}: ${t.sigla} in «${f}» non è ancora spiegata`);
      else assert.ok(/^\d+W?$/.test(pulita) || /^I[KU]1[A-Z]{3}$/.test(pulita) || italiane.has(pulita), `lezione ${l.n}: «${p}» in «${f}» non è spiegata`);
    }
  }
});
test("dizionario: voci complete, ognuna insegnata in una lezione, codice Q coerente con la Stazione", () => {
  assert.equal(new Set(TERMINI.map(t => t.sigla)).size, TERMINI.length);
  for (const t of TERMINI) { assert.ok(t.origine && t.vuol && t.uso, t.sigla); assert.ok(lezioneDi(t.sigla), t.sigla + " in nessuna lezione"); if (t.gruppo === "q") assert.ok(CODICE_Q.some(q => q.sigla === t.sigla), t.sigla); }
  for (const l of LEZIONI) for (const s of l.termini) assert.ok(termine(s), s);
});
test("SOS si spiega ma non entra mai in un esercizio", () => { assert.equal(termine("SOS").es, ""); for (const l of LEZIONI) for (const t of [...l.parole, ...l.frasi.map(f => f[0])]) assert.ok(!/SOS\b/.test(t)); });
test("simulatore: ogni sigla che il corrispondente trasmette è nel corso", () => {
  const ok = new Set(terminiFino(16));
  for (const ruolo of ["chiamo", "rispondo"]) {
    const lui = {call: "IK2ABC", nome: "ANNA", qth: "MILANO", qthIt: "Milano", rst: "579"}, io = {call: "IU1XJQ", nome: "MARIO", qth: "ALBA"};
    const q = nuovoQso({ruolo, io, lui, ora: 20}); const testi = []; let r = q.inizio(); if (r.messaggio) testi.push(r.messaggio.cw);
    for (let i = 0; i < 5 && !q.finito; i++) { const s = q.suggerimento(); testi.push(s.cw); r = q.rispondi(s.cw); assert.deepEqual(r.consigli, [], ruolo + " " + s.cw + " → " + r.consigli); if (r.messaggio) testi.push(r.messaggio.cw); }
    assert.ok(q.finito, ruolo);
    for (const p of testi.join(" ").split(" ")) assert.ok(ok.has(termine(p)?.sigla) || /^\d{3}$/.test(p) || ["IK2ABC", "IU1XJQ", "ANNA", "MILANO", "MARIO", "ALBA"].includes(p), p);
  }
});
test("simulatore: funziona battendo senza spazi e con un errore; chiede quello che manca; QRS, AGN, QTH?", () => {
  const lui = {call: "IK2ABC", nome: "ANNA", qth: "MILANO", qthIt: "Milano", rst: "579"}, io = {call: "IU1XJQ", nome: "MARIO", qth: "ALBA"};
  const q = nuovoQso({ruolo: "rispondo", io, lui, ppm: 15}); q.inizio();
  let r = q.rispondi("PSE QRS"); assert.equal(r.ppm, 12); assert.match(r.messaggio.cw, /^CQ/);
  r = q.rispondi("IK2ABC K"); assert.match(r.messaggio.cw, /QRZ/); assert.equal(q.fase, "chiamata");
  r = q.rispondi("IK2ABCDEIU1XJQIU1XJQK"); assert.match(r.messaggio.cw, /579/); assert.equal(q.fase, "rapporto");
  assert.match(q.rispondi("QTH?").messaggio.cw, /MILANO/); assert.match(q.rispondi("PSE AGN").messaggio.cw, /579/);
  assert.match(q.rispondi("R TNX ANNA").messaggio.cw, /RST\?/);
  r = q.rispondi("R UR RST 5NN = NAME MARIO = QTH ALBA ("); assert.equal(r.rst, "599"); assert.equal(q.fase, "saluti");
  r = q.rispondi("73 <SK>"); assert.ok(r.fine);
  const q2 = nuovoQso({ruolo: "rispondo", io, lui}); q2.inizio(); r = q2.rispondi("IK2ABC DE IU1XJG K"); assert.ok(r.consigli.some(c => c.includes("errore")));
  assert.equal(leggiRst("UR RST 579 579 IK2ABC", ["IK2ABC"]), "579"); assert.equal(leggiRst("QTH ALBA"), null);
});
test("corrispondenti: nominativo con prefisso e località coerenti, mai un codice Q nel suffisso", () => {
  for (let i = 0; i < 500; i++) { const c = corrispondente(); assert.ok(PAESI.some(p => c.call.startsWith(p[0]) && p[2] === c.qth)); assert.ok(!/Q/.test(c.call)); assert.deepEqual(nonTrasmissibili(c.nome + c.qth), []); }
});
test("confronti: segni di procedura in ogni forma, spazi, nominativo quasi giusto", () => {
  assert.equal(valuta("73 <SK>", "73 SK").percento, 100); assert.equal(valuta("RST 589 <BT> NAME", "RST 589 = NAME").percento, 100);
  assert.equal(valuta("CQ CQ", "CQCQ", {spazi: false}).percento, 100); assert.equal(valuta("ANTE", "ANTA").percento, 75); assert.equal(valuta("ET", "ETTTT").percento, 0);
  assert.equal(trova("DEIU1XJQK", "IU1XJQ"), 2); assert.equal(trova("DEIU1XJGK", "IU1XJQ"), 1); assert.equal(trova("DEIK2ABCK", "IU1XJQ"), 0); assert.equal(canone("A + B"), "A AR B");
});
test("ripasso: lo sbagliato torna dopo un minuto, il saputo dopo giorni sempre più lunghi", () => {
  const st = {}, t0 = 1e12; segna(st, "QTH", true, t0); segna(st, "QRZ", false, t0);
  assert.deepEqual(daRipassare(st, ["QTH", "QRZ", "QSL"], t0 + 61000), ["QRZ", "QSL"]); assert.ok(daRipassare(st, ["QTH"], t0 + 86400000).includes("QTH"));
  segna(st, "QTH", true, t0); assert.equal(st.QTH.quando, t0 + 3 * 86400000);
  for (let k = 0; k < 60; k++) for (const t of TERMINI) { const s = scelte(t, TERMINI); assert.equal(s.length, 4); assert.equal(new Set(s.map(x => x.vuol)).size, 4); assert.ok(s.includes(t)); }
});
test("mano: riconosce il ritmo giusto, le linee corte e le lettere attaccate", () => {
  const seq = (t, linea = 3, fra = 3) => { const s = [], p = []; for (const l of inMorse(t).filter(x => !x.spazio)) [...l.codice].forEach((c, i, a) => { s.push(c === "." ? 100 : 100 * linea); p.push(i < a.length - 1 ? 100 : 100 * fra); }); return [t, s, p]; };
  assert.match(giudica(...seq("CQ DE")).consigli[0], /Bel ritmo/); assert.equal(giudica(...seq("CQ DE")).ppm, 12);
  assert.match(giudica(...seq("CQ DE", 1.8)).consigli[0], /corte/); assert.match(giudica(...seq("CQ DE", 3, 1.5)).consigli[0], /attaccate/); assert.equal(giudica("CQ", [1], []), null);
});

test("tasto negli esercizi: la stessa lettera ripetuta si legge a ogni velocità, uno sbaglio resta uno sbaglio", () => {
  const batti = (testo, ppm, j = .2) => { const s = [], p = [], u = 1200 / ppm, n = () => 1 + j * (2 * Math.random() - 1); for (const l of inMorse(testo)) { if (l.spazio) { p[p.length - 1] = 7 * u * n(); continue; } [...l.codice].forEach((c, i, a) => { s.push(u * (c === "." ? 1 : 3) * n()); p.push(u * (i < a.length - 1 ? 1 : 3.4) * n()); }); } p[p.length - 1] = 1e9; return [s, p]; };
  for (const t of ["EEEEE", "TTTTT", "IIIII", "SSSSS", "HHHHH", "MMMMM", "OOOOO", "00000", "55555", "TANTE", "ANT", "CQ CQ DE IU1XJQ K", "UR RST 599 = QTH ALBA <AR>"]) for (const ppm of [5, 8, 12, 16, 22]) {
    let ok = 0; for (let i = 0; i < 40; i++) if (attaccato(leggiBattuto(t, ...batti(t, ppm)).testo) === attaccato(t)) ok++; assert.ok(ok >= 38, `${t} a ${ppm}: ${ok} su 40`);
  }
  assert.equal(leggiBattuto("CQ CQ DE IU1XJQ K", ...batti("CQ CQ DE IU1XJQ K", 9, .1)).testo.trim(), "CQ CQ DE IU1XJQ K");
  for (const [voluto, battuto] of [["AAAAA", "NNNNN"], ["EEEEE", "IIIII"], ["DE", "BE"], ["K", "R"], ["SONO", "SOSO"]]) assert.ok(valuta(voluto, leggiBattuto(voluto, ...batti(battuto, 12, .1)).testo, {spazi: false}).percento < 100, voluto);
});
