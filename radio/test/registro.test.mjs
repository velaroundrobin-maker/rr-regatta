import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {locatore, centro, fraLocatori, locatoreValido, leggiLocalita, cercaLocalita, piuVicina} from "../js/locatore.mjs";
import {banda, bandaKHz, numero, mancanti, nuovoStato, registra, elimina, fogliExcel, daFogliExcel, unisci, adif, ordinati, filtra, oraLocale, locatoreDaTesto, breveAntenna, breveApparato} from "../js/registro.mjs";
import {scriviXlsx, leggiXlsx} from "../js/xlsx.mjs";
import {interpreta} from "../js/dettato.mjs";

// Il log vero (nominativi, nomi, indirizzo di casa) non sta nel repository pubblico: le prove che lo usano
// lo leggono da RR_PRIVATI (di solito /home/claude/privati) e altrimenti sono saltate.
const PRIVATI = process.env.RR_PRIVATI || "/home/claude/privati";
const fileSeme = PRIVATI + "/registro-iniziale.json", fileXlsx = PRIVATI + "/log-radio-lab-21-12-2026.xlsx";
const seme = fs.existsSync(fileSeme) ? JSON.parse(fs.readFileSync(fileSeme)) : null;
const senzaPrivati = {skip: !seme || !fs.existsSync(fileXlsx) ? "manca il log vero in " + PRIVATI : false};
// Stazione inventata per il dettato: bastano apparati e antenne.
const STAZIONE_PROVA = {nominativo: "IU1XJQ",
  ricetrasmettitori: ["Quansheng UV-K5 — UVK5-01 «Alfa», prima generazione", "Quansheng UV-K5 — UVK5-04 «Bravo», 2024, bordo in alluminio", "CRT SS6900N — CB 11 m"],
  ricevitori: ["Tecsun PL-368"], antenne: ["Discone piccolo con base magnetica — ricezione a larga banda, in casa", "Sirio Boomer — CB"]};
const memoria = () => { const m = {}; return {getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; }}; };

test("locatore: Sommariva del Bosco è JN34VS43, e ritorno", () => {
  assert.equal(locatore(44.7647, 7.7857, 6), "JN34VS");
  assert.equal(locatore(44.7647, 7.7857, 8), "JN34VS43");
  assert.equal(locatore(38.707, 20.711, 6), "KM08IQ"); // Nidri, Lefkada
  const c = centro("JN34VS");
  assert.ok(Math.abs(c.lat - 44.771) < 0.01 && Math.abs(c.lon - 7.792) < 0.01, JSON.stringify(c));
  assert.ok(locatoreValido("jn34vs") && locatoreValido("JN34") && !locatoreValido("JN3VS") && !locatoreValido("ZZ34AA"));
  for (let i = 0; i < 200; i++) { const la = -80 + 160 * Math.random(), lo = -179 + 358 * Math.random(); assert.equal(locatore(centro(locatore(la, lo, 8)).lat, centro(locatore(la, lo, 8)).lon, 8), locatore(la, lo, 8)); }
});

test("locatore: distanza e azimut come nelle note del log (Malanotte 54,9 km a 179°)", () => {
  const d = fraLocatori({lat: 44.7647, lon: 7.7857}, {lat: 44.2737, lon: 7.7973});
  assert.ok(Math.abs(d.km - 54.6) < 1 && Math.abs(d.az - 179) < 2, JSON.stringify(d));
  const t = fraLocatori("JN34VS", "IL18QJ"); // Tenerife: 2.828 km, 238° nelle note
  assert.ok(Math.abs(t.km - 2828) < 40 && Math.abs(t.az - 238) < 2, JSON.stringify(t));
});

test("località: elenco, ricerca senza accenti e la più vicina", () => {
  const el = leggiLocalita(fs.readFileSync(new URL("../dati/localita.txt", import.meta.url), "utf8"));
  assert.ok(el.length > 25000);
  assert.equal(cercaLocalita(el, "sommariva del bosco")[0].nome, "Sommariva del Bosco");
  assert.equal(cercaLocalita(el, "mondovi")[0].nome, "Mondovì");
  assert.ok(cercaLocalita(el, "nidri")[0].nome.startsWith("Nidri"));
  assert.ok(cercaLocalita(el, "Lefk").some(l => l.nome === "Lefkáda"));
  assert.equal(piuVicina(el, {lat: 44.773, lon: 7.783}).nome, "Sommariva del Bosco");
});

