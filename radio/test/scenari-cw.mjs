// Scenari del banco di prova del CW: macchina perfetta e mano umana, con il canale radio.
import {eventiCw, audioCw, stanza} from "../js/simula.mjs";
import {confronta} from "../js/esercizio.mjs";
import {normalizza} from "../js/morse.mjs";

export const TESTO = "CQ CQ DE IU1XJQ IU1XJQ K = IU1XJQ DE SV8ABC GM OM TNX FER CALL UR RST 579 579 QTH LEFKADA = " +
  "POS 3850N 02042E TUTTO BENE A BORDO VENTO NW 15 NODI MARE MOSSO QRX 60 MIN 73 <SK>";

const base = {ampiezza: 0.5, rumore: 0.3};
export const SCENARI = [
  // macchina
  {nome: "macchina 5 ppm", ev: {ppm: 5}, can: base},
  {nome: "macchina 12 ppm", ev: {ppm: 12}, can: base},
  {nome: "macchina 20 ppm", ev: {ppm: 20}, can: base},
  {nome: "macchina 30 ppm", ev: {ppm: 30}, can: base},
  {nome: "macchina 40 ppm", ev: {ppm: 40}, can: base},
  {nome: "Farnsworth 18/8", ev: {ppm: 18, ppmEffettiva: 8}, can: base},
  {nome: "Farnsworth 20/5", ev: {ppm: 20, ppmEffettiva: 5}, can: base},
  // mano umana
  {nome: "mano esperta 20 ppm", ev: {ppm: 20, irregolarita: 0.15, rapportoLinea: 3.3}, can: base},
  {nome: "mano media 14 ppm", ev: {ppm: 14, irregolarita: 0.25, rapportoLinea: 2.6, pausaLettera: 1.4, pausaParola: 1.3}, can: base},
  {nome: "linee corte (1:2,3)", ev: {ppm: 16, irregolarita: 0.2, rapportoLinea: 2.3}, can: base},
  {nome: "linee lunghe (1:4,5)", ev: {ppm: 16, irregolarita: 0.2, rapportoLinea: 4.5}, can: base},
  {nome: "segni pesanti (peso 30%)", ev: {ppm: 18, irregolarita: 0.15, peso: 0.3}, can: base},
  {nome: "principiante 6 ppm", ev: {ppm: 6, irregolarita: 0.3, rapportoLinea: 2.8, pausaLettera: 2.5, pausaParola: 2, esitazioni: 0.2}, can: base},
  {nome: "principiante lettera per lettera", ev: {ppm: 8, irregolarita: 0.3, pausaLettera: 6, pausaParola: 6, esitazioni: 0.3}, can: base},
  {nome: "esitazioni dentro la lettera", ev: {ppm: 12, irregolarita: 0.2, esitazioniInterne: 0.04}, can: base},
  {nome: "accelera del 60%", ev: {ppm: 10, irregolarita: 0.15, derivaVelocita: 0.6}, can: base},
  {nome: "rallenta della metà", ev: {ppm: 22, irregolarita: 0.15, derivaVelocita: -0.5}, can: base},
  // canale
  {nome: "segnale debole (0 dB su 2,5 kHz)", ev: {ppm: 15, irregolarita: 0.1}, can: {ampiezza: 0.5, rumore: 0.95}},
  {nome: "evanescenza 15 dB", ev: {ppm: 15, irregolarita: 0.1}, can: {...base, qsbDb: 15, qsbPeriodo: 6}},
  {nome: "deriva del tono 60 Hz", ev: {ppm: 15, irregolarita: 0.1}, can: {...base, derivaTono: 60}},
  {nome: "dall'altoparlante: eco corta, mano 18 ppm", ev: {ppm: 18, irregolarita: 0.2, rapportoLinea: 3.3, pausaLettera: 1.3}, can: {rumore: 0}, stanza: {eco: 0.4, coda: 0.06}},
  {nome: "dall'altoparlante: eco lunga e volume automatico, mano 13 ppm", ev: {ppm: 13, irregolarita: 0.25, pausaLettera: 1.6, pausaParola: 1.4}, can: {rumore: 0}, stanza: {eco: 0.6, coda: 0.15, agc: true}},
  {nome: "registrata in stazione: rumore della banda fra i segni, mano 13 ppm", ev: {ppm: 13, irregolarita: 0.25, rapportoLinea: 3.3}, can: {ampiezza: 0.5, rumore: 0, f: 550, ricevitore: {ampiezza: 0.3, muto: 0.12, banda: 200}}},
  {nome: "altra stazione a 150 Hz, -6 dB", ev: {ppm: 15, irregolarita: 0.1}, can: {...base, disturbo: {f: 850, ampiezza: 0.25, eventi: eventiCw("TEST TEST DE IZ1ZZZ ".repeat(8), {ppm: 22, seme: 9})}}},
];

export function prova(sc, decodifica, fs = 48000) {
  const ev = eventiCw(TESTO, {seme: 11, ...sc.ev});
  let audio = audioCw(ev, {fs, ...sc.can});
  if (sc.stanza) audio = stanza(audio, {fs, ...sc.stanza});
  const letto = decodifica(audio, fs);
  const atteso = normalizza(TESTO).replace(/<SK>/, "<SK>");
  const l = confronta(atteso.replace(/\s/g, ""), letto.replace(/\s/g, ""));
  // Parole: quante parole attese compaiono uguali, nello stesso ordine (spazi giusti).
  const pa = atteso.split(" "), pl = letto.trim().split(/\s+/);
  let j = 0, giuste = 0;
  for (const w of pa) { const k = pl.indexOf(w, j); if (k >= 0 && k - j <= 2) { giuste++; j = k + 1; } }
  return {lettere: l.percento, parole: Math.round(100 * giuste / pa.length), letto};
}
