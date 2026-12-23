// Stazione Ottobre Rosso (già RR Radio) · Round Robin Labs: registro di stazione, decodifica ed esercizi CW, codici; senza internet.
import {nuovoDecimatore, nuovoSpettro, mediana} from "./dsp.mjs?v=0.5.2";
import {nuovoRtty} from "./rtty.mjs?v=0.5.2";
import {MORSE, inMorse, tempi, durataTotale, nuovoDecodificatoreCw, nuovoInterprete, normalizza, nonTrasmissibili} from "./morse.mjs?v=0.5.2";
import {KOCH, FRASI, gruppo, confronta} from "./esercizio.mjs?v=0.5.2";
import {pianifica, tonoFisso} from "./suono.mjs?v=0.5.2";
import {montaCodici} from "./vista-codici.mjs?v=0.5.2";
import {apri as apriArchivio, st as statoRegistro, seMemoriaPiena} from "./archivio.mjs?v=0.5.2";
import {montaRegistro, montaPosizione} from "./vista-registro.mjs?v=0.5.2";
import {montaStazione} from "./vista-stazione.mjs?v=0.5.2";
import {montaGuide} from "./vista-guide.mjs?v=0.5.2";

const VERSIONE = "0.5.2";
const $ = id => document.getElementById(id);
const CHIAVE = "rr-radio-impostazioni";
const FMIN = 200, FMAX = 3000;

// ---------- impostazioni salvate sul telefono ----------
const imp = Object.assign({
  scheda: "cw", cwSotto: "ricevi", mio: "IU1XJQ", suo: "", ppmTx: 12, ripeti: true, suono: true, vibra: false,
  messaggio: "", tonoTx: 700, attesaTx: 3, esModo: "tasto", esFrase: "", esTipo: "gruppi", esLivello: 2, esPpm: 18, esPause: true, esGiuste: 0, esTotali: 0, cwAuto: true, cwSoglia: 8, cwRivelatore: "auto", rtShift: "auto", rtBaud: "auto", rtVerso: "auto", rtCentro: "auto"
}, (() => { try { return JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch { return {}; } })());
const salvaImp = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(imp)); } catch { /* memoria non disponibile */ } };

function avviso(testo, durata = 6000) {
  const el = $("avviso"); el.textContent = testo; el.hidden = false;
  clearTimeout(avviso.t); if (durata) avviso.t = setTimeout(() => { el.hidden = true; }, durata);
}
addEventListener("error", e => avviso("Errore del programma: " + (e.message || "sconosciuto"), 0));
addEventListener("unhandledrejection", e => avviso("Errore del programma: " + (e.reason?.message || e.reason || "sconosciuto"), 0));

// ---------- mattoncini e sezioni ----------
// Si apre sempre sui mattoncini; ogni sezione è un passo nella cronologia, così il tasto Indietro torna indietro.
const VISTE = ["home", "log", "cw", "rtty", "codici", "guide", "stazione"];
const TITOLI = {home: "Stazione Ottobre Rosso", log: "Log di stazione", cw: "CW", rtty: "RTTY", codici: "Codici", guide: "Guide", stazione: "Stazione"};
const scorrimento = {}; // dove si era in ogni sezione: tornando indietro la si ritrova lì
let guide = null;
function mostraScheda(nome, {storia = true} = {}) {
  if (!VISTE.includes(nome)) nome = "home";
  const prima = imp.scheda;
  scorrimento[prima] = scrollY;
  imp.scheda = nome; salvaImp();
  for (const v of VISTE) $("vista-" + v).hidden = v !== nome;
  $("indietro").hidden = nome === "home";
  $("titolo-sezione").textContent = TITOLI[nome];
  $("sottotitolo").textContent = nome === "home" ? `IU1XJQ · Round Robin Labs™ · versione ${VERSIONE}` : "Stazione Ottobre Rosso · IU1XJQ";
  $("cascata-box").hidden = !(nome === "rtty" || nome === "cw" && imp.cwSotto === "ricevi");
  $("pos-pannello").hidden = true;
  if (nome === "cw" || nome === "rtty") mostraScheda.ultima = nome;
  if (storia && nome !== "home" && prima !== nome) history.pushState({v: nome, d: (history.state?.d || 0) + 1}, "");
  if (nome === "guide" && storia) guide?.elenco(); // dal mattoncino si arriva sempre all'elenco
  if (prima !== nome) scrollTo(0, storia ? 0 : scorrimento[nome] || 0);
  aggiornaSegni();
}
document.querySelectorAll("[data-vai]").forEach(b => b.addEventListener("click", () => mostraScheda(b.dataset.vai)));
// ‹ in alto: ai mattoncini, togliendo i passi della cronologia (così Indietro non riapre la sezione).
$("indietro").addEventListener("click", () => { const d = history.state?.d || 0; if (d > 0) history.go(-d); else mostraScheda("home", {storia: false}); });
addEventListener("popstate", e => { const v = e.state?.v || "home"; if (v !== imp.scheda) mostraScheda(v, {storia: false}); });
function mostraCw(nome) {
  if (nome === "trasmetti") { nome = "esercizio"; imp.esModo = "testo"; }
  if (nome !== "ricevi" && nome !== "esercizio") nome = "ricevi";
  imp.cwSotto = nome; salvaImp();
  document.querySelectorAll("[data-cw]").forEach(b => b.classList.toggle("attiva", b.dataset.cw === nome));
  $("cascata-box").hidden = !(imp.scheda === "rtty" || imp.scheda === "cw" && nome === "ricevi");
  $("cw-ricevi").hidden = nome !== "ricevi"; $("cw-esercizio").hidden = nome !== "esercizio";
}
document.querySelectorAll("[data-cw]").forEach(b => b.addEventListener("click", () => mostraCw(b.dataset.cw)));

