// Prove senza radio (servono alle verifiche): ?prova=cw, ?prova=rtty, ?prova=tx.
import {inMorse, tempi, nuovoDecodificatoreCw, applica} from "./morse.mjs?v=0.3.0";
import {eventiCw, audioCw} from "./simula.mjs?v=0.3.0";
import {generaRtty, aggiungiRumore} from "./rtty.mjs?v=0.3.0";
import {pianifica} from "./suono.mjs?v=0.3.0";

export async function avvia(tipo, {preparaDecodificatori, elaboraBlocco, mostraScheda}) {
  const fs = 48000;
  if (tipo === "tx") {
    // Il messaggio di TRASMETTI suonato dal telefono (stesso codice del pulsante SUONA), registrato
    // senza altoparlante e riletto dal decodificatore.
    const testo = document.getElementById("tx-testo").value || "CQ CQ DE IU1XJQ K";
    const ppm = +document.getElementById("tx-ppm").value;
    const seq = tempi(inMorse(testo), ppm);
    const durata = seq.reduce((a, x) => a + x.durata, 0) + 2;
    const off = new OfflineAudioContext(1, Math.ceil(durata * fs), fs);
    pianifica(off, seq, 0.8, {f: 700, volume: 0.9});
    const audio = (await off.startRendering()).getChannelData(0);
    const d = nuovoDecodificatoreCw(fs);
    let t = "";
    for (let i = 0; i < audio.length; i += 2048) t = applica(t, d.elabora(audio.subarray(i, i + 2048)));
    document.body.dataset.letto = t.trim();
    document.body.dataset.prova = "finita";
    return;
  }
  preparaDecodificatori(fs);
  const s = tipo === "rtty"
    ? aggiungiRumore(generaRtty("RYRYRY CQ DE DDK9 WETTERBERICHT GALE WARNING 1234 ".repeat(4), {fs, inverso: true}), 0.3, 2)
    : audioCw(eventiCw("CQ CQ DE IU1XJQ POS 3850N 02042E TUTTO BENE 73 ".repeat(3), {ppm: 14, irregolarita: 0.25, rapportoLinea: 2.7, pausaLettera: 1.4}), {fs, f: 650, rumore: 0.3, qsbDb: 10});
  mostraScheda(tipo === "rtty" ? "rtty" : "cw");
  let i = 0;
  const passo = () => {
    const fine = Math.min(s.length, i + fs * 0.5);
    for (; i < fine; i = Math.min(fine, i + 2048)) elaboraBlocco(s.subarray(i, Math.min(fine, i + 2048)));
    if (i < s.length) setTimeout(passo, 20); else document.body.dataset.prova = "finita";
  };
  passo();
}
