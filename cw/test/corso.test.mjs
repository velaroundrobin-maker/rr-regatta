import test from "node:test";
import assert from "node:assert/strict";
import {LEZIONI, NOMI, FONTI, PAROLE, FRASI, caratteri, paroleDi} from "../js/lezioni.mjs";
import {interpreta, sicura, RADIO, NOME} from "../js/voce.mjs";
import {TERMINI, PRIMA, termine, inOnda} from "../js/termini.mjs";
import {inMorse, nonTrasmissibili, tempi, generaCw, applica, nuovoInterprete} from "../../radio/js/morse.mjs";
import {CODICE_Q} from "../../radio/js/codici.mjs";
import {valuta, canone, attaccato, trova} from "../js/testo.mjs";
import {nuovoQso, corrispondente, leggiRst, PAESI} from "../js/qso.mjs";
import {segna, giroDi, scelte} from "../js/ripasso.mjs";
import {errore, peggiori, pesata, serieRipasso} from "../js/deboli.mjs";
import {VALORI, fascia, nei} from "../js/valori.mjs";
import {giudica, leggiBattuto, leggiLettera} from "../js/mano.mjs";

test("REGOLA DEL PRESIDENTE: mai più di due segni nuovi per lezione; tutte le lettere e le cifre, nessuna ripetuta", () => {
  assert.equal(LEZIONI.length, 19); for (const l of LEZIONI) { assert.ok(l.nuovi.length <= 2, "lezione " + l.n); assert.equal(new Set(l.nuovi).size, l.nuovi.length); assert.equal(l.n, LEZIONI.indexOf(l) + 1); }
  const c = caratteri(19); assert.equal(new Set(c).size, c.length); assert.equal(c.length, 38);
  for (const x of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789?/") { assert.ok(c.includes(x), x); assert.ok(RADIO[x], x); }
});
test("ogni lezione ha la sua pagina da leggere, il consiglio, la chicca e una parola fatta solo con segni già studiati", () => {
  assert.equal(new Set(LEZIONI.map(l => l.storia[1])).size, 19); assert.equal(new Set(LEZIONI.map(l => l.chicca[0])).size, 19); assert.equal(new Set(LEZIONI.map(l => l.consiglio)).size, 19);
  for (const l of LEZIONI) {
    assert.equal(l.storia.length, 3); assert.ok(l.storia[2].length >= 3); assert.equal(l.chicca.length, 2); assert.ok(l.consiglio.length > 30);
    const p = paroleDi(l.n), sa = new Set(caratteri(l.n)); assert.ok(l.n === 1 || p.length, "parole " + l.n); for (const x of p) { assert.ok([...x.cw].every(c => sa.has(c)), x.cw); assert.notEqual(x.cw, "SOS"); if (!PAROLE.includes(x.cw)) assert.ok(x.it, x.cw + " senza significato"); }
  }
  assert.ok(FONTI.every(f => f.length === 3 && /^https?:\/\//.test(f[2])));
});
test("sigle: un giro porta al massimo due sigle nuove; quelle sbagliate tornano, quelle sapute no", () => {
  const st = {}, t0 = 1e12; let g = giroDi(st, PRIMA, t0); assert.deepEqual(g, {nuove: ["CQ", "DE"], ripasso: []});
  segna(st, "CQ", true, t0); segna(st, "DE", false, t0); g = giroDi(st, PRIMA, t0 + 61000); assert.deepEqual(g, {nuove: ["K", "QTH"], ripasso: ["DE"]});
  for (const k of PRIMA) segna(st, k, false, t0); g = giroDi(st, PRIMA, t0 + 61000); assert.equal(g.nuove.length, 0); assert.equal(g.ripasso.length, 3);
});
test("scrittura in Morse, una lettera alla volta: giusta a ogni velocità della mano, sbagliata resta sbagliata", () => {
  const cod = c => inMorse(c)[0].codice, batti = (c, ppm, j = .25) => [...cod(c)].map(x => 1200 / ppm * (x === "." ? 1 : 3) * (1 + j * (2 * Math.random() - 1)));
  for (const c of caratteri(19)) for (const [ppm, mio] of [[7, 10], [10, 10], [12, 10], [18, 18], [22, 20]]) { let ok = 0; for (let i = 0; i < 100; i++) ok += leggiLettera(cod(c), batti(c, ppm), 1200 / mio).ok; assert.ok(ok >= 97, `${c} a ${ppm} (mano ${mio}): ${ok} su 100`); }
  // L'app impara la mano: dopo una quindicina di lettere giuste anche chi batte a 18 o a 6 parole al minuto è letto bene.
  for (const ppm of [6, 18]) { let u = 120; for (let k = 0; k < 15; k++) { const c = "ANKRD"[k % 5]; u = Math.min(216, Math.max(67, leggiLettera(cod(c), batti(c, ppm, .1), u).punto)); } for (const c of "ETIMSOH50") { let ok = 0; for (let i = 0; i < 100; i++) ok += leggiLettera(cod(c), batti(c, ppm, .15), u).ok; assert.ok(ok >= 95, `${c} a ${ppm}: ${ok}`); } }
  // Le lettere con punti e linee valgono anche per una mano molto lenta o molto veloce.
  for (const c of "ANKRPLFCYQXWJBDGUV") for (const ppm of [4, 30]) for (let i = 0; i < 30; i++) assert.ok(leggiLettera(cod(c), batti(c, ppm, .15), 120).ok, `${c} a ${ppm}`);
  for (const [voluta, battuta] of [["A", "N"], ["A", "I"], ["A", "M"], ["E", "T"], ["T", "E"], ["I", "M"], ["S", "H"], ["H", "5"], ["U", "V"], ["K", "R"], ["B", "6"], ["O", "0"]]) for (let i = 0; i < 50; i++) { const r = leggiLettera(cod(voluta), batti(battuta, 10, .15), 120); assert.ok(!r.ok, voluta + battuta); assert.equal(r.battuto, cod(battuta)); }
});
test("REGOLA DEL PRESIDENTE: ogni sigla nelle frasi e negli esempi ha la sua spiegazione", () => {
  const italiane = new Set([...PAROLE, ...NOMI, "A", "IN", "TANTE", "ANTENNE", "SONO", "SITO", "MARIO"]);
  for (const f of [...FRASI.map(f => f[0]), ...TERMINI.filter(t => t.es).map(t => t.es)]) for (const p of f.split(" ").filter(Boolean)) { const pulita = p.replace(/[?,.]+$/, ""); assert.ok(termine(p) || /^\d+W?$/.test(pulita) || /^I[KU]1[A-Z]{3}$/.test(pulita) || italiane.has(pulita), `«${p}» in «${f}» non è spiegata`); }
  assert.ok(FRASI.every(f => f[1])); assert.ok(PRIMA.every(k => termine(k)?.es)); assert.equal(new Set(PRIMA).size, PRIMA.length);
});
test("dizionario: voci complete, codice Q coerente con la Stazione; SOS mai negli esercizi", () => {
  assert.equal(new Set(TERMINI.map(t => t.sigla)).size, TERMINI.length);
  for (const t of TERMINI) { assert.ok(t.origine && t.vuol && t.uso, t.sigla); if (t.gruppo === "q") assert.ok(CODICE_Q.some(q => q.sigla === t.sigla), t.sigla); }
  assert.equal(termine("SOS").es, ""); for (const t of [...PAROLE, ...FRASI.map(f => f[0])]) assert.ok(!/SOS\b/.test(t));
});
test("voce: nome della lettera, alfabeto radio, città, comandi, frasi intere", () => {
  const tutte = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789?/"];
  for (const c of tutte) assert.equal(interpreta([RADIO[c]], tutte)?.car, c, RADIO[c]);
  for (const [c, n] of Object.entries(NOME)) assert.equal(interpreta([n], tutte)?.car, c, n);
  for (const [t, c] of [["Ancona", "A"], ["è", "E"], ["Papà", "P"], ["Whisky", "W"], ["doppia v", "W"], ["i lunga", "J"], ["X-ray", "X"], ["punto di domanda", "?"], ["no, Bravo", "B"], ["la lettera emme", "M"], ["Torino.", "T"], ["7", "7"]]) assert.equal(interpreta([t], tutte)?.car, c, t);
  assert.equal(interpreta(["vi", "bi"], [..."BA"]).car, "B"); // la prima ipotesi non è in gioco: vale la seconda
  assert.deepEqual(interpreta(["Tango"], [..."EA"]), {altro: "T"}); assert.equal(interpreta(["buongiorno a tutti"], [..."EN"])?.car, undefined); assert.equal(interpreta([""], tutte), null);
  for (const [t, c] of [["ripeti", "ripeti"], ["non lo so", "passo"], ["basta", "basta"]]) assert.equal(interpreta([t], tutte).comando, c);
  assert.ok(sicura("tango", ["T"])); assert.ok(!sicura("ti", ["T"])); assert.ok(!sicura("tango", ["E"]));
});
test("simulatore: ogni sigla che il corrispondente trasmette è nel corso", () => {
  const ok = new Set(TERMINI.map(t => t.sigla));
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
  assert.deepEqual(giroDi(st, ["QTH", "QRZ", "QSL"], t0 + 61000), {nuove: ["QSL"], ripasso: ["QRZ"]}); assert.ok(giroDi(st, ["QTH"], t0 + 86400000).ripasso.includes("QTH"));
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

test("REGOLA DEL PRESIDENTE: nel ripasso le lettere più sbagliate tornano più spesso, in mezzo alle altre; ascolto e scrittura a parte", () => {
  const noti = [..."ETANIMUDSOVB"], ok = Array(20).fill(1), car = Object.fromEntries(noti.map(c => [c, [...ok]])); car.U = [1, 0, 0, 1, 0]; car.V = [0, 1, 0, 1, 1]; car.B = [1, 1, 0, 1, 1];
  assert.deepEqual(peggiori(car, noti), ["U", "V", "B"]); assert.deepEqual(peggiori({}, noti), []); assert.ok(errore([0, 1, 1, 1, 1, 1, 1, 1, 1, 1]) < errore([1, 1, 1, 1, 1, 1, 1, 1, 1, 0]));
  const conta = {}; let n = 0; for (let i = 0; i < 2000; i++) { const s = serieRipasso(car, noti, {U: "A"}); assert.equal(s.length, 5); assert.ok(s.every(c => noti.includes(c))); assert.ok(s.filter(c => "UVB".includes(c)).length >= 2 && s.some(c => !"UVB".includes(c)), s.join("")); for (const c of s) { conta[c] = (conta[c] ?? 0) + 1; n++; } }
  assert.ok(conta.U > conta.V && conta.V > conta.B && conta.B > 2 * conta.E, JSON.stringify(conta)); assert.ok(conta.A > 2 * conta.E, "quella con cui la scambi torna di più"); assert.ok(noti.every(c => conta[c] > 20), "nessuna sparisce");
  assert.ok((conta.U + conta.V + conta.B) / n > 0.5 && (conta.U + conta.V + conta.B) / n < 0.75);
  // Nessun errore, una sola lettera fragile, due lettere in tutto: la serie c'è sempre.
  for (const [st, l] of [[{}, noti], [{E: [0]}, ["E", "T"]], [{T: [0, 0]}, noti], [{E: [0], T: [0]}, ["E", "T"]]]) for (let i = 0; i < 200; i++) assert.equal(serieRipasso(st, l).length, 5);
  let u = 0; for (let i = 0; i < 4000; i++) u += pesata(noti, car) === "U"; assert.ok(u / 4000 > 2.5 / 12, "anche nelle lezioni le fragili pesano di più: " + u);
});
test("REGOLA DEL PRESIDENTE: velocità e tono modificabili, ma i valori consigliati sono quelli reali", () => {
  for (const k of ["ppm", "tono", "ppmTasto"]) { const v = VALORI[k]; assert.ok(fascia(k, v.consigliato).reale, k); for (let x = v.min; x <= v.max; x++) assert.ok(fascia(k, x).testo.length > 10); assert.equal(nei(k, 1e6), v.max); assert.equal(nei(k, 0), v.min); }
  assert.ok(fascia("ppm", 18).reale && !fascia("ppm", 8).reale && !fascia("ppm", 40).reale); assert.ok(fascia("tono", 600).reale && !fascia("tono", 400).reale && !fascia("tono", 900).reale); assert.ok(fascia("ppmTasto", 12).reale && !fascia("ppmTasto", 28).reale);
});

test("REGOLA DEL PRESIDENTE: niente lampi. Il tasto premuto resta sotto la soglia di WCAG 2.3.1; testi leggibili di giorno e di sera", async () => {
  const css = (await import("node:fs")).readFileSync(new URL("../corso.css", import.meta.url), "utf8"), leggi = sel => Object.fromEntries([...css.slice(css.indexOf(sel + "{") + sel.length + 1).split("}")[0].matchAll(/--([\w-]+):(#[0-9a-f]+)/g)].map(m => [m[1], m[2]]));
  const L = h => { const x = h.length === 4 ? [...h.slice(1)].map(c => c + c) : h.slice(1).match(/../g); const [r, g, b] = x.map(v => parseInt(v, 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, contrasto = (a, b) => (Math.max(L(a), L(b)) + 0.05) / (Math.min(L(a), L(b)) + 0.05);
  const giorno = leggi(":root"), sera = {...giorno, ...leggi(":root[data-luci=sera]")}; assert.ok(giorno.premuto && sera.premuto !== giorno.premuto);
  for (const t of [giorno, sera]) {
    assert.ok(L(t.premuto) - L("#000") < 0.1, "il tasto premuto lampeggia"); assert.ok(contrasto(t["su-pieno"], t.pieno) >= 4.5);
    for (const testo of ["bianco", "grigio", "verde", "giallo"]) for (const sotto of ["fondo", "pannello"]) assert.ok(contrasto(t[testo], t[sotto]) >= 4.5, `${testo} su ${sotto}: ${contrasto(t[testo], t[sotto]).toFixed(1)}`);
    assert.ok(contrasto(t.campo, t.fondo) >= 3, "bordo dei campi");
  }
  assert.ok(L(sera.bianco) < 0.45 && L(sera.fondo) < 0.005, "di sera niente bianco"); assert.ok(!/\.tasto\.giu\{[^}]*background:(var\(--bianco\)|#fff)/.test(css));
});