// ---------- testo decodificato ----------
function aggiungi(id, t) {
  if (!t) return;
  const el = $(id), box = el.parentElement;
  const inFondo = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
  let s = el.textContent + t;
  if (s.length > 30000) s = s.slice(-25000);
  el.textContent = s;
  if (inFondo) box.scrollTop = box.scrollHeight;
}
// Uscita a correzioni del CW: togli in fondo, poi aggiungi (se il testo è stato pulito, si toglie solo quello che c'è).
const applicaSicuro = (testo, r) => testo.slice(0, Math.max(0, testo.length - r.togli)) + r.metti;
function correggi(id, r) {
  if (!r.togli && !r.metti) return;
  const el = $(id), box = el.parentElement;
  const inFondo = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
  let s = applicaSicuro(el.textContent, r);
  if (s.length > 30000) s = s.slice(-25000);
  el.textContent = s;
  if (inFondo) box.scrollTop = box.scrollHeight;
}
const dataNome = () => { const d = new Date(), z = n => String(n).padStart(2, "0"); return `${z(d.getDate())}-${z(d.getMonth() + 1)}-${d.getFullYear()} ${z(d.getHours())}${z(d.getMinutes())}`; };
function scarica(nome, blob) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
document.querySelectorAll("[data-azione]").forEach(b => b.addEventListener("click", async () => {
  const el = $(b.dataset.testo), testo = el.textContent;
  const modo = b.dataset.testo.startsWith("cw") ? "CW" : "RTTY";
  if (b.dataset.azione === "pulisci") { el.textContent = ""; if (modo === "CW") cw?.azzera(); return; }
  if (!testo.trim()) { avviso("Non c'è ancora testo."); return; }
  if (b.dataset.azione === "copia") {
    try { await navigator.clipboard.writeText(testo); avviso("Testo copiato.", 2500); } catch { avviso("Copia non riuscita: tieni premuto sul testo per selezionarlo."); }
  } else scarica(`Ottobre Rosso ${modo} ${dataNome()}.txt`, new Blob([testo], {type: "text/plain;charset=utf-8"}));
}));

// ---------- decodificatori ----------
let fsAttuale = 0, cw = null, rtty = null;
function preparaDecodificatori(fs) {
  if (fs === fsAttuale && cw) return;
  fsAttuale = fs;
  cw = nuovoDecodificatoreCw(fs, {autoTono: imp.cwAuto, sogliaDb: imp.cwSoglia, rivelatore: imp.cwRivelatore});
  rtty = nuovoRtty(fs, opzioniRtty());
  cascata.prepara(fs);
}
function opzioniRtty() {
  const o = {auto: {shift: imp.rtShift === "auto", baud: imp.rtBaud === "auto", inverso: imp.rtVerso === "auto", centro: imp.rtCentro === "auto"}};
  if (imp.rtShift !== "auto") o.shift = +imp.rtShift;
  if (imp.rtBaud !== "auto") o.baud = +imp.rtBaud;
  if (imp.rtVerso !== "auto") o.inverso = imp.rtVerso === "si";
  if (imp.rtCentro !== "auto" && imp.rtFc) o.fc = imp.rtFc;
  return o;
}

let ultimoStato = 0;
function elaboraBlocco(buf) {
  let picco = 0, somma = 0;
  for (let i = 0; i < buf.length; i++) { const v = Math.abs(buf[i]); if (v > picco) picco = v; somma += buf[i] * buf[i]; }
  livello(Math.sqrt(somma / buf.length), picco);
  if (registrazione) registrazione.push(Float32Array.from(buf));
  cascata.elabora(buf);
  // Il microfono resta acceso anche fuori dalla sezione (per esempio mentre si scrive il log): decodifica l'ultima usata.
  if (ultimaScheda() === "rtty") aggiungi("rt-testo", rtty.elabora(buf));
  else correggi("cw-testo", cw.elabora(buf));
  const ora = performance.now();
  if (ora - ultimoStato > 200) { ultimoStato = ora; mostraStato(); }
}
const ultimaScheda = () => (mostraScheda.ultima || "cw");

function mostraStato() {
  if (!cw) return;
  const s = cw.stato();
  $("cw-tono").textContent = Math.round(s.tono);
  $("cw-ppm").textContent = s.presente ? s.ppm : "—";
  $("cw-db").textContent = s.presente ? Math.round(s.tonoDb) + " dB" : "assente";
  $("cw-spia").className = "spia" + (s.acceso ? " acceso" : s.presente ? " presente" : "");
  const r = rtty.stato();
  $("rt-centro").textContent = Math.round(r.fc);
  $("rt-shift").textContent = r.shift;
  $("rt-baud").textContent = String(r.baud).replace(".", ",");
  $("rt-verso").textContent = r.inverso ? "inversi" : "normali";
  $("rt-spia").className = "spia" + (r.agganciato ? " agganciato" : r.snrDb > 6 ? " presente" : "");
  aggiornaSegni();
}

// ---------- livello d'ingresso ----------
let livelloMedio = 0;
function livello(rms, picco) {
  livelloMedio = 0.8 * livelloMedio + 0.2 * rms;
  const el = $("livello");
  el.style.width = Math.min(100, Math.round(100 * Math.sqrt(livelloMedio * 4))) + "%";
  el.classList.toggle("troppo", picco > 0.95);
}

// ---------- cascata ----------
const cascata = (() => {
  const cv = $("cascata"), g = cv.getContext("2d", {alpha: false});
  let dec = null, sp = null, img = null, fondo = -80;
  const colore = v => { // nero → blu → bianco → giallo
    const t = Math.max(0, Math.min(1, v));
    if (t < 0.4) return [0, 0, Math.round(t / 0.4 * 160)];
    if (t < 0.8) { const u = (t - 0.4) / 0.4; return [Math.round(255 * u), Math.round(255 * u), 160 + Math.round(95 * u)]; }
    const u = (t - 0.8) / 0.2; return [255, 255, Math.round(255 * (1 - u))];
  };
  function riga(re, im) {
    const n = re.length, fs = sp.fs, W = cv.width;
    if (!img) img = g.createImageData(W, 1);
    const db = new Float32Array(W);
    for (let x = 0; x < W; x++) {
      const f = FMIN + (FMAX - FMIN) * x / W, i = Math.round(f / fs * n);
      const p = re[i] * re[i] + im[i] * im[i];
      db[x] = 10 * Math.log10(p + 1e-12);
    }
    fondo = 0.9 * fondo + 0.1 * mediana(db);
    for (let x = 0; x < W; x++) {
      const [r, gg, b] = colore((db[x] - fondo - 3) / 35);
      img.data[4 * x] = r; img.data[4 * x + 1] = gg; img.data[4 * x + 2] = b; img.data[4 * x + 3] = 255;
    }
    g.drawImage(cv, 0, 0, W, cv.height - 1, 0, 1, W, cv.height - 1);
    g.putImageData(img, 0, 0);
  }
  return {
    prepara(fs) { dec = nuovoDecimatore(fs, 8000); sp = nuovoSpettro(dec.fsOut, 1024, 0); g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height); },
    elabora(buf) { if (dec && !$("cascata-box").hidden) sp.elabora(dec.elabora(buf), riga); },
    frequenza(xCss) { return FMIN + (FMAX - FMIN) * xCss / cv.getBoundingClientRect().width; }
  };
})();
// Scala in Hz e segni di sintonia.
(() => {
  const sc = $("scala");
  for (let f = 500; f < FMAX; f += 500) {
    const s = document.createElement("span"); s.textContent = f; s.style.left = (100 * (f - FMIN) / (FMAX - FMIN)) + "%"; sc.append(s);
  }
  const box = $("cascata-box");
  for (let i = 0; i < 2; i++) {
    const m = document.createElement("div"); m.className = "segno-sintonia"; m.id = "segno" + i;
    Object.assign(m.style, {position: "absolute", top: "0", height: "110px", width: "2px", background: "#ff0000", pointerEvents: "none", display: "none"});
    box.append(m);
  }
})();
function aggiornaSegni() {
  const pos = f => (100 * (f - FMIN) / (FMAX - FMIN)) + "%";
  const a = $("segno0"), b = $("segno1");
  if (imp.scheda === "cw" && cw) { a.style.display = ""; a.style.left = pos(cw.stato().tono); b.style.display = "none"; }
  else if (imp.scheda === "rtty" && rtty) {
    const r = rtty.stato();
    a.style.display = b.style.display = "";
    a.style.left = pos(r.fc - r.shift / 2); b.style.left = pos(r.fc + r.shift / 2);
  } else { a.style.display = b.style.display = "none"; }
}
$("cascata").addEventListener("click", e => {
  const f = Math.round(cascata.frequenza(e.offsetX));
  if (!cw) preparaDecodificatori(48000);
  if (imp.scheda === "cw") {
    imp.cwAuto = false; $("cw-auto").checked = false;
    const t = Math.round(cw.aggancia(f));
    avviso(`Stazione agganciata a ${t} Hz: l'app la segue. Per tornare alla ricerca della più forte spunta la casella sotto il testo.`, 4000);
  } else if (imp.scheda === "rtty") {
    imp.rtCentro = "fisso"; imp.rtFc = f; $("rt-sel-centro").value = "fisso";
    rtty.imposta({fc: f, auto: {centro: false}});
    avviso(`Centro fissato a ${f} Hz.`, 3000);
  }
  salvaImp(); mostraStato();
});

