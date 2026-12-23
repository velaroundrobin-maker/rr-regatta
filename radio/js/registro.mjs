// Stazione Ottobre Rosso · registro di stazione: QSO e ascolti, salvati nel telefono.
// Le colonne sono quelle del file «Log di Stazione Ottobre Rosso IU1XJQ» del Radio Lab; in fondo se ne aggiungono alcune.
import {centro, fraLocatori, locatoreValido, normaLocatore} from "./locatore.mjs?v=0.4.0";

export const CHIAVE = "ottobre-rosso-registro";

export const COLONNE_QSO = [
  ["n", "N."], ["data", "Data UTC"], ["ora", "Ora UTC"], ["nominativo", "Nominativo"], ["nome", "Nome"], ["qth", "QTH"],
  ["locatore", "Locatore"], ["freq", "Frequenza MHz"], ["banda", "Banda"], ["modo", "Modo"], ["via", "Via"],
  ["rstInv", "RST inv."], ["rstRic", "RST ric."], ["pot", "Pot. W"], ["antenna", "Antenna"], ["note", "Note"],
  // aggiunte dall'app
  ["apparato", "Apparato"], ["mioLoc", "Mio locatore"], ["mioQth", "Mia posizione"], ["distanza", "Distanza km"], ["azimut", "Azimut °"]
];
export const COLONNE_ASCOLTI = [
  ["n", "N."], ["data", "Data UTC"], ["ora", "Ora UTC"], ["stazione", "Stazione / nominativo"], ["qth", "Paese o QTH"],
  ["freq", "Frequenza kHz"], ["banda", "Banda"], ["modo", "Modo"], ["sinpo", "SINPO"], ["ricevitore", "Ricevitore"],
  ["antenna", "Antenna"], ["rilevamento", "Rilevamento"], ["note", "Note"],
  ["locatore", "Locatore"], ["mioLoc", "Mio locatore"], ["mioQth", "Mia posizione"], ["distanza", "Distanza km"], ["azimut", "Azimut °"]
];
const CALCOLATE = new Set(["distanza", "azimut"]);

export const MODI = ["FM", "SSB", "USB", "LSB", "CW", "AM", "RTTY", "FT8", "FT4", "PSK31", "SSTV", "NAVTEX", "Meteofax", "DMR", "C4FM", "D-STAR"];

// ---------- numeri, bande, ore ----------
// «145,575», «145.575», «~27», «430 050» → numero (NaN se non c'è un numero).
export function numero(s) {
  if (typeof s === "number") return s;
  const t = String(s ?? "").replace(/[~≈]/g, "").replace(/\s+/g, "").replace(/(\d)\.(\d{3})(?=,)/g, "$1$2").replace(",", ".");
  const m = t.match(/^-?\d+(\.\d+)?/);
  return m ? +m[0] : NaN;
}

const BANDE = [ // [da, a] in MHz → nome
  [0.1357, 0.1378, "2200 m"], [0.472, 0.479, "630 m"], [1.81, 2.0, "160 m"], [3.5, 3.8, "80 m"], [5.3515, 5.3665, "60 m"],
  [7.0, 7.2, "40 m"], [10.1, 10.15, "30 m"], [14.0, 14.35, "20 m"], [18.068, 18.168, "17 m"], [21.0, 21.45, "15 m"],
  [24.89, 24.99, "12 m"], [26.5, 27.99, "CB 11 m"], [28.0, 29.7, "10 m"], [50.0, 52.0, "6 m"], [70.0, 70.5, "4 m"],
  [144.0, 146.0, "2 m"], [156.0, 162.1, "VHF nautico"], [430.0, 440.0, "70 cm"], [446.0, 446.2, "PMR 446"], [1240, 1300, "23 cm"]
];
// Banda dalla frequenza in MHz; fuori dalle bande radioamatoriali: OL, OM, OC, VHF, UHF.
export function banda(mhz) {
  const f = numero(mhz);
  if (!(f > 0)) return "";
  for (const [a, b, n] of BANDE) if (f >= a - 1e-9 && f <= b + 1e-9) return n;
  if (f < 0.3) return "OL";
  if (f < 3) return "OM";
  if (f < 30) return "OC";
  if (f < 300) return "VHF";
  if (f < 3000) return "UHF";
  return "";
}
export const bandaKHz = khz => { const f = numero(khz); return f > 0 ? banda(f / 1000) : ""; };

