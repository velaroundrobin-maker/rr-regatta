// Corso CW · velocità e toni che si usano davvero in radio. REGOLA DEL PRESIDENTE (28/12/2026): si possono sempre cambiare,
// ma l'app suggerisce quelli reali e dice quando ci si allontana.
// Fonti: FOC, Guide to Morse Code Proficiency (quasi tutti fra 15 e 25 parole al minuto, in gara fra 20 e 35);
// ARI Ancona, Educational CW Resources (principianti da 5 a 10; con il tasto verticale circa 15, pochi arrivano a 20 o 25; suoni da imparare ad almeno 15);
// N0HFF, cap. 14 (toni più usati da 500 Hz in su, alcuni 300 o 400); manuali Icom (da 300 a 900 Hz, di serie 600) e Yaesu FT-817 (da 300 a 1000, di serie 700).
// REGOLA DEL PRESIDENTE (31/12/2026): il tono è già impostato su quello che si usa di solito, con i toni reali a portata di dito (usati) e la regolazione fine per chi vuole.
// fasce: [fino a, che cosa vuol dire, si usa davvero?]
export const VALORI = {
  ppm: {min: 5, max: 40, consigliato: 20, fasce: [[9, "Velocità molto bassa: non è adatta a imparare i suoni, perché porta a contare punti e linee.", false], [14, "Velocità bassa: per imparare i suoni delle lettere conviene almeno 15.", false], [25, "Velocità reale: la maggior parte dei collegamenti avviene fra 15 e 25 parole al minuto.", true], [35, "Velocità reale, usata dagli operatori esperti.", true], [99, "Velocità usata da pochi operatori molto esperti.", false]]},
  tono: {min: 300, max: 1000, consigliato: 700, usati: [500, 600, 700, 800], fasce: [[390, "Nota molto grave: con l'altoparlante del telefono si sente poco, servono le cuffie.", false], [490, "Nota grave, poco usata.", false], [800, "Nota reale: le radio sono regolate in fabbrica su 600 o 700 Hz.", true], [9999, "Nota acuta: è usata, ma meno delle altre.", false]]},
  ppmTasto: {min: 5, max: 30, consigliato: 10, fasce: [[9, "Velocità adatta a chi comincia.", true], [15, "Velocità normale con un tasto verticale.", true], [25, "Velocità che pochi raggiungono con un tasto verticale.", false], [99, "Velocità da tasto elettronico, non da tasto verticale.", false]]},
  eff: {min: 4, max: 40, consigliato: 8}
};
export const fascia = (k, v) => { const f = VALORI[k]?.fasce?.find(x => v <= x[0]); return f ? {testo: f[1], reale: f[2]} : null; };
export const nei = (k, v) => Math.min(VALORI[k].max, Math.max(VALORI[k].min, v));