// ---------- ascolto dal microfono ----------
let ctx = null, sorgente = null, nodo = null, flusso = null, inAscolto = false;
function contesto() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
async function avviaAscolto() {
  if (!navigator.mediaDevices?.getUserMedia) { avviso("Questo browser non dà accesso al microfono. Usa Chrome."); return; }
  try {
    flusso = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1}});
  } catch (e) {
    avviso(e.name === "NotAllowedError" ? "Microfono non consentito: abilitalo nelle impostazioni del sito (lucchetto accanto all'indirizzo)." : "Microfono non disponibile: " + e.message, 0);
    return;
  }
  const c = contesto();
  preparaDecodificatori(c.sampleRate);
  sorgente = c.createMediaStreamSource(flusso);
  try {
    await c.audioWorklet.addModule("./js/cattura.js?v=" + VERSIONE);
    nodo = new AudioWorkletNode(c, "cattura");
    nodo.port.onmessage = e => elaboraBlocco(e.data);
  } catch {
    nodo = c.createScriptProcessor(2048, 1, 1);
    nodo.onaudioprocess = e => elaboraBlocco(Float32Array.from(e.inputBuffer.getChannelData(0)));
  }
  const muto = c.createGain(); muto.gain.value = 0;
  sorgente.connect(nodo); nodo.connect(muto); muto.connect(c.destination);
  inAscolto = true; $("btn-ascolto").classList.add("attivo"); $("btn-ascolto").textContent = "■ Ferma";
}
function fermaAscolto() {
  try { sorgente?.disconnect(); nodo?.disconnect(); } catch { /* già scollegati */ }
  flusso?.getTracks().forEach(t => t.stop());
  sorgente = nodo = flusso = null; inAscolto = false;
  $("btn-ascolto").classList.remove("attivo"); $("btn-ascolto").textContent = "▶ Ascolta";
  livello(0, 0); $("livello").style.width = "0";
}
$("btn-ascolto").addEventListener("click", () => inAscolto ? fermaAscolto() : avviaAscolto());

// ---------- impostazioni CW in ricezione ----------
$("cw-auto").checked = imp.cwAuto;
$("cw-auto").addEventListener("change", e => { imp.cwAuto = e.target.checked; salvaImp(); cw?.imposta({autoTono: imp.cwAuto}); });
$("cw-soglia").value = imp.cwSoglia; $("cw-soglia-v").textContent = imp.cwSoglia + " dB";
$("cw-soglia").addEventListener("input", e => { imp.cwSoglia = +e.target.value; $("cw-soglia-v").textContent = imp.cwSoglia + " dB"; salvaImp(); cw?.imposta({sogliaDb: imp.cwSoglia}); });

$("cw-rivelatore").value = imp.cwRivelatore;
$("cw-rivelatore").addEventListener("change", e => { imp.cwRivelatore = e.target.value; salvaImp(); cw?.imposta({rivelatore: imp.cwRivelatore}); });
// Prova col telefono: suona una frase in Morse dall'altoparlante e la legge dal microfono dello stesso telefono.
const FRASE_PROVA = "CQ CQ DE IU1XJQ TUTTO BENE 73";
let provaInCorso = false;
$("cw-prova").addEventListener("click", async () => {
  if (provaInCorso) return;
  if (!inAscolto) await avviaAscolto();
  if (!inAscolto) return;
  provaInCorso = true; $("cw-prova").textContent = "In prova…";
  const box = $("cw-esito-prova"); box.hidden = false; box.textContent = "Ascolta: il telefono suona «" + FRASE_PROVA + "» a 15 ppm.";
  const inizio = $("cw-testo").textContent.length;
  const seq = tempi(inMorse(FRASE_PROVA), 15);
  const c = contesto();
  pianifica(c, seq, c.currentTime + 0.8, {f: 800, volume: 0.8});
  setTimeout(() => {
    const letto = $("cw-testo").textContent.slice(inizio).trim();
    const r = confronta(FRASE_PROVA.replace(/\s/g, ""), letto.replace(/\s/g, ""));
    coloraConfronto(box, r, true);
    const sm = document.createElement("small");
    sm.textContent = `Letto: «${letto || "niente"}». ${r.giuste} lettere giuste su ${r.lettere}.` +
      (r.percento < 90 ? " Alza il volume, togli i rumori vicini e riprova; il telefono non deve essere in modalità silenziosa." : " Il ricevitore funziona.");
    box.append(sm);
    provaInCorso = false; $("cw-prova").textContent = "▶ Prova col telefono";
  }, (durataTotale(seq) + 3.5) * 1000);
});