test("registro: bande, numeri, ora italiana", () => {
  assert.equal(banda("145,575"), "2 m"); assert.equal(banda("430.075"), "70 cm"); assert.equal(banda("~27"), "CB 11 m");
  assert.equal(banda("7.055"), "40 m"); assert.equal(banda("27.555"), "CB 11 m"); assert.equal(banda("28.5"), "10 m"); assert.equal(banda("156.8"), "VHF nautico");
  assert.equal(bandaKHz("4583"), "OC"); assert.equal(bandaKHz("518"), "OM"); assert.equal(bandaKHz("430262.5"), "70 cm"); assert.equal(bandaKHz("7055,1"), "40 m");
  assert.equal(numero("7.055,1"), 7055.1); assert.ok(Number.isNaN(numero("dopo le 14")));
  assert.equal(oraLocale("2026-12-21", "20:55"), "21:55");
  assert.equal(oraLocale("2026-07-01", "20:55"), "22:55");
  assert.equal(locatoreDaTesto("JN34VS — 44,7647 N / 7,7857 E (esteso: JN34VS43)"), "JN34VS43");
  assert.equal(breveAntenna("Discone piccolo con base magnetica — ricezione a larga banda, in casa"), "Discone piccolo con base magnetica");
  assert.equal(breveApparato("Quansheng UV-K5 — UVK5-04 «Bravo», 2024, bordo in alluminio"), "Quansheng UV-K5 — UVK5-04 «Bravo»");
});

test("registro: si parte dal log del Radio Lab, si aggiunge, si elimina", senzaPrivati, () => {
  const s = nuovoStato(seme);
  assert.equal(s.qso.length, 8); assert.equal(s.ascolti.length, 8);
  assert.equal(s.posizione.loc, "JN34VS43");
  assert.deepEqual(mancanti(s.qso[0], "qso"), []); // il primo QSO è completo
  assert.ok(mancanti(s.qso[4], "qso").includes("nominativo")); // Tenerife senza nominativo
  const v = registra(s, "qso", {nominativo: "IU3XQ", data: "2026-12-23", ora: "13:30", freq: "145.575", modo: "FM", rstInv: "59"});
  assert.equal(v.n, 9); assert.equal(s.modificheDaCopia, 1);
  assert.equal(s.predefiniti.qso.freq, "145.575");
  assert.equal(ordinati(s.qso)[0].nominativo, "IU3XQ");
  assert.equal(filtra(s.qso, seme.qso[0].nominativo.toLowerCase(), false, "qso").length, 1); assert.equal(filtra(s.qso, "malanotte", false, "qso").length, 2);
  assert.equal(filtra(s.qso, "", true, "qso").length, s.qso.filter(x => mancanti(x, "qso").length).length);
  registra(s, "qso", {...v, rstRic: "57"});
  assert.equal(s.qso.length, 9); assert.equal(s.qso[8].rstRic, "57");
  assert.ok(elimina(s, "qso", v.id)); assert.equal(s.qso.length, 8);
});

test("registro: la copia in Excel ha i fogli e le colonne del Radio Lab, e si rilegge senza doppioni", senzaPrivati, async () => {
  const s = nuovoStato(seme);
  registra(s, "qso", {nominativo: "SV8ABC", data: "2026-12-23", ora: "10:00", freq: "28.5", banda: "10 m", modo: "CW", locatore: "JM98HQ", mioLoc: "JN34VS", note: "prova «virgolette» & <segni>"});
  const b = scriviXlsx(fogliExcel(s));
  const f = await leggiXlsx(b);
  assert.deepEqual(Object.keys(f), ["Stazione", "Log QSO", "Log Ascolti"]);
  assert.deepEqual(f["Log QSO"][0].slice(0, 16), ["N.", "Data UTC", "Ora UTC", "Nominativo", "Nome", "QTH", "Locatore", "Frequenza MHz", "Banda", "Modo", "Via", "RST inv.", "RST ric.", "Pot. W", "Antenna", "Note"]);
  assert.equal(f["Log QSO"][1][7], 145.575); // numero, non testo
  const ultima = f["Log QSO"][9];
  assert.equal(ultima[3], "SV8ABC"); assert.ok(ultima[19] > 1000); // distanza calcolata
  const letto = daFogliExcel(f);
  assert.equal(letto.qso.length, 9); assert.equal(letto.ascolti.length, 8); assert.equal(letto.stazione.nominativo, "IU1XJQ");
  assert.equal(letto.stazione.antenne.length, s.stazione.antenne.length);
  const t = nuovoStato(seme);
  const e = unisci(t, letto);
  assert.deepEqual(e, {qso: 1, ascolti: 0, gia: 16});
  assert.equal(unisci(t, letto).gia, 17);
});

