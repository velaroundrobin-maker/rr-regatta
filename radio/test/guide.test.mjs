import test from "node:test";
import assert from "node:assert/strict";
import {GUIDE, valori, riempi, fonetico, guida} from "../js/guide.mjs";
import {righeMorse} from "../js/vista-guide.mjs";
import {rapportoAscolto, dataLunga, sinpoPerLettera} from "../js/rapporto.mjs";
import {inMorse} from "../js/morse.mjs";
import {SINPO} from "../js/codici.mjs";

const STAZIONE = {nominativo: "IU1XJQ", operatore: "Marco Rossi", qth: "Sommariva del Bosco (CN) — via di prova 1", ricevitori: ["Tecsun PL-368"]};
const TIPI = new Set(["p", "passi", "punti", "regole", "sicurezza", "app", "dialogo", "cw", "tabella", "modello"]);

test("guide: ogni guida ha sezioni, fonti e blocchi ben formati; nessun segnaposto resta vuoto", () => {
  assert.deepEqual(GUIDE.map(g => g.id), ["qso-fonia", "rapporto-ascolto", "qso-cw"]);
  const v = valori(STAZIONE);
  for (const g of GUIDE) {
    assert.ok(g.titolo && g.breve && g.icona, g.id);
    assert.ok(g.sezioni.length >= 6 && g.fonti.length >= 4, g.id);
    assert.ok(g.fonti.every(f => f.t && (!f.u || /^https?:\/\//.test(f.u))), g.id);
    for (const s of g.sezioni) {
      assert.ok(s.t && s.b.length, g.id + " / " + s.t);
      for (const b of s.b) {
        assert.ok(TIPI.has(b[0]), `${g.id} / ${s.t}: blocco «${b[0]}»`);
        const testo = riempi(JSON.stringify(b), v);
        assert.ok(!/\{[A-Z_]+\}/.test(testo), `${g.id} / ${s.t}: segnaposto non riempito in ${testo.slice(0, 80)}`);
        assert.equal((JSON.stringify(b).match(/\*\*/g) || []).length % 2, 0, `${g.id} / ${s.t}: grassetto non chiuso`);
        if (b[0] === "tabella") for (const r of b[1].righe) assert.equal(r.length, b[1].testa.length, `${g.id} / ${s.t}: riga di tabella`);
        if (b[0] === "app" && b[2]) assert.ok(["log", "cw", "codici", "stazione"].includes(b[2].vai));
      }
    }
  }
  assert.equal(guida("qso-cw").titolo, "Il QSO in CW"); assert.equal(guida("niente"), undefined);
});

test("guide: i segnaposto vengono dai dati di stazione, con ripieghi", () => {
  assert.deepEqual(valori(STAZIONE), {MIO: "IU1XJQ", MIO_F: "India Uniform Uno X-ray Juliett Quebec", NOME: "Marco", QTH: "Sommariva del Bosco", NOME_CW: "MARCO", QTH_CW: "SOMMARIVA DEL BOSCO"});
  const vuota = valori({});
  assert.deepEqual([vuota.MIO, vuota.NOME, vuota.QTH], ["IU1XJQ", "Mario", "Alba"]);
  assert.equal(valori({qth: "Mondovì (CN)", operatore: "José"}).QTH_CW, "MONDOVI"); assert.equal(valori({operatore: "José"}).NOME_CW, "JOSE");
  assert.equal(fonetico("ik1yyy/p"), "India Kilo Uno Yankee Yankee Yankee barra Papa");
});

test("guide: ogni riga in Morse si può trasmettere con l'app, prosegni compresi", () => {
  const righe = righeMorse(STAZIONE);
  assert.ok(righe.length >= 14);
  for (const r of righe) assert.deepEqual(r.manca, [], `${r.guida}: «${r.testo}»`);
  const cq = righe.find(r => r.testo.startsWith("CQ CQ CQ")).testo;
  assert.equal(cq, "CQ CQ CQ DE IU1XJQ IU1XJQ IU1XJQ K");
  const fine = inMorse("IK1YYY DE IU1XJQ <SK>").filter(s => !s.spazio).at(-1);
  assert.deepEqual([fine.testo, fine.codice], ["<SK>", "...-.-"]);
  // Anche con una stazione dai dati «difficili» (accenti, apostrofi) le righe restano trasmissibili.
  for (const r of righeMorse({nominativo: "IU1XJQ", operatore: "Niccolò", qth: "Sant'Antonio d'Adda — via"})) assert.deepEqual(r.manca, [], r.testo);
});

test("guide: la tabella SINPO della guida dice le stesse cose di CODICI", () => {
  const tab = guida("rapporto-ascolto").sezioni.find(s => s.t.includes("SINPO")).b.find(b => b[0] === "tabella")[1];
  const col = Object.fromEntries(SINPO.colonne.map(c => [c.lettera, c.valori]));
  for (const [cifra, s, disturbo, o] of tab.righe) {
    assert.equal(col.S[cifra - 1], s); assert.equal(col.O[cifra - 1], o);
    // «nessuno / nessuna», «lieve / lievi»…: stessa radice per I, N e P.
    for (const l of ["I", "N", "P"]) assert.equal(col[l][cifra - 1].slice(0, 4), disturbo.slice(0, 4), `${l}${cifra}`);
  }
});

test("rapporto d'ascolto: data in lettere e SINPO", () => {
  assert.equal(dataLunga("2026-12-21", "it"), "21 dicembre 2026"); assert.equal(dataLunga("2026-03-04", "en"), "4 March 2026");
  assert.equal(dataLunga("dopo le 14"), "");
  assert.deepEqual(sinpoPerLettera("3 4 3 3 3", "it"), {cifre: "34333", spiegazione: "segnale 3, interferenza 4, rumore 3, propagazione 3, giudizio complessivo 3"});
  assert.equal(sinpoPerLettera("44344", "en").spiegazione, "signal 4, interference 4, noise 3, propagation 4, overall 4");
  assert.deepEqual(sinpoPerLettera("buono"), {cifre: "buono", spiegazione: ""}); assert.deepEqual(sinpoPerLettera("4 4 3"), {cifre: "4 4 3", spiegazione: ""});
});

test("rapporto d'ascolto: la lettera a un'emittente, in italiano e in inglese", () => {
  const voce = {n: 3, data: "2026-12-21", ora: "20:55", stazione: "Radio Prova Internazionale", qth: "Germania", freq: "6005", banda: "OC", modo: "AM",
    sinpo: "3 4 3 3 3", ricevitore: "Tecsun PL-368", antenna: "Filare 10 m", note: "20:58 notiziario letto da una voce femminile; 21:05 brano di musica classica.", mioLoc: "JN34VS43", mioQth: "casa"};
  const it = rapportoAscolto(voce, STAZIONE);
  assert.equal(it.oggetto, "Rapporto d'ascolto - Radio Prova Internazionale - 6005 kHz - 21 dicembre 2026");
  for (const pezzo of ["Spett. Radio Prova Internazionale,", "Data: 21 dicembre 2026", "Ora: dalle 20:55 alle [ora di fine] UTC", "Frequenza: 6005 kHz (OC)", "Modo: AM",
    "SINPO: 34333 (segnale 3, interferenza 4,", "20:58 notiziario letto", "Ricevitore: Tecsun PL-368", "Antenna: Filare 10 m",
    "Luogo d'ascolto: Sommariva del Bosco (CN), Italia - locatore JN34VS", "Marco Rossi - IU1XJQ", "Sommariva del Bosco (CN), via di prova 1, Italia"]) assert.ok(it.testo.includes(pezzo), pezzo + "\n" + it.testo);
  assert.deepEqual(it.mancano, ["ora di fine"]);
  const en = rapportoAscolto(voce, STAZIONE, {lingua: "en"});
  assert.equal(en.oggetto, "Reception report - Radio Prova Internazionale - 6005 kHz - 21 December 2026");
  for (const pezzo of ["Dear Sir or Madam,", "Time: 20:55 to [end time] UTC", "SINPO: 34333 (signal 3,", "Programme details:", "Location: Sommariva del Bosco (CN), Italy - locator JN34VS", "best regards,"]) assert.ok(en.testo.includes(pezzo), pezzo);
  // Fuori casa: vale la posizione della voce.
  assert.ok(rapportoAscolto({...voce, mioQth: "Nidri (Lefkada)", mioLoc: "KM08IQ59"}, STAZIONE).testo.includes("Luogo d'ascolto: Nidri (Lefkada), Italia - locatore KM08IQ"));
});

test("rapporto d'ascolto: quello che manca resta fra quadre ed è elencato", () => {
  const r = rapportoAscolto({data: "2026-12-21", stazione: "DDK2"}, {nominativo: "IU1XJQ"});
  assert.deepEqual(r.mancano, ["ora UTC", "frequenza", "modo", "ricevitore", "antenna", "luogo d'ascolto", "il tuo nome (STAZIONE › Operatore)", "ora di fine", "SINPO", "che cosa hai ascoltato (Note)"]);
  for (const pezzo of ["dalle [ora di inizio] alle [ora di fine] UTC", "Frequenza: [kHz] kHz", "SINPO: [cinque cifre]", "[ora - titolo del programma", "[nome e cognome] - IU1XJQ"]) assert.ok(r.testo.includes(pezzo), pezzo + "\n" + r.testo);
  assert.ok(!r.testo.includes("undefined") && !r.testo.includes("null"));
});

test("rapporto d'ascolto: a un radioamatore servono corrispondente e rapporto", () => {
  const voce = {data: "2026-12-21", ora: "20:55", stazione: "IK1YYY", freq: "7120", banda: "40 m", modo: "LSB", ricevitore: "ATS-25", antenna: "MLA-30", mioLoc: "JN34VS", mioQth: "casa"};
  const it = rapportoAscolto(voce, STAZIONE, {tipo: "radioamatore"});
  assert.equal(it.oggetto, "Rapporto d'ascolto (SWL) per IK1YYY - 21 dicembre 2026");
  for (const pezzo of ["Caro OM,", "Stazione ascoltata: IK1YYY", "In QSO con: [nominativo del corrispondente]", "Ora: 20:55 UTC", "Frequenza: 7120 kHz (40 m)", "Rapporto: [RS in fonia", "gradirei la tua QSL", "Grazie e 73,"]) assert.ok(it.testo.includes(pezzo), pezzo);
  assert.deepEqual(it.mancano, ["nominativo del corrispondente", "rapporto RS o RST"]);
  const en = rapportoAscolto(voce, STAZIONE, {tipo: "radioamatore", lingua: "en"});
  for (const pezzo of ["Dear OM,", "Station heard: IK1YYY", "In QSO with: [call sign of the station worked]", "Thank you and 73,"]) assert.ok(en.testo.includes(pezzo), pezzo);
});