// ---------- impostazioni RTTY ----------
for (const [id, chiave] of [["rt-sel-shift", "rtShift"], ["rt-sel-baud", "rtBaud"], ["rt-sel-verso", "rtVerso"], ["rt-sel-centro", "rtCentro"]]) {
  $(id).value = imp[chiave];
  $(id).addEventListener("change", e => {
    imp[chiave] = e.target.value;
    if (chiave === "rtCentro" && e.target.value === "fisso") imp.rtFc = rtty ? Math.round(rtty.stato().fc) : 1900;
    salvaImp();
    if (rtty) rtty.imposta(opzioniRtty());
    mostraStato();
  });
}

// ---------- registrazione e riascolto ----------
let registrazione = null;
$("btn-registra").addEventListener("click", () => {
  if (!registrazione) {
    if (!inAscolto) { avviso("Prima tocca «Ascolta»."); return; }
    registrazione = []; $("btn-registra").textContent = "■ Ferma e salva"; $("btn-registra").classList.add("principale");
    return;
  }
  const blocchi = registrazione; registrazione = null;
  $("btn-registra").textContent = "● Registra l'audio"; $("btn-registra").classList.remove("principale");
  scarica(`Ottobre Rosso registrazione ${dataNome()}.wav`, wav(blocchi, ctx.sampleRate));
});
function wav(blocchi, fs) {
  const n = blocchi.reduce((a, b) => a + b.length, 0);
  const dv = new DataView(new ArrayBuffer(44 + 2 * n));
  const scrivi = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  scrivi(0, "RIFF"); dv.setUint32(4, 36 + 2 * n, true); scrivi(8, "WAVE"); scrivi(12, "fmt ");
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, fs, true);
  dv.setUint32(28, 2 * fs, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); scrivi(36, "data"); dv.setUint32(40, 2 * n, true);
  let o = 44;
  for (const b of blocchi) for (let i = 0; i < b.length; i++, o += 2) dv.setInt16(o, Math.max(-1, Math.min(1, b[i])) * 32767, true);
  return new Blob([dv], {type: "audio/wav"});
}
$("file-audio").addEventListener("change", async e => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  if (inAscolto) fermaAscolto();
  try {
    const audio = await contesto().decodeAudioData(await f.arrayBuffer());
    const dati = audio.getChannelData(0);
    fsAttuale = 0; preparaDecodificatori(audio.sampleRate);
    if (imp.scheda !== "rtty") mostraScheda("cw");
    avviso(`Decodifica di «${f.name}» (${Math.round(audio.duration)} s)…`, 0);
    let i = 0;
    const passo = () => {
      // Otto volte più veloce del vero, a pezzi, così la cascata scorre e la pagina resta viva.
      const fine = Math.min(dati.length, i + Math.round(audio.sampleRate * 0.4));
      for (; i < fine; i = Math.min(fine, i + 2048)) elaboraBlocco(dati.subarray(i, Math.min(fine, i + 2048)));
      if (i < dati.length) setTimeout(passo, 50); else { $("avviso").hidden = true; avviso("Registrazione decodificata.", 3000); }
    };
    passo();
  } catch (err) { avviso("File audio non leggibile: " + err.message); }
});

// ---------- trasmissione: traduzione, a mano o suonata dal telefono ----------
// Punti e linee sempre staccati: due linee attaccate sembrerebbero una linea sola (M come T, P come R).
const segnoDi = e => e === "." ? "●" : "▬";
const simboli = codice => [...codice].map(segnoDi).join(" ");
const tx = {segni: [], invio: [], lettere: [], chip: [], i: 0, modo: null, t0: 0, suono: null, raf: 0, mostrata: false, ultimo: -1, prova: null};
$("tx-mio").value = imp.mio; $("tx-suo").value = imp.suo; $("tx-testo").value = imp.messaggio;
$("tx-ppm").value = imp.ppmTx; $("tx-ppm-v").textContent = imp.ppmTx + " ppm";
$("tx-ripeti").checked = imp.ripeti; $("tx-suono").checked = imp.suono; $("tx-vibra").checked = imp.vibra;
$("tx-tono").value = imp.tonoTx; $("tx-attesa").value = imp.attesaTx;
const nomin = v => normalizza(v).replace(/[^A-Z0-9/]/g, "");
$("tx-mio").addEventListener("input", e => { imp.mio = nomin(e.target.value); salvaImp(); });
$("tx-suo").addEventListener("input", e => { imp.suo = nomin(e.target.value); salvaImp(); });
$("tx-testo").addEventListener("input", e => { imp.messaggio = e.target.value; salvaImp(); fermaTx(); preparaTx(); });
$("tx-ppm").addEventListener("input", e => { imp.ppmTx = +e.target.value; $("tx-ppm-v").textContent = imp.ppmTx + " ppm"; salvaImp(); fermaTx(); mostraLettera(-1); });
$("tx-ripeti").addEventListener("change", e => { imp.ripeti = e.target.checked; salvaImp(); fermaTx(); preparaTx(); });
$("tx-suono").addEventListener("change", e => { imp.suono = e.target.checked; salvaImp(); });
$("tx-vibra").addEventListener("change", e => { imp.vibra = e.target.checked; salvaImp(); });
$("tx-tono").addEventListener("change", e => { imp.tonoTx = +e.target.value; salvaImp(); });
$("tx-attesa").addEventListener("change", e => { imp.attesaTx = +e.target.value; salvaImp(); });

const testa = () => `${imp.suo || "CQ"} DE ${imp.mio || "?"}`;
async function posizione() {
  const gm = (v, cifre, pos, neg) => {
    const a = Math.abs(v), g = Math.floor(a), m = Math.round((a - g) * 60);
    const [gg, mm] = m === 60 ? [g + 1, 0] : [g, m];
    return String(gg).padStart(cifre, "0") + String(mm).padStart(2, "0") + (v >= 0 ? pos : neg);
  };
  if (!navigator.geolocation) return null;
  return new Promise(ok => navigator.geolocation.getCurrentPosition(
    p => ok(gm(p.coords.latitude, 2, "N", "S") + " " + gm(p.coords.longitude, 3, "E", "W")),
    () => ok(null), {enableHighAccuracy: true, timeout: 20000, maximumAge: 120000}));
}
document.querySelectorAll("[data-pronto]").forEach(b => b.addEventListener("click", async () => {
  let m;
  switch (b.dataset.pronto) {
    case "chiamata": m = imp.suo ? `${imp.suo} ${imp.suo} DE ${imp.mio} ${imp.mio} K` : `CQ CQ CQ DE ${imp.mio} ${imp.mio} K`; break;
    case "posizione": {
      avviso("Cerco la posizione GPS…", 0);
      const p = await posizione(); $("avviso").hidden = true;
      if (!p) avviso("Posizione non disponibile: scrivila tu al posto dei punti interrogativi.");
      m = `${testa()} POS ${p || "????N ?????E"} <BT> K`; break;
    }
    case "bene": m = `${testa()} TUTTO BENE A BORDO <BT> K`; break;
    case "richiamo": m = `${testa()} QRX 60 MIN <BT> K`; break;
    case "fine": m = `${testa()} 73 <SK>`; break;
    case "cancella": m = ""; break;
  }
  $("tx-testo").value = m; imp.messaggio = m; salvaImp(); fermaTx(); preparaTx();
  if (b.dataset.pronto === "cancella") $("tx-testo").focus();
}));

