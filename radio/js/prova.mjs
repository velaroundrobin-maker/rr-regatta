// Prova senza radio: genera un segnale e lo passa al decodificatore come se arrivasse dal microfono.
import {generaCw} from "./morse.mjs?v=0.1";
import {generaRtty, aggiungiRumore} from "./rtty.mjs?v=0.1";
export function avvia(tipo, {preparaDecodificatori, elaboraBlocco, mostraScheda}) {
  const fs = 48000;
  preparaDecodificatori(fs);
  const s = tipo === "rtty"
    ? aggiungiRumore(generaRtty("RYRYRY CQ DE DDK9 WETTERBERICHT GALE WARNING 1234 ".repeat(4), {fs, inverso: true}), 0.3, 2)
    : aggiungiRumore(generaCw("CQ CQ DE IU1XJQ POS 3850N 02042E TUTTO BENE 73 ".repeat(3), {fs, f: 650, ppm: 14, irregolarita: 0.2}), 0.25, 2);
  mostraScheda(tipo === "rtty" ? "rtty" : "cw");
  let i = 0;
  const passo = () => {
    const fine = Math.min(s.length, i + fs * 0.5);
    for (; i < fine; i = Math.min(fine, i + 2048)) elaboraBlocco(s.subarray(i, Math.min(fine, i + 2048)));
    if (i < s.length) setTimeout(passo, 20); else document.body.dataset.prova = "finita";
  };
  passo();
}
