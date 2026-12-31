// Corso CW · giudizio sulla mano: confronta le durate battute con quelle giuste (linea 3, lettera 3, parola 7).
import {inMorse, decodificaCodice} from "../../radio/js/morse.mjs";
import {canone, attaccato} from "./testo.mjs";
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
  if (r.linea && r.linea < 2.3) r.consigli.push("Le linee sono corte: devono durare quanto tre punti.");
  if (r.linea && r.linea > 4.2) r.consigli.push("Le linee sono lunghe: devono durare quanto tre punti.");
  if (r.dentro && r.dentro > 1.9) r.consigli.push("Le pause all'interno delle lettere sono troppo lunghe: i segni di una lettera vanno trasmessi uniti.");
  if (r.fra && r.fra < 2.2) r.consigli.push("Le lettere sono troppo vicine: lascia una pausa più lunga fra l'una e l'altra.");
  if (r.regolare > 0.25) r.consigli.push("La durata dei segni non è costante: rallenta e mantieni un ritmo regolare.");
  if (!r.consigli.length) r.consigli.push("Ritmo corretto: durate e pause sono regolari.");
  return r;
}

const VELOCITA = Array.from({length: 15}, (_, i) => 1200 / (4 * 1.15 ** i)), STACCHI = [2, 1.6, 2.6];
// Legge i tempi battuti sapendo che cosa si doveva battere. Da sole, una E lenta e una T veloce durano uguale: si prova
// ogni velocità da 4 a 28 parole al minuto e si tiene la lettura che va più avanti d'accordo con il testo.
// Chi sbaglia resta sbagliato: nessuna velocità trasforma una N in una A.
// segni: durate dei toni; pause: durata del silenzio dopo ogni tono. → {testo, resto}: resto è la lettera non ancora finita.
export function leggiBattuto(atteso, segni, pause) {
  const meta = canone(atteso), attese = attaccato(meta), spazioDopo = new Set(); let n = 0; for (const c of meta) if (c === " ") spazioDopo.add(n); else n++;
  let meglio = {testo: "", resto: "", voto: -1e9};
  for (const u of VELOCITA) for (const g of STACCHI) {
    let testo = "", resto = "", lette = "", uguali = true;
    for (let i = 0; i < segni.length; i++) {
      resto += segni[i] >= 2 * u ? "-" : "."; if (!(pause[i] >= g * u)) continue;
      const c = decodificaCodice(resto) ?? "#"; resto = ""; testo += c; lette += attaccato(c); uguali &&= attese.startsWith(lette);
      if (uguali ? spazioDopo.has(lette.length) : pause[i] >= 5.5 * u) testo += " ";
    }
    let k = 0; while (k < lette.length && lette[k] === attese[k]) k++;
    const aperta = inMorse(attese.slice(k))[0]?.codice ?? "", voto = k - (lette.length - k) * 0.5 + (resto && k === lette.length ? aperta.startsWith(resto) ? 0.3 : -0.1 : 0);
    if (voto > meglio.voto) meglio = {testo, resto, voto};
  }
  return meglio;
}

// Una lettera sola, sapendo quale doveva essere. punto: la durata del punto di chi batte, in ms.
// Di regola è una linea quello che dura quasi due punti (la metà giusta fra uno e tre). Se la lettera ha sia punti sia linee conta il confronto fra loro:
// così vale anche la mano molto lenta o molto veloce. → {ok, battuto, punto}: punto è la durata aggiornata.
export const SOGLIA = 1.8;
export function leggiLettera(codice, segni, punto) {
  const battuto = segni.map(d => d >= SOGLIA * punto ? "-" : ".").join(""), di = x => segni.filter((_, i) => codice[i] === x); let ok = battuto === codice;
  if (!ok && segni.length === codice.length && codice.includes(".") && codice.includes("-")) ok = Math.min(...di("-")) >= 1.6 * Math.max(...di("."));
  let nuovo = punto; if (ok) { const stime = [codice.includes(".") && med(di(".")), codice.includes("-") && med(di("-")) / 3].filter(Boolean); nuovo = 0.75 * punto + 0.25 * stime.reduce((a, b) => a + b, 0) / stime.length; }
  return {ok, battuto: ok ? codice : battuto, punto: nuovo};
}

// Scaldare la mano: una riga di punti o di linee. Dice se sono uguali, se gli ultimi scappano, se le linee sono lunghe tre punti.
export function giudicaRiga(d, punto = 0) {
  const media = a => a.reduce((x, y) => x + y, 0) / a.length, m = media(d), scarto = Math.sqrt(media(d.map(x => (x - m) ** 2))) / m, coda = media(d.slice(-3)) / media(d.slice(0, 3)), consigli = [];
  if (coda < 0.78) consigli.push("Gli ultimi sono più corti dei primi: tieni lo stesso ritmo fino in fondo."); else if (coda > 1.28) consigli.push("Gli ultimi sono più lunghi dei primi: tieni lo stesso ritmo fino in fondo.");
  else if (scarto > 0.22) consigli.push("Non sono tutti uguali: vai più piano.");
  const linea = punto ? m / punto : 0; if (linea && linea < 2.3) consigli.push("Le linee sono corte: ognuna vale tre punti."); else if (linea > 4.2) consigli.push("Le linee sono troppo lunghe: rilasciale prima.");
  return {media: m, scarto, coda, linea, bene: !consigli.length, consigli};
}