// Dalla sezione CODICI: la sigla si aggiunge in fondo al testo di CW › ESERCIZI › DAL TESTO AL MORSE.
montaCodici({radice: $("vista-codici"), usaInTrasmetti: sigla => {
  const prima = $("tx-testo").value.trim();
  const m = prima ? prima + " " + sigla : sigla;
  $("tx-testo").value = m; imp.messaggio = m; salvaImp(); fermaTx(); preparaTx();
  mostraScheda("cw"); mostraCw("esercizio"); mostraEs("testo");
  avviso(prima ? `«${sigla.replace(/[<>]/g, "")}» aggiunto in fondo al testo. Per ricominciare: Cancella.` : `«${sigla.replace(/[<>]/g, "")}» pronto in Morse.`, 4000);
}});

// Il messaggio in Morse, lettera per lettera, e la sequenza da trasmettere (due volte se richiesto).
function preparaTx() {
  tx.segni = inMorse($("tx-testo").value);
  const ns = nonTrasmissibili($("tx-testo").value);
  $("tx-avviso").hidden = !ns.length;
  $("tx-avviso").textContent = ns.length ? `Il Morse non ha ${ns.map(c => "«" + c + "»").join(" ")}: ${ns.length > 1 ? "vengono saltati" : "viene saltato"}.` : "";
  tx.invio = tx.segni.map((s, k) => ({...s, chip: k, copia: 1}));
  if (imp.ripeti && tx.segni.length) tx.invio = [...tx.invio, {spazio: true, chip: -1, copia: 2}, ...tx.segni.map((s, k) => ({...s, chip: k, copia: 2}))];
  tx.lettere = tx.invio.map((s, k) => s.spazio ? null : k).filter(k => k !== null);
  tx.i = 0; tx.mostrata = false;
  disegnaChip($("tx-traduzione"), tx.segni, tx.chip);
  mostraLettera(-1);
}
function disegnaChip(box, segni, chip) {
  box.innerHTML = ""; chip.length = 0;
  if (!segni.length) { const v = document.createElement("span"); v.className = "vuoto"; v.textContent = "Scrivi un messaggio o scegline uno pronto."; box.append(v); return; }
  let parola = null;
  segni.forEach((s, k) => {
    if (s.spazio || !parola) { parola = document.createElement("span"); parola.className = "parola"; box.append(parola); }
    if (s.spazio) { chip[k] = null; return; }
    const el = document.createElement("span"); el.className = "segno";
    const b = document.createElement("b"); b.textContent = s.testo;
    const i = document.createElement("i"); i.textContent = simboli(s.codice);
    el.append(b, i); parola.append(el); chip[k] = el;
  });
}
function evidenzia(k) {
  const s = tx.invio[k], c = s ? s.chip : -1;
  tx.chip.forEach((el, j) => { if (el) el.className = "segno" + (j === c ? " ora" : c >= 0 && j < c ? " fatto" : ""); });
  if (c >= 0) tx.chip[c]?.scrollIntoView({block: "nearest", inline: "nearest"});
}
const durataTx = () => durataTotale(tempi(tx.invio, imp.ppmTx));
function mostraLettera(k, fatti = 0) {
  const s = tx.invio[k];
  $("tx-lettera").textContent = s ? s.testo : "—";
  const cod = $("tx-codice"); cod.innerHTML = "";
  if (s) [...s.codice].map(segnoDi).forEach((x, j) => { const e = document.createElement("span"); e.textContent = x; if (j < fatti) e.className = "fatto"; cod.append(e); });
  let dove = "";
  if (s) {
    const n = tx.lettere.indexOf(k) + 1;
    dove = `lettera ${n} di ${tx.lettere.length}` + (s.copia === 2 ? " · ripetizione" : "");
    if (tx.modo !== "guida" && tx.modo !== "suona" && k > 0 && tx.invio[k - 1]?.spazio) dove = "Nuova parola: prima fai una pausa lunga · " + dove;
  } else if (tx.lettere.length) dove = `${tx.lettere.length} lettere · circa ${Math.max(1, Math.round(durataTx()))} s a ${imp.ppmTx} ppm`;
  $("tx-dove").textContent = dove;
  if (!s) evidenzia(-1);
}
$("tx-copia").addEventListener("click", async () => {
  if (!tx.segni.length) { avviso("Scrivi prima il messaggio."); return; }
  const testo = tx.segni.map(s => s.spazio ? "/" : s.codice).join(" ");
  try { await navigator.clipboard.writeText(testo); avviso("Morse copiato: " + testo.slice(0, 60) + (testo.length > 60 ? "…" : ""), 3000); }
  catch { avviso("Copia non riuscita."); }
});

