// Corso CW · giudizio sulla mano: confronta le durate battute con quelle giuste (linea 3, lettera 3, parola 7).
import {inMorse} from "../../radio/js/morse.mjs";
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
const scarto = a => { const m = med(a); return a.length && m ? med(a.map(x => Math.abs(x - m))) / m : 0; };
// segni: durate dei toni in ms; pause: durate fra un tono e il successivo (una in meno). Null se i segni non sono quelli del testo.
export function giudica(testo, segni, pause) {
  const lettere = inMorse(testo).filter(x => !x.spazio), el = [...lettere.map(l => l.codice).join("")];
  if (el.length < 4 || el.length !== segni.length || pause.length < segni.length - 1) return null;
  const punti = [], linee = [], dentro = [], fra = [];
  let k = 0;
  for (const l of lettere) for (let i = 0; i < l.codice.length; i++, k++) {
    (el[k] === "." ? punti : linee).push(segni[k]);
    if (k < segni.length - 1) (i < l.codice.length - 1 ? dentro : fra).push(pause[k]);
  }
  const punto = punti.length ? med(punti) : med(linee) / 3;
  const r = {ppm: Math.round(1200 / punto), linea: linee.length && punti.length ? med(linee) / punto : null, dentro: dentro.length ? med(dentro) / punto : null, fra: fra.length ? med(fra) / punto : null,
    regolare: Math.max(scarto(punti), scarto(linee)), consigli: []};
  if (r.linea && r.linea < 2.3) r.consigli.push("Le linee sono corte: tienile giù tre volte un punto.");
  if (r.linea && r.linea > 4.2) r.consigli.push("Le linee sono lunghe: bastano tre punti.");
  if (r.dentro && r.dentro > 1.9) r.consigli.push("Dentro la lettera le pause sono larghe: la lettera deve essere un suono unico.");
  if (r.fra && r.fra < 2.2) r.consigli.push("Le lettere sono troppo attaccate: lascia un respiro fra una e l'altra.");
  if (r.regolare > 0.25) r.consigli.push("Le durate cambiano molto: vai più piano e cerca lo stesso ritmo.");
  if (!r.consigli.length) r.consigli.push("Bel ritmo: durate e pause sono giuste.");
  return r;
}
