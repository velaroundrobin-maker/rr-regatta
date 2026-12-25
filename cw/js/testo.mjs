// Corso CW · confronti fra quello che è stato trasmesso e quello che è stato scritto o battuto.
import {confronta} from "../../radio/js/esercizio.mjs";
// Una sola forma per i segni di procedura: <AR> e + diventano AR, <BT> e = diventano BT, ( diventa KN.
export const canone = t => String(t ?? "").toUpperCase().replace(/<([A-Z]+)>/g, "$1").replace(/\+/g, " AR ").replace(/=/g, " BT ").replace(/\(/g, " KN ")
  .replace(/·/g, "").replace(/\s+/g, " ").trim();
export const attaccato = t => canone(t).replace(/\s+/g, "");
// spazi: false → contano solo le lettere (chi batte a mano fa pause lunghe).
export function valuta(atteso, scritto, {spazi = true} = {}) {
  const f = spazi ? canone : attaccato;
  const r = confronta(f(atteso), f(scritto));
  const inPiu = r.passi.filter(p => p.tipo === "in più" && p.scritto !== " ").length;
  return {...r, percento: r.lettere ? Math.max(0, Math.round(100 * (r.giuste - inPiu) / r.lettere)) : 0};
}
// Il testo contiene il nominativo, anche con una lettera sbagliata? 2 = esatto, 1 = quasi, 0 = no.
export function trova(testo, parola) {
  const t = attaccato(testo), p = attaccato(parola);
  if (!p) return 0;
  if (t.includes(p)) return 2;
  if (p.length < 4) return 0;
  let prima = Array(t.length + 1).fill(0);
  for (let i = 1; i <= p.length; i++) {
    const ora = [i];
    for (let j = 1; j <= t.length; j++) ora[j] = Math.min(prima[j] + 1, ora[j - 1] + 1, prima[j - 1] + (p[i - 1] === t[j - 1] ? 0 : 1));
    prima = ora;
  }
  return Math.min(...prima) <= 1 ? 1 : 0;
}