// Schermo acceso mentre si suona o si guida (se il telefono lo permette).
async function schermoAcceso(si) {
  try {
    if (si && !tx.wake && navigator.wakeLock) tx.wake = await navigator.wakeLock.request("screen");
    if (!si && tx.wake) { await tx.wake.release(); tx.wake = null; }
  } catch { tx.wake = null; }
}
function vibraSequenza(seq) {
  if (!imp.vibra || !navigator.vibrate) return;
  const p = []; let attesa = 0;
  for (const x of seq) { if (x.acceso) { p.push(Math.round(attesa * 1000), Math.round(x.durata * 1000)); attesa = 0; } else attesa += x.durata; }
  navigator.vibrate(p.length ? [0, ...p.slice(1)] : 0);
}
function aggiornaBottoni() {
  $("tx-guida").textContent = tx.modo === "guida" ? "❚❚ Pausa" : "▶ A ritmo";
  $("tx-suona").textContent = tx.modo === "suona" ? "■ Ferma" : "▶ Suona";
  $("tx-prova").textContent = tx.prova ? "■ Ferma il tono" : "Tono di prova";
}
function fermaTx() {
  cancelAnimationFrame(tx.raf);
  try { tx.suono?.osc.stop(); } catch { /* già fermo */ }
  tx.suono = null; navigator.vibrate?.(0);
  tx.modo = null; $("tx-lampada").classList.remove("acceso", "attesa");
  schermoAcceso(false); aggiornaBottoni();
}
// Suona (o guida) dalla lettera tx.i fino in fondo; visualizza al ritmo dell'audio.
function avvia(modo) {
  if (!tx.lettere.length) { avviso("Scrivi prima il messaggio."); return; }
  fermaTx(); fermaProva();
  const c = contesto();
  const da = modo === "suona" ? 0 : (tx.lettere[tx.i] ?? 0);
  if (modo === "suona") tx.i = 0;
  const seq = tempi(tx.invio.slice(da), imp.ppmTx).map(x => ({...x, indice: x.indice + da}));
  const attesa = modo === "suona" ? imp.attesaTx : 0.6;
  tx.modo = modo; tx.t0 = c.currentTime + attesa + 0.1;
  if (modo === "suona" || imp.suono) tx.suono = pianifica(c, seq, tx.t0, {f: modo === "suona" ? imp.tonoTx : 700, volume: modo === "suona" ? 0.9 : 0.35});
  if (modo === "guida") setTimeout(() => { if (tx.modo === "guida") vibraSequenza(seq); }, attesa * 1000);
  schermoAcceso(true); aggiornaBottoni();
  tx.ultimo = -1;
  const passo = () => {
    if (tx.modo !== modo) return;
    const t = c.currentTime - tx.t0;
    if (t < 0) {
      $("tx-lampada").classList.add("attesa");
      $("tx-lettera").textContent = modo === "suona" && attesa >= 1 ? Math.ceil(-t) : "…";
      $("tx-codice").textContent = "";
      $("tx-dove").textContent = modo === "suona" ? "premi il PTT della radio" : "pronti";
      tx.raf = requestAnimationFrame(passo); return;
    }
    $("tx-lampada").classList.remove("attesa");
    let acc = 0, j = 0;
    for (; j < seq.length; j++) { if (t < acc + seq[j].durata) break; acc += seq[j].durata; }
    if (j >= seq.length) { fermaTx(); tx.i = 0; mostraLettera(-1); avviso(modo === "suona" ? "Messaggio suonato. Puoi lasciare il PTT." : "Messaggio finito.", 3000); return; }
    const x = seq[j];
    $("tx-lampada").classList.toggle("acceso", x.acceso);
    let fatti = 0; for (let q = j - 1; q >= 0 && seq[q].indice === x.indice; q--) if (seq[q].acceso) fatti++;
    if (tx.ultimo !== x.indice) { tx.ultimo = x.indice; tx.i = Math.max(0, tx.lettere.indexOf(x.indice)); evidenzia(x.indice); }
    mostraLettera(x.indice, fatti);
    tx.raf = requestAnimationFrame(passo);
  };
  tx.raf = requestAnimationFrame(passo);
}
$("tx-guida").addEventListener("click", () => {
  if (tx.modo === "guida") { fermaTx(); mostraLettera(tx.lettere[tx.i], 0); evidenzia(tx.lettere[tx.i]); return; }
  avvia("guida");
});
$("tx-suona").addEventListener("click", () => { if (tx.modo === "suona") { fermaTx(); mostraLettera(-1); return; } avvia("suona"); });
function fermaProva() { if (!tx.prova) return; try { tx.prova.osc.stop(); } catch { /* già fermo */ } tx.prova = null; aggiornaBottoni(); }
$("tx-prova").addEventListener("click", () => {
  if (tx.prova) { fermaProva(); return; }
  fermaTx();
  tx.prova = tonoFisso(contesto(), {f: imp.tonoTx, volume: 0.9, durata: 5});
  tx.prova.osc.onended = () => { tx.prova = null; aggiornaBottoni(); };
  aggiornaBottoni();
});
// Una lettera alla volta: la mostra, la suona una volta (se il suono è acceso) e aspetta.
function letteraSingola(spostamento) {
  if (!tx.lettere.length) { avviso("Scrivi prima il messaggio."); return; }
  fermaTx(); fermaProva();
  if (tx.mostrata && spostamento) tx.i = Math.max(0, Math.min(tx.lettere.length - 1, tx.i + spostamento));
  tx.mostrata = true;
  const k = tx.lettere[tx.i];
  evidenzia(k); mostraLettera(k);
  const seq = tempi([tx.invio[k]], imp.ppmTx);
  const c = contesto(), t0 = c.currentTime + 0.05;
  if (imp.suono) tx.suono = pianifica(c, seq, t0, {f: 700, volume: 0.35});
  vibraSequenza(seq);
  tx.modo = "lettera";
  const fine = t0 + durataTotale(seq);
  const passo = () => {
    if (tx.modo !== "lettera") return;
    const t = c.currentTime - t0;
    let acc = 0, j = 0; for (; j < seq.length; j++) { if (t < acc + seq[j].durata) break; acc += seq[j].durata; }
    $("tx-lampada").classList.toggle("acceso", t >= 0 && j < seq.length && seq[j].acceso);
    if (c.currentTime < fine) tx.raf = requestAnimationFrame(passo);
    else { $("tx-lampada").classList.remove("acceso"); tx.modo = null; tx.suono = null; }
  };
  tx.raf = requestAnimationFrame(passo);
  if (tx.i === tx.lettere.length - 1) $("tx-dove").textContent += " · ultima";
}
$("tx-avanti").addEventListener("click", () => letteraSingola(+1));
$("tx-indietro").addEventListener("click", () => letteraSingola(-1));
$("tx-stop").addEventListener("click", () => { fermaTx(); fermaProva(); tx.i = 0; tx.mostrata = false; mostraLettera(-1); });

