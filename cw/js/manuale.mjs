// Corso CW · gli esercizi del manuale di Amorati (pagine 21-38 del libro): stessi numeri, stesse lettere nello stesso ordine, stessa misura,
// otto righe da sei gruppi di cinque, cioè 240 segni come il dettato d'esame di allora.
// I gruppi non sono copiati: li compone l'app con la stessa ricetta, ogni volta diversi. Il libro stesso avverte che un nastro sempre uguale
// si finisce per impararlo a memoria, e allora non serve più.
const PASSI = ["AN", "R", "V", "C", "F", "D", "Z", "L", "L", "L", "S", "S", "S", "EI", "EI", "TMO", "TMO", "J", "K", "W", "X", "B", "Y", "U", "G", "P", "Q", "Q", "H"];
const VOCALI = "AEIOU", LETTERE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", CIFRE = "1234567890";
const unici = s => [...new Set(s)].join("");
const lettere = (n, nuove, nota) => ({n, titolo: n === 1 ? "A N" : PASSI[n - 2] === nuove ? `Ancora ${[...nuove].join(" ")}` : `Arriva ${[...nuove].join(" ")}`, nuove, tutte: unici(PASSI.slice(0, n).join("")), righe: 8, nota});
const NOTE = {1: "Si comincia da qui, A e N, una il rovescio dell'altra. Cantale mentre le senti.", 8: "Tre esercizi sulla L, che è lunga e imbrogliona: ti-tà-ti-ti.", 11: "Tre anche sulla S. Tre punti, tren-ta-tré.", 14: "Finalmente due facili, E e I. Così facili che scappano via.", 16: "Tre lettere di sole linee: T, M e O. Con queste, in mezzo ai gruppi, comincia a spuntare qualche parola.", 27: "Due esercizi sulla Q, che è lunga: tà-tà-ti-tà.", 29: "Con la H le lettere sono finite."};
export const ESERCIZI = [
  ...PASSI.map((p, i) => lettere(i + 1, p, NOTE[i + 1] ?? "")),
  {n: 30, titolo: "I numeri", nuove: "", tutte: CIFRE, righe: 8, nota: "Tutti e dieci insieme. Sono lunghi: lasciali finire."},
  {n: 31, titolo: "Lettere straniere", nuove: "KWYJX", tutte: LETTERE, righe: 8, nota: "K W Y J X: in italiano non si usano quasi mai, nei nominativi spesso."},
  {n: 32, titolo: "Ancora lettere straniere", nuove: "KWYJX", tutte: LETTERE, righe: 8, nota: "Un altro giro, che uno non basta."},
  ...[33, 34, 35, 36].map(n => ({n, titolo: "Tutto l'alfabeto", nuove: "", tutte: LETTERE + CIFRE, righe: 8, nota: "Gruppi che somigliano a parole, e ogni tanto un gruppo di numeri. Attento: somigliano e basta. Chi tira a indovinare qui sbaglia."})),
  {n: 37, titolo: "Simili: 1 J W A, H S I 5", parenti: ["1JXWAOM", "HSI5UV"], tutte: "1JXWAOMHSI5UV", righe: 5, nota: "Due gruppi che si confondono: l'1 con J, W e X, il 5 con H, S e I."},
  {n: 38, titolo: "Simili: 3 W, 6 B D H", parenti: ["3WDRLV", "6BDHSX"], tutte: "3WDRLV6BHSX", righe: 5, nota: "Il 3 si confonde con la W, il 6 con la B e la D."},
  {n: 39, titolo: "Simili: H V 4, 8 L Z", parenti: ["HV45US", "8LZDH"], tutte: "HV45US8LZD", righe: 5, nota: "Il 4 si confonde con la V e la H, l'8 con la Z e la L."},
  {n: 40, titolo: "Un po' di punti: E I S H 5", parenti: ["EISH5", "EISH5"], tutte: "EISH5", righe: 8, nota: "Uno, due, tre, quattro, cinque punti. Un trucco: per la S di' «tren-ta-tré», per la H «ot-tan-ta-tré», per il 5 «cen-to-ven-ti-tré». Una sillaba per punto."},
  {n: 41, titolo: "I dettati", nuove: "", tutte: LETTERE + CIFRE, righe: 8, nota: "Dal 41 al 72 il libro va avanti così, trentadue dettati di fila: lettere a caso e qualche gruppo di numeri. Qui ne trovi uno nuovo ogni volta."}
];
export const esercizioLibro = n => ESERCIZI.find(e => e.n === +n);
// Quarantotto gruppi di cinque (trenta nelle parentele), una riga per volta.
export function gruppi(n, rnd = Math.random) {
  const e = esercizioLibro(n), uno = s => s[Math.floor(rnd() * s.length)], fuori = [], quanti = e.righe * 6;
  const cinque = f => { let g = ""; while (g.length < 5) { const c = f(g.length); if (g.length > 1 && g.endsWith(c + c)) continue; g += c; } return g; };
  const nuova = () => e.nuove && rnd() < (e.nuove.length > 2 ? 0.45 : 0.36), una = alfabeto => nuova() ? uno(e.nuove) : uno(alfabeto);
  const voc = [...VOCALI].filter(c => e.tutte.includes(c)).join(""), con = [...e.tutte].filter(c => /[A-Z]/.test(c) && !VOCALI.includes(c)).join("");
  // Un gruppo che si lascia pronunciare: vocali e consonanti alternate, con una doppia o due consonanti vicine ogni tanto.
  const quasiParola = () => { const forma = uno(["CVCVC", "VCVCV", "CVCCV", "CVVCV", "VCCVC", "CVCVV"]); return cinque(i => { for (let k = 0; k < 9; k++) { const c = una(e.tutte); if (/[A-Z]/.test(c) && VOCALI.includes(c) === (forma[i] === "V")) return c; } return uno(forma[i] === "V" ? voc : con); }); };
  const numeri = () => cinque(() => uno(CIFRE)), aCaso = () => cinque(() => una(e.tutte.replace(/\d/g, "") || e.tutte));
  while (fuori.length < quanti) {
    if (/SOS/.test(fuori.at(-1) ?? "")) fuori.pop(); // l'SOS non si batte mai per esercizio
    const i = fuori.length;
    if (e.parenti) fuori.push(cinque(() => uno(e.parenti[i % 6 < 3 ? 0 : 1])));
    else if (n === 30) fuori.push(i === 0 ? "12345" : numeri());
    else if (n === 1) fuori.push(["AAAAA", "NNNNN", "ANANA"][i] ?? aCaso());
    else if (n < 30) fuori.push(i === 0 && PASSI[n - 2] !== e.nuove && e.nuove.length === 1 ? e.nuove.repeat(5) : n >= 16 && rnd() < 0.45 || n >= 14 && rnd() < 0.3 ? quasiParola() : aCaso());
    else if (n < 33) fuori.push(rnd() < 0.7 ? quasiParola() : aCaso());
    else if (n < 37) fuori.push(rnd() < 0.09 ? numeri() : rnd() < 0.65 ? quasiParola() : aCaso());
    else fuori.push(rnd() < 0.07 ? numeri() : aCaso());
  }
  return fuori.map(g => g.replace(/SOS/g, "SOR"));
}
// La lettera cantata, come nel manuale: A = ti-tà. Riceve punti e linee.
export const canto = codice => [...codice].map(x => x === "." ? "ti" : "tà").join("-");
