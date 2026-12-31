// Corso CW · gli esercizi del manuale di Amorati (pagine 21-38 del libro): stessi numeri, stesse lettere nello stesso ordine, stessa misura,
// otto righe da sei gruppi di cinque, cioè 240 segni come il dettato d'esame di allora.
// I gruppi li compone l'app, ogni volta diversi: un dettato sempre uguale si impara a memoria.
const PASSI = ["AN", "R", "V", "C", "F", "D", "Z", "L", "L", "L", "S", "S", "S", "EI", "EI", "TMO", "TMO", "J", "K", "W", "X", "B", "Y", "U", "G", "P", "Q", "Q", "H"];
const VOCALI = "AEIOU", LETTERE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", CIFRE = "1234567890";
const unici = s => [...new Set(s)].join("");
const lettere = (n, nuove, nota) => ({n, titolo: n === 1 ? "A N" : PASSI[n - 2] === nuove ? `Ancora ${[...nuove].join(" ")}` : `${nuove.length > 1 ? "Nuove lettere" : "Nuova lettera"}: ${[...nuove].join(" ")}`, nuove, tutte: unici(PASSI.slice(0, n).join("")), righe: 8, nota});
const NOTE = {1: "Si comincia con A e N, che hanno gli stessi segni in ordine inverso. Ripetile a voce mentre le ascolti.", 8: "La L ha quattro segni: «ti-tà-ti-ti». Gli esercizi 8, 9 e 10 sono dedicati a questa lettera.", 11: "La S sono tre punti. Gli esercizi 11, 12 e 13 sono dedicati a questa lettera.", 14: "E e I sono le lettere più brevi: un punto e due punti.", 16: "T, M e O sono formate solo da linee: una, due e tre.", 27: "La Q è «tà-tà-ti-tà». Gli esercizi 27 e 28 sono dedicati a questa lettera.", 29: "Con la H l'alfabeto è completo."};
export const ESERCIZI = [
  ...PASSI.map((p, i) => lettere(i + 1, p, NOTE[i + 1] ?? "")),
  {n: 30, titolo: "I numeri", nuove: "", tutte: CIFRE, righe: 8, nota: "Le dieci cifre insieme. Hanno tutte cinque segni: aspetta la fine di ognuna."},
  {n: 31, titolo: "Le lettere K W Y J X", nuove: "KWYJX", tutte: LETTERE, righe: 8, nota: "K, W, Y, J e X sono rare in italiano ma frequenti nei nominativi."},
  {n: 32, titolo: "Ancora K W Y J X", nuove: "KWYJX", tutte: LETTERE, righe: 8, nota: "Un secondo esercizio sulle stesse cinque lettere."},
  ...[33, 34, 35, 36].map(n => ({n, titolo: "Tutto l'alfabeto", nuove: "", tutte: LETTERE + CIFRE, righe: 8, nota: "Gruppi che somigliano a parole, alternati a gruppi di cifre. Non sono parole vere: scrivi quello che senti, senza cercare di indovinare."})),
  {n: 37, titolo: "Simili: 1 J W A, H S I 5", parenti: ["1JXWAOM", "HSI5UV"], tutte: "1JXWAOMHSI5UV", righe: 5, nota: "Segni che si confondono: l'1 con J, W e X; il 5 con H, S e I."},
  {n: 38, titolo: "Simili: 3 W, 6 B D H", parenti: ["3WDRLV", "6BDHSX"], tutte: "3WDRLV6BHSX", righe: 5, nota: "Segni che si confondono: il 3 con la W, il 6 con la B e la D."},
  {n: 39, titolo: "Simili: H V 4, 8 L Z", parenti: ["HV45US", "8LZDH"], tutte: "HV45US8LZD", righe: 5, nota: "Segni che si confondono: il 4 con la V e la H, l'8 con la Z e la L."},
  {n: 40, titolo: "Solo punti: E I S H 5", parenti: ["EISH5", "EISH5"], tutte: "EISH5", righe: 8, nota: "Segni formati solo da punti: E, I, S, H e 5. Per contarli puoi ripetere mentalmente «tren-ta-tré» per la S, «ot-tan-ta-tré» per la H e «cen-to-ven-ti-tré» per il 5: una sillaba per punto."},
  {n: 41, titolo: "I dettati", nuove: "", tutte: LETTERE + CIFRE, righe: 8, nota: "Gli esercizi dal 41 al 72 sono dettati di lettere, con alcuni gruppi di cifre. Ogni volta il dettato è diverso."}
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
