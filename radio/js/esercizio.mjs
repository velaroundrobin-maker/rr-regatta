// RR Radio · esercizi di CW: ascolto (metodo Koch) e confronto fra testo atteso e testo battuto.

// Ordine di Koch: si comincia con due lettere e se ne aggiunge una quando si arriva al 90%.
export const KOCH = "KMRSUAPTLOWI.NJEF0Y,VG5/Q9ZH38B?427C1D6X";
export const FRASI = [
  "CQ CQ DE IU1XJQ K", "TUTTO BENE A BORDO", "QRX 60 MIN", "POS 3850N 02042E", "73 <SK>",
  "VENTO NW 15 NODI", "MARE MOSSO", "ARRIVATI A ITACA", "PARTIAMO DOMANI 0700", "QTH LEFKADA",
  "SOS", "TEST TEST DE IU1XJQ", "RST 599", "NOME MARCO", "GRAZIE 73"
];

export function casuale(seme = Date.now()) {
  let s = (seme >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// Gruppo di esercizio: lettere scelte fra le prime «livello» di Koch, con la più nuova più frequente.
export function gruppo(livello, lunghezza = 5, rnd = Math.random) {
  const n = Math.max(2, Math.min(KOCH.length, livello));
  const set = KOCH.slice(0, n);
  let g = "";
  for (let i = 0; i < lunghezza; i++) g += rnd() < 0.3 ? set[n - 1] : set[Math.floor(rnd() * n)];
  return g;
}

// Confronto lettera per lettera (distanza di modifica): dice cosa è giusto, sbagliato, mancante o in più.
export function confronta(atteso, scritto) {
  const a = [...atteso.replace(/\s+/g, " ").trim()], b = [...scritto.replace(/\s+/g, " ").trim().toUpperCase()];
  const n = a.length, m = b.length;
  const D = Array.from({length: n + 1}, (_, i) => Array.from({length: m + 1}, (_, j) => i === 0 ? j : j === 0 ? i : 0));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const passi = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      passi.unshift({atteso: a[i - 1], scritto: b[j - 1], tipo: a[i - 1] === b[j - 1] ? "giusto" : "sbagliato"}); i--; j--;
    } else if (i > 0 && D[i][j] === D[i - 1][j] + 1) { passi.unshift({atteso: a[i - 1], scritto: "", tipo: "mancante"}); i--; }
    else { passi.unshift({atteso: "", scritto: b[j - 1], tipo: "in più"}); j--; }
  }
  const lettere = a.filter(c => c !== " ").length;
  const giuste = passi.filter(p => p.tipo === "giusto" && p.atteso !== " ").length;
  return {passi, giuste, lettere, percento: lettere ? Math.round(100 * giuste / lettere) : 0};
}