// Modo che di solito si usa in quella banda (si propone, non si impone).
export function modoTipico(nomeBanda) {
  return ["2 m", "70 cm", "23 cm", "VHF nautico", "PMR 446", "4 m"].includes(nomeBanda) ? "FM" : "";
}

const due = n => String(n).padStart(2, "0");
export const dataUtc = (d = new Date()) => `${d.getUTCFullYear()}-${due(d.getUTCMonth() + 1)}-${due(d.getUTCDate())}`;
export const oraUtc = (d = new Date()) => `${due(d.getUTCHours())}:${due(d.getUTCMinutes())}`;
// «2026-12-21» → «21/12/2026»
export const dataItaliana = s => { const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${m[3]}/${m[2]}/${m[1]}` : String(s || ""); };
// Ora italiana corrispondente a data e ora UTC (se si leggono), con l'ora legale giusta.
export function oraLocale(data, ora) {
  const d = String(data || "").match(/^(\d{4})-(\d{2})-(\d{2})$/), o = String(ora || "").match(/(\d{1,2})[:.](\d{2})/);
  if (!d || !o) return "";
  const t = new Date(Date.UTC(+d[1], +d[2] - 1, +d[3], +o[1], +o[2]));
  return t.toLocaleTimeString("it-IT", {timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit"});
}

// ---------- che cosa manca ----------
const vuoto = v => v === undefined || v === null || String(v).trim() === "";
const approssimata = v => /~|≈|circa|da preci|dopo|prima/i.test(String(v || ""));
export function mancanti(v, tipo) {
  const m = [];
  if (tipo === "qso") {
    if (vuoto(v.nominativo)) m.push("nominativo");
    if (vuoto(v.ora) || approssimata(v.ora)) m.push("orario");
    if (vuoto(v.freq) || approssimata(v.freq) || !(numero(v.freq) > 0)) m.push("frequenza");
    if (vuoto(v.modo)) m.push("modo");
    if (vuoto(v.rstInv)) m.push("RST inviato");
    if (vuoto(v.rstRic)) m.push("RST ricevuto");
    if (vuoto(v.pot)) m.push("potenza");
    if (vuoto(v.antenna)) m.push("antenna");
    if (vuoto(v.locatore)) m.push("locatore");
  } else {
    if (vuoto(v.stazione)) m.push("stazione");
    if (vuoto(v.ora) || approssimata(v.ora)) m.push("orario");
    if (vuoto(v.freq) || !(numero(v.freq) > 0)) m.push("frequenza");
    if (vuoto(v.modo)) m.push("modo");
    if (!/^[1-5]\s?[1-5]\s?[1-5]\s?[1-5]\s?[1-5]$/.test(String(v.sinpo || "").trim())) m.push("SINPO");
    if (vuoto(v.ricevitore)) m.push("ricevitore");
    if (vuoto(v.antenna)) m.push("antenna");
  }
  return m;
}

// Distanza e azimut dalla mia posizione al corrispondente (servono tutti e due i locatori).
export function distanza(v) {
  if (!locatoreValido(v.locatore) || !locatoreValido(v.mioLoc)) return null;
  return fraLocatori(normaLocatore(v.mioLoc), normaLocatore(v.locatore));
}

// ---------- stato salvato ----------
// Senza registro nel telefono si parte vuoti, con il solo nominativo: il log del Radio Lab
// si riprende dal suo file Excel (STAZIONE › Riprendi da un Excel), che porta anche i dati di stazione.
export const STAZIONE_BASE = {nominativo: "IU1XJQ", nome: "Stazione Ottobre Rosso", associazione: "Round Robin A.S.D."};
export function nuovoStato(seme) {
  const s = {versione: 1, stazione: {...STAZIONE_BASE}, qso: [], ascolti: [], posizione: null, ultimaCopia: null, modificheDaCopia: 0, predefiniti: {qso: {}, ascolti: {}}};
  if (seme) {
    s.stazione = structuredClone(seme.stazione);
    s.qso = seme.qso.map(v => ({...v, id: nuovoId()}));
    s.ascolti = seme.ascolti.map(v => ({...v, id: nuovoId()}));
    daCasa(s, [...s.qso, ...s.ascolti]);
  }
  return s;
}
// Le voci senza «mio locatore» sono state fatte da casa (il QTH di stazione); se la posizione
// non è ancora impostata, diventa casa.
function daCasa(s, voci) {
  const casa = locatoreDaTesto(s.stazione?.locatore);
  if (!casa) return;
  for (const v of voci) if (!v.mioLoc) { v.mioLoc = casa; v.mioQth = "casa"; }
  if (!s.posizione) {
    const c = centro(casa);
    s.posizione = {lat: c.lat, lon: c.lon, loc: casa, nome: "casa (" + (s.stazione.qth || "QTH di stazione").split("—")[0].trim() + ")", fonte: "casa", quando: null};
  }
}
let contatore = 0;
export const nuovoId = () => Date.now().toString(36) + "-" + (contatore++).toString(36) + Math.random().toString(36).slice(2, 6);

// Il locatore dentro un testo come «JN34VS — 44,7647 N / 7,7857 E (esteso: JN34VS43)»: il più lungo che c'è.
export function locatoreDaTesto(t) {
  const tutti = String(t || "").toUpperCase().match(/\b[A-R]{2}\d{2}(?:[A-X]{2}(?:\d{2})?)?\b/g) || [];
  return tutti.sort((a, b) => b.length - a.length)[0] || "";
}

export function carica(memoria, seme) {
  try {
    const s = JSON.parse(memoria.getItem(CHIAVE));
    if (s && s.versione === 1) return Object.assign(nuovoStato(), s);
  } catch { /* stato rovinato: si riparte dal seme */ }
  return nuovoStato(seme);
}
export function salva(memoria, s) { memoria.setItem(CHIAVE, JSON.stringify(s)); }

export const prossimoN = lista => lista.reduce((m, v) => Math.max(m, +v.n || 0), 0) + 1;

// Aggiunge o aggiorna una voce; tiene conto delle modifiche fatte dopo l'ultima copia.
export function registra(s, tipo, voce) {
  const lista = s[tipo], ora = new Date().toISOString();
  const i = voce.id ? lista.findIndex(v => v.id === voce.id) : -1;
  if (i >= 0) lista[i] = {...lista[i], ...voce, modificato: ora};
  else lista.push({...voce, id: voce.id || nuovoId(), n: voce.n || prossimoN(lista), creato: ora});
  s.modificheDaCopia = (s.modificheDaCopia || 0) + 1;
  // Le condizioni di stazione di solito restano: la voce dopo le riprende.
  const tieni = tipo === "qso" ? ["freq", "banda", "modo", "via", "pot", "antenna", "apparato"] : ["freq", "banda", "modo", "ricevitore", "antenna"];
  s.predefiniti[tipo] = Object.fromEntries(tieni.map(k => [k, voce[k] ?? ""]));
  return i >= 0 ? lista[i] : lista[lista.length - 1];
}
export function elimina(s, tipo, id) {
  const i = s[tipo].findIndex(v => v.id === id);
  if (i < 0) return false;
  s[tipo].splice(i, 1); s.modificheDaCopia = (s.modificheDaCopia || 0) + 1;
  return true;
}

// Più recenti in alto (data e ora UTC, poi numero).
export function ordinati(lista) {
  return lista.slice().sort((a, b) => (String(b.data) + String(b.ora).replace(/[^\d:]/g, "")).localeCompare(String(a.data) + String(a.ora).replace(/[^\d:]/g, "")) || (+b.n || 0) - (+a.n || 0));
}

const piano = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function filtra(lista, testo, soloDaCompletare, tipo) {
  const q = piano(testo).trim().split(/\s+/).filter(Boolean);
  return lista.filter(v => (!soloDaCompletare || mancanti(v, tipo).length) &&
    q.every(p => piano(Object.values(v).join(" ")).includes(p)));
}

// ---------- copia in Excel ----------
const comeNumero = v => {
  if (typeof v === "number") return v;
  const t = String(v ?? "").trim();
  return /^-?\d+([.,]\d+)?$/.test(t) ? +t.replace(",", ".") : t;
};
function riga(v, colonne) {
  const d = distanza(v);
  return colonne.map(([k]) => {
    if (k === "distanza") return d ? Math.round(d.km * 10) / 10 : "";
    if (k === "azimut") return d ? Math.round(d.az) % 360 : "";
    if (k === "n" || k === "freq" || k === "pot") return comeNumero(v[k]);
    return v[k] ?? "";
  });
}
export function fogliExcel(s) {
  const st = s.stazione || {};
  const r = [[st.titolo || "Stazione " + (st.nome || "")], [st.sottotitolo || "Log di stazione"], ["Dati di stazione"]];
  const grassetto = [0, 2];
  for (const [k, l] of [["nominativo", "Nominativo"], ["nome", "Nome stazione"], ["operatore", "Operatore"], ["qth", "QTH"], ["locatore", "Locatore"], ["associazione", "Associazione"], ["aperto", "Aperto il"]]) r.push([l, st[k] || ""]);
  for (const [k, l] of [["ricetrasmettitori", "Ricetrasmettitori"], ["ricevitori", "Ricevitori"], ["antenne", "Antenne montate"], ["antenneDaMontare", "Antenne da montare"], ["accessori", "Accessori"], ["ceduti", "Apparati ceduti"]]) {
    grassetto.push(r.length); r.push([l]);
    for (const x of st[k] || []) r.push(["", x]);
  }
  grassetto.push(r.length); r.push(["Come si compila"]);
  for (const x of st.comeSiCompila || []) r.push([x]);
  r.push([], ["Copia fatta dall'app Stazione Ottobre Rosso il " + new Date().toLocaleString("it-IT", {timeZone: "Europe/Rome"}) + " (ora italiana)."]);
  const larghezzeQ = [5, 11, 8, 11, 12, 22, 10, 11, 9, 7, 34, 8, 8, 7, 30, 70, 30, 11, 18, 10, 9];
  const larghezzeA = [5, 11, 10, 30, 24, 12, 8, 8, 11, 30, 30, 12, 70, 10, 11, 18, 10, 9];
  return [
    {nome: "Stazione", righe: r, grassetto, larghezze: [24, 110]},
    {nome: "Log QSO", righe: [COLONNE_QSO.map(c => c[1]), ...s.qso.slice().sort((a, b) => (+a.n || 0) - (+b.n || 0)).map(v => riga(v, COLONNE_QSO))], intestazione: 0, larghezze: larghezzeQ, aCapo: true},
    {nome: "Log Ascolti", righe: [COLONNE_ASCOLTI.map(c => c[1]), ...s.ascolti.slice().sort((a, b) => (+a.n || 0) - (+b.n || 0)).map(v => riga(v, COLONNE_ASCOLTI))], intestazione: 0, larghezze: larghezzeA, aCapo: true}
  ];
}

// ---------- lettura di una copia (anche il file del Radio Lab) ----------
const pianoTitolo = s => piano(s).replace(/[^a-z0-9]+/g, " ").trim();
function leggiFoglio(righe, colonne) {
  const iTit = righe.findIndex(r => r && pianoTitolo(r[0]) === "n");
  if (iTit < 0) return [];
  const mappa = new Map(colonne.map(([k, l]) => [pianoTitolo(l), k]));
  const pos = righe[iTit].map(t => mappa.get(pianoTitolo(t)));
  const out = [];
  for (const r of righe.slice(iTit + 1)) {
    if (!r || r[0] === "" || r[0] === undefined) continue;
    const v = {};
    r.forEach((x, i) => { const k = pos[i]; if (k && !CALCOLATE.has(k)) v[k] = typeof x === "number" ? (k === "n" ? x : String(x)) : String(x ?? ""); });
    if (!Number.isFinite(+v.n)) continue;
    v.n = +v.n;
    out.push(v);
  }
  return out;
}
function leggiStazione(righe) {
  const st = {comeSiCompila: []};
  if (!righe?.length) return null;
  st.titolo = String(righe[0]?.[0] || ""); st.sottotitolo = String(righe[1]?.[0] || "");
  const campi = {"nominativo": "nominativo", "nome stazione": "nome", "operatore": "operatore", "qth": "qth", "locatore": "locatore", "associazione": "associazione", "aperto il": "aperto"};
  const liste = {"ricetrasmettitori": "ricetrasmettitori", "ricevitori": "ricevitori", "antenne montate": "antenne", "antenne da montare": "antenneDaMontare", "accessori": "accessori", "apparati ceduti": "ceduti"};
  let cur = null;
  for (const r of righe.slice(2)) {
    const a = String(r?.[0] ?? ""), b = String(r?.[1] ?? ""), k = pianoTitolo(a);
    if (campi[k]) { st[campi[k]] = b; cur = null; }
    else if (liste[k]) { cur = liste[k]; st[cur] = []; }
    else if (k === "come si compila") cur = "comeSiCompila";
    else if (!a && b && cur && cur !== "comeSiCompila") st[cur].push(b);
    else if (a && cur === "comeSiCompila" && !/^copia fatta dall/i.test(a)) st.comeSiCompila.push(a);
  }
  return st.nominativo ? st : null;
}
export function daFogliExcel(fogli) {
  const trova = nome => Object.entries(fogli).find(([k]) => pianoTitolo(k) === nome)?.[1];
  return {
    stazione: leggiStazione(trova("stazione")),
    qso: leggiFoglio(trova("log qso") || [], COLONNE_QSO),
    ascolti: leggiFoglio(trova("log ascolti") || [], COLONNE_ASCOLTI)
  };
}

// La stessa voce in due copie: stessa data, stessa ora, stesso corrispondente.
const chiaveVoce = (v, tipo) => [v.data, String(v.ora).replace(/\s/g, ""), piano(tipo === "qso" ? v.nominativo || v.qth : v.stazione).replace(/\s/g, "")].join("|");

// Unisce una copia letta da file a quello che c'è nel telefono: aggiunge solo le voci che mancano.
export function unisci(s, letto, {stazione = false} = {}) {
  const esito = {qso: 0, ascolti: 0, gia: 0};
  if (stazione && letto.stazione) s.stazione = letto.stazione;
  const nuove = [];
  for (const tipo of ["qso", "ascolti"]) {
    const ci = new Set(s[tipo].map(v => chiaveVoce(v, tipo)));
    const numeri = new Set(s[tipo].map(v => +v.n));
    for (const v of letto[tipo] || []) {
      const k = chiaveVoce(v, tipo);
      if (ci.has(k)) { esito.gia++; continue; }
      const nuova = {...v, id: nuovoId()};
      if (numeri.has(+nuova.n)) nuova.n = prossimoN(s[tipo]);
      s[tipo].push(nuova); nuove.push(nuova); ci.add(k); numeri.add(+nuova.n); esito[tipo]++;
    }
  }
  daCasa(s, nuove);
  return esito;
}

// ---------- ADIF (per QRZ, eQSL, LoTW e gli altri programmi) ----------
const BANDE_ADIF = {"2200 m": "2190m", "630 m": "630m", "160 m": "160m", "80 m": "80m", "60 m": "60m", "40 m": "40m", "30 m": "30m", "20 m": "20m",
  "17 m": "17m", "15 m": "15m", "12 m": "12m", "10 m": "10m", "6 m": "6m", "4 m": "4m", "2 m": "2m", "70 cm": "70cm", "23 cm": "23cm"};
const ascii = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[«»“”]/g, '"').replace(/[‘’]/g, "'")
  .replace(/[—–]/g, "-").replace(/[^\x20-\x7E]/g, "?").replace(/[<>]/g, " ").replace(/\s+/g, " ").trim();
const campo = (nome, valore) => { const v = ascii(valore); return v ? `<${nome}:${v.length}>${v} ` : ""; };
export function adif(s) {
  const st = s.stazione || {};
  let out = `Registro della Stazione Ottobre Rosso ${ascii(st.nominativo)}, esportato il ${dataUtc()} ${oraUtc()} UTC\n<ADIF_VER:5>3.1.4 <PROGRAMID:23>Stazione Ottobre Rosso <EOH>\n\n`;
  let scritti = 0, saltati = 0;
  for (const v of s.qso.slice().sort((a, b) => (+a.n || 0) - (+b.n || 0))) {
    const data = String(v.data).match(/^(\d{4})-(\d{2})-(\d{2})$/), ora = String(v.ora).match(/(\d{1,2})[:.](\d{2})/);
    const call = ascii(v.nominativo).toUpperCase().replace(/\s/g, "");
    if (!call || !data || !ora) { saltati++; continue; }
    const f = numero(v.freq), modo = String(v.modo || "").toUpperCase();
    const [m, sub] = modo === "USB" || modo === "LSB" ? ["SSB", modo] : [modo, ""];
    out += campo("CALL", call) + campo("QSO_DATE", data[1] + data[2] + data[3]) + campo("TIME_ON", ora[1].padStart(2, "0") + ora[2]) +
      (f > 0 && !/~/.test(v.freq) ? campo("FREQ", String(f)) : "") + campo("BAND", BANDE_ADIF[v.banda] || "") + campo("MODE", m) + campo("SUBMODE", sub) +
      campo("RST_SENT", v.rstInv) + campo("RST_RCVD", v.rstRic) + campo("NAME", v.nome) + campo("QTH", v.qth) +
      campo("GRIDSQUARE", locatoreValido(v.locatore) ? normaLocatore(v.locatore) : "") + campo("MY_GRIDSQUARE", locatoreValido(v.mioLoc) ? normaLocatore(v.mioLoc) : "") +
      campo("TX_PWR", numero(v.pot) > 0 ? String(numero(v.pot)) : "") + campo("MY_RIG", v.apparato) + campo("MY_ANTENNA", v.antenna) +
      campo("STATION_CALLSIGN", st.nominativo) + campo("OPERATOR", st.nominativo) + campo("COMMENT", v.via ? "Via " + v.via : "") + campo("NOTES", v.note) + "<EOR>\n";
    scritti++;
  }
  return {testo: out, scritti, saltati};
}

// Nome dei file di copia: «Log di Stazione Ottobre Rosso IU1XJQ 23-12-2026».
export function nomeCopia(s, est) {
  const d = new Date(), g = `${due(d.getDate())}-${due(d.getMonth() + 1)}-${d.getFullYear()}`;
  return `Log di Stazione Ottobre Rosso ${s.stazione?.nominativo || ""} ${g}.${est}`.replace(/\s+/g, " ");
}

// Nome corto di un apparato o di un'antenna dalla scheda di stazione (che contiene anche le note):
// «Quansheng UV-K5 — UVK5-04 «Bravo», 2024, …» → «Quansheng UV-K5 — UVK5-04 «Bravo»»;
// «Discone piccolo con base magnetica — ricezione a larga banda, …» → «Discone piccolo con base magnetica».
export const breveApparato = x => String(x || "").split(/[,;]/)[0].split(/\.\s/)[0].trim();
export const breveAntenna = x => String(x || "").split(" — ")[0].split(/\.\s/)[0].trim();