// ---------- esercizio: batti il tasto ----------
const es = {int: null, giu: false, ultimo: 0, osc: null, gn: null, letto: "", chip: [], suono: null};
function mostraEs(nome) {
  imp.esModo = nome; salvaImp();
  document.querySelectorAll("[data-es]").forEach(b => b.classList.toggle("attiva", b.dataset.es === nome));
  $("es-tasto").hidden = nome !== "tasto"; $("es-ascolto").hidden = nome !== "ascolto"; $("es-testo").hidden = nome !== "testo";
}
document.querySelectorAll("[data-es]").forEach(b => b.addEventListener("click", () => mostraEs(b.dataset.es)));
function aiutoFrase() { disegnaChip($("es-aiuto"), inMorse($("es-frase").value), es.chip); }
function ricominciaEs() {
  // Per chi impara: si parte con calma (8 ppm) e con pause fra lettere più generose; poi l'app impara la mano.
  // Sullo schermo non ci sono disturbi: ogni tocco è un segno voluto, anche se rapidissimo.
  es.int = nuovoInterprete({punto: 1.2 / 8, minimo: 8, lettera0: 3, scartaBrevi: 0});
  es.letto = ""; $("es-letto").textContent = ""; $("es-esito").innerHTML = "";
}
function passoTasto() {
  const ora = performance.now(), dt = Math.round(ora - es.ultimo);
  if (dt <= 0) return;
  es.ultimo = ora;
  es.int.avanza(es.giu, dt);
  const r = es.int.prendi();
  if (r.togli || r.metti) { es.letto = applicaSicuro(es.letto, r); $("es-letto").textContent = es.letto; valutaEs(); if (!es.letto.trim()) $("es-esito").innerHTML = ""; }
  // La lettera che stai battendo, segno per segno, e la barra della pausa che la chiude.
  const c = es.int.inCorso;
  $("es-segni").textContent = c ? simboli(c) : (es.giu ? "…" : "");
  $("es-barra").style.width = Math.round(100 * es.int.chiusura) + "%";
}
function coloraConfronto(box, r, mostraAtteso) {
  box.innerHTML = "";
  for (const p of r.passi) {
    const sp = document.createElement("span");
    sp.className = p.tipo.replace(" ", "-");
    sp.textContent = p.tipo === "mancante" ? (p.atteso === " " ? " " : mostraAtteso ? p.atteso : "_") : (p.scritto || p.atteso);
    box.append(sp);
  }
}
function valutaEs() {
  const atteso = normalizza($("es-frase").value).replace(/<(SK|AR|BT|KN)>/g, m => ({"<AR>": "+", "<BT>": "=", "<KN>": "("}[m] || m));
  if (!atteso) return;
  // Si confrontano le sole lettere (chi impara fa pause lunghe e gli spazi non contano) con il pezzo
  // di frase battuto finora; il resto deve ancora venire.
  const battuto = es.letto.replace(/\s+/g, "");
  const senza = atteso.replace(/\s+/g, "");
  const pezzo = senza.slice(0, Math.min(senza.length, battuto.length));
  const r = confronta(pezzo, battuto);
  const box = $("es-esito"); coloraConfronto(box, r, false);
  const sm = document.createElement("small");
  const finita = battuto.length >= senza.length;
  sm.textContent = `${r.giuste} giuste su ${r.lettere}${finita ? " · frase finita" : ""} · la tua velocità: ${Math.round(1.2 / es.int.punto)} ppm`;
  box.append(sm);
}
function tastoGiu(e) {
  e?.preventDefault?.();
  if (es.giu) return;
  passoTasto(); es.giu = true; $("es-tasto-btn").classList.add("giu");
  const c = contesto();
  if (!es.osc) { es.osc = c.createOscillator(); es.gn = c.createGain(); es.osc.frequency.value = 700; es.gn.gain.value = 0; es.osc.connect(es.gn); es.gn.connect(c.destination); es.osc.start(); }
  es.gn.gain.setTargetAtTime(0.35, c.currentTime, 0.003);
}
function tastoSu(e) {
  e?.preventDefault?.();
  if (!es.giu) return;
  passoTasto(); es.giu = false; $("es-tasto-btn").classList.remove("giu");
  if (es.gn) es.gn.gain.setTargetAtTime(0, contesto().currentTime, 0.003);
}
const tb = $("es-tasto-btn");
tb.addEventListener("pointerdown", e => { tb.setPointerCapture?.(e.pointerId); tastoGiu(e); });
tb.addEventListener("pointerup", tastoSu); tb.addEventListener("pointercancel", tastoSu); tb.addEventListener("lostpointercapture", tastoSu);
tb.addEventListener("contextmenu", e => e.preventDefault());
const inEsercizioTasto = () => !$("cw-esercizio").hidden && imp.esModo === "tasto" && imp.scheda === "cw";
addEventListener("keydown", e => { if (e.code === "Space" && !e.repeat && inEsercizioTasto() && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) tastoGiu(e); });
addEventListener("keyup", e => { if (e.code === "Space" && es.giu) tastoSu(e); });
es.ultimo = performance.now();
setInterval(() => { if (inEsercizioTasto()) passoTasto(); else es.ultimo = performance.now(); }, 20);
$("es-frase").value = imp.esFrase || FRASI[0];
$("es-frase").addEventListener("input", () => { imp.esFrase = $("es-frase").value; salvaImp(); aiutoFrase(); valutaEs(); });
$("es-nuova").addEventListener("click", () => {
  const i = (FRASI.indexOf(normalizza($("es-frase").value)) + 1) % FRASI.length;
  $("es-frase").value = imp.esFrase = FRASI[i]; salvaImp(); aiutoFrase(); ricominciaEs();
});
$("es-ricomincia").addEventListener("click", ricominciaEs);
function cancellaEs() { passoTasto(); es.int.cancella(); passoTasto(); if (!es.letto.trim()) $("es-esito").innerHTML = ""; }
$("es-cancella").addEventListener("click", cancellaEs);
addEventListener("keydown", e => { if (e.key === "Backspace" && inEsercizioTasto() && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) { e.preventDefault(); cancellaEs(); } });
$("es-senti").addEventListener("click", () => {
  const seq = tempi(inMorse($("es-frase").value), imp.esPpm);
  if (!seq.length) return;
  try { es.suono?.osc.stop(); } catch { /* già fermo */ }
  es.suono = pianifica(contesto(), seq, contesto().currentTime + 0.2, {f: 700, volume: 0.35});
});