test("registro: si legge il file Excel vero del Radio Lab", senzaPrivati, async () => {
  const f = await leggiXlsx(fs.readFileSync(fileXlsx));
  const l = daFogliExcel(f);
  assert.equal(l.qso.length, 8); assert.equal(l.ascolti.length, 8);
  assert.equal(l.qso[0].nominativo, seme.qso[0].nominativo); assert.equal(l.qso[0].freq, "145.575");
  assert.equal(l.ascolti[1].freq, "430262.5"); assert.equal(l.ascolti[0].sinpo, "3 4 3 3 3");
  assert.equal(l.stazione.operatore, seme.stazione.operatore);
  assert.equal(unisci(nuovoStato(seme), l).gia, 16);
  // Prima apertura: telefono vuoto, si riprende il file con i dati di stazione → le voci vengono da casa.
  const vuoto = nuovoStato();
  assert.equal(vuoto.stazione.nominativo, "IU1XJQ"); assert.equal(vuoto.posizione, null); assert.equal(vuoto.qso.length, 0);
  assert.deepEqual(unisci(vuoto, l, {stazione: true}), {qso: 8, ascolti: 8, gia: 0});
  assert.equal(vuoto.posizione.loc, "JN34VS43"); assert.equal(vuoto.qso[0].mioLoc, "JN34VS43");
  assert.equal(vuoto.stazione.operatore, seme.stazione.operatore);
});

test("registro: il telefono nuovo parte vuoto, con il solo nominativo", () => {
  const s = nuovoStato();
  assert.deepEqual([s.qso.length, s.ascolti.length, s.posizione, s.stazione.nominativo], [0, 0, null, "IU1XJQ"]);
  const v = registra(s, "ascolti", {stazione: "Radio Roma", data: "2026-12-23", ora: "20:00", freq: "846", modo: "AM", sinpo: "4 4 4 4 4", ricevitore: "Tecsun PL-368", antenna: "a stilo"});
  assert.equal(v.n, 1); assert.deepEqual(mancanti(v, "ascolti"), []);
  const e = unisci(nuovoStato(), daFogliExcel(fogliExcelInMemoria(s)));
  assert.deepEqual(e, {qso: 0, ascolti: 1, gia: 0});
});
const fogliExcelInMemoria = s => Object.fromEntries(fogliExcel(s).map(f => [f.nome, f.righe]));

test("registro: ADIF", senzaPrivati, () => {
  const s = nuovoStato(seme);
  const r = adif(s);
  assert.equal(r.scritti, 7); assert.equal(r.saltati, 1);
  assert.match(r.testo, new RegExp(`<CALL:6>${seme.qso[0].nominativo} <QSO_DATE:8>20261201 <TIME_ON:4>2020 <FREQ:7>145.575 <BAND:2>2m <MODE:2>FM `));
  assert.match(r.testo, /<GRIDSQUARE:6>JN53CX/);
  assert.ok(/^[\x00-\x7F]*$/.test(r.testo));
  for (const m of r.testo.matchAll(/<(\w+):(\d+)>([^<]*)/g)) assert.equal(m[3].trimEnd().length <= +m[2] && m[3].slice(0, +m[2]).length, +m[2], m[0]);
});

test("dettato: dal QSO detto a voce ai campi", () => {
  const c = t => interpreta(t, {stazione: STAZIONE_PROVA, mio: "IU1XJQ"}).campi;
  let x = c("Sono in QSO con India Uniform 3 X-ray Quebec, segnale ricezione integrale 5 su 5, segnale dell'S-meter 9-10");
  assert.equal(x.nominativo, "IU3XQ"); assert.equal(x.rstInv, "59"); assert.equal(x.notaRapporto, "S9+10");
  x = c("ok sono in qso con india uniform tre x ray quebec si chiama Mario QTH Cuneo comprensibilità 5 S-meter 9 più 10 ponte Malanotte 5 watt");
  assert.deepEqual([x.nominativo, x.nome, x.qth, x.rstInv, x.via, x.pot], ["IU3XQ", "Mario", "Cuneo", "59", "Ponte Malanotte", "5"]);
  x = c("QSO con IZ1ZZZ, si chiama Paolo, da Cuneo, frequenza 430 075, FM, ponte IQ1BP Mondovì, gli ho dato 56, lui mi passa 57, Quansheng Bravo antenna discone");
  assert.deepEqual([x.nominativo, x.rstInv, x.rstRic, x.freq, x.modo, x.antenna, x.apparato], ["IZ1ZZZ", "56", "57", "430.075", "FM", "Discone piccolo con base magnetica", "Quansheng UV-K5 — UVK5-04 «Bravo»"]);
  x = c("In QSO con Juliett Alfa 1 Alfa Bravo Charlie su 145,575 in FM. Lo ricevo 5 9. Mi da 5 7. Locatore Juliett November 4 4 Bravo Lima");
  assert.deepEqual([x.nominativo, x.freq, x.rstInv, x.rstRic, x.locatore], ["JA1ABC", "145.575", "59", "57", "JN44BL"]);
  x = c("QSO con Ancona Napoli 1 Roma Savona Torino nome Giampiero, locatore JN34WR, 7 055 kilohertz LSB, rst 59");
  assert.deepEqual([x.nominativo, x.locatore, x.freq, x.modo, x.rstInv], ["AN1RST", "JN34WR", "7.055", "LSB", "59"]);
  x = c("rispondo a IU1XJQ de IK0TUJ");
  assert.equal(x.nominativo, "IK0TUJ"); // il mio nominativo non è il suo
});