// ---------- esercizio: ascolto ----------
let esGruppo = "";
function mostraLivello() {
  $("es-livello").value = imp.esLivello; $("es-livello-v").textContent = imp.esLivello;
  $("es-set").textContent = KOCH.slice(0, imp.esLivello).split("").join(" ");
  const frasi = imp.esTipo === "frasi";
  $("es-riga-livello").hidden = $("es-riga-set").hidden = frasi;
}
$("es-tipo").value = imp.esTipo;
$("es-tipo").addEventListener("change", e => { imp.esTipo = e.target.value; esGruppo = ""; salvaImp(); mostraLivello(); });
$("es-livello").addEventListener("input", e => { imp.esLivello = +e.target.value; imp.esGiuste = imp.esTotali = 0; salvaImp(); mostraLivello(); });
$("es-ppm").value = String(imp.esPpm); $("es-pause").checked = imp.esPause;
$("es-ppm").addEventListener("change", e => { imp.esPpm = +e.target.value; salvaImp(); });
$("es-pause").addEventListener("change", e => { imp.esPause = e.target.checked; salvaImp(); });
function suonaGruppo() {
  if (!esGruppo) return;
  const seq = tempi(inMorse(esGruppo), imp.esPpm, imp.esPause ? Math.min(8, imp.esPpm) : imp.esPpm);
  try { es.suono?.osc.stop(); } catch { /* già fermo */ }
  es.suono = pianifica(contesto(), seq, contesto().currentTime + 0.3, {f: 700, volume: 0.35});
}
$("es-suona").addEventListener("click", () => {
  esGruppo = imp.esTipo === "frasi" ? FRASI[Math.floor(Math.random() * FRASI.length)].replace(/ <SK>/, "") : gruppo(imp.esLivello, 5);
  suonaGruppo();
  $("es-risposta").value = ""; $("es-risultato").innerHTML = ""; $("es-risposta").focus({preventScroll: true});
});
$("es-ripeti").addEventListener("click", suonaGruppo);
function controllaAscolto() {
  if (!esGruppo) { avviso("Tocca prima «Nuovo»."); return; }
  const r = confronta(esGruppo, $("es-risposta").value);
  const box = $("es-risultato"); coloraConfronto(box, r, true);
  const sm = document.createElement("small");
  if (imp.esTipo === "frasi") sm.textContent = `Era: ${esGruppo}. ${r.giuste} lettere giuste su ${r.lettere}.`;
  else {
    imp.esGiuste += r.giuste; imp.esTotali += r.lettere;
    const pc = Math.round(100 * imp.esGiuste / imp.esTotali);
    sm.textContent = `Era: ${esGruppo}. Finora ${imp.esGiuste} su ${imp.esTotali} (${pc}%) con ${imp.esLivello} lettere.`;
    if (imp.esTotali >= 20 && pc >= 90 && imp.esLivello < KOCH.length) {
      imp.esLivello++; imp.esGiuste = imp.esTotali = 0; mostraLivello();
      const nuova = KOCH[imp.esLivello - 1];
      sm.textContent += ` Bravo: aggiunta la lettera ${nuova} (${simboli(MORSE[nuova])}).`;
    }
  }
  box.append(sm); salvaImp();
}
$("es-controlla").addEventListener("click", controllaAscolto);
$("es-risposta").addEventListener("keydown", e => { if (e.key === "Enter") controllaAscolto(); });

// ---------- funzionamento senza internet ----------
async function preparaOffline() {
  const el = $("stato-offline");
  if (!("serviceWorker" in navigator)) { el.textContent = "Questo browser non tiene l'app senza internet."; return; }
  try {
    await navigator.serviceWorker.register("./sw.js");
    await navigator.serviceWorker.ready;
    el.textContent = "Pronta: l'app è salvata nel telefono e funziona anche senza internet. Per averla fra le app usa «Aggiungi a schermata Home» / «Installa app» dal menu di Chrome.";
  } catch (e) { el.textContent = "Salvataggio per l'uso senza internet non riuscito: " + e.message; }
}

// ---------- avvio ----------
mostraScheda.ultima = "cw";
mostraCw(imp.cwSotto); mostraEs(imp.esModo);
preparaTx(); aiutoFrase(); ricominciaEs(); mostraLivello();
history.replaceState({v: "home", d: 0}, "");
mostraScheda("home", {storia: false});
preparaOffline();

// Ora UTC sempre in vista (è quella del registro).
function orologio() { const d = new Date(); $("orologio").textContent = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")} UTC`; }
orologio(); setInterval(orologio, 10000);

// GUIDE: l'elenco c'è subito; gli esempi prendono nominativo, nome e QTH dai dati di STAZIONE.
function portaInMorse(testo) {
  $("tx-testo").value = testo; imp.messaggio = testo; salvaImp(); fermaTx(); preparaTx();
  mostraScheda("cw"); mostraCw("esercizio"); mostraEs("testo");
  avviso("Frase pronta in Morse: tocca «Suona» per ascoltarla, poi battila. Con Indietro torni alla guida.", 6000);
}
guide = montaGuide({radice: $("vista-guide"), stazione: () => statoRegistro()?.stazione, inMorse: portaInMorse,
  vai: dove => mostraScheda(dove), mostra: () => mostraScheda("guide"), avviso});
const apriGuida = id => guide.apri(id);
document.querySelectorAll("[data-guida]").forEach(b => b.addEventListener("click", () => apriGuida(b.dataset.guida)));

// Registro, posizione e stazione: partono quando il registro è stato letto dalla memoria del telefono.
seMemoriaPiena(e => avviso("Memoria del telefono piena: il registro non si è salvato. Fai subito la copia in Excel da Stazione. (" + e.message + ")", 0));
const registro = {apriNuovo: () => avviso("Registro non ancora pronto.")};
apriArchivio().then(() => {
  let stazione = null;
  Object.assign(registro, montaRegistro({radice: $("vista-log"), avviso, apriGuida, vaiAStazione: () => { mostraScheda("stazione"); stazione?.riprendi(); }}));
  montaPosizione({bottonePos: $("posizione"), pannello: $("pos-pannello"), avviso});
  const info = $("info"); info.hidden = false;
  stazione = montaStazione({radice: $("vista-stazione"), avviso, scarica, info});
}).catch(e => avviso("Registro non aperto: " + e.message, 0));

// CW › + LOG: un QSO nuovo con l'ultimo nominativo letto (non il mio) e il modo CW; salvato, si torna al CW.
$("cw-log").addEventListener("click", () => {
  const mio = (statoRegistro()?.stazione?.nominativo || imp.mio || "").toUpperCase();
  const letti = $("cw-testo").textContent.toUpperCase().match(/\b(?:[A-Z]{1,2}|[A-Z]\d|\d[A-Z])\d{1,2}[A-Z]{1,4}\b/g) || [];
  const suo = letti.reverse().find(x => x !== mio) || "";
  mostraScheda("log");
  registro.apriNuovo("qso", {nominativo: suo, modo: "CW"}, {ritorno: () => history.back()});
});

// Prova automatica senza radio: ?prova=cw o ?prova=rtty genera un segnale e lo decodifica (serve alle verifiche).
const prova = new URLSearchParams(location.search).get("prova");
if (prova) import("./prova.mjs?v=" + VERSIONE).then(m => m.avvia(prova, {preparaDecodificatori, elaboraBlocco, mostraScheda}));
