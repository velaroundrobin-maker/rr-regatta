// Corso CW · Round Robin Labs™ · le schermate.
import {inMorse, tempi, applica, nuovoInterprete, normalizza, nonTrasmissibili} from "../../radio/js/morse.mjs";
import {pianifica} from "../../radio/js/suono.mjs";
import {svgIcona} from "../../radio/js/icone.mjs";
import {LEZIONI, FONTI, caratteri, terminiFino, lezioneDi} from "./lezioni.mjs";
import {TERMINI, termine, inOnda} from "./termini.mjs";
import {valuta, attaccato, canone} from "./testo.mjs";
import {nuovoQso, corrispondente} from "./qso.mjs";
import {segna, daRipassare, sapute, scelte, voce} from "./ripasso.mjs";
import {giudica, leggiBattuto} from "./mano.mjs";
import {leggi, stessaForma, esempio, LEGGIBILI} from "./scrittura.mjs";

const VERSIONE = "0.3.0", CHIAVE = "rr-corso-cw";
const $ = id => document.getElementById(id);
const el = (tag, cl, ...figli) => { const e = document.createElement(tag); if (cl) e.className = cl; e.append(...figli.filter(f => f != null && f !== false)); return e; };
const metti = (dove, ...figli) => dove.append(...figli.filter(f => f != null && f !== false));
const bott = (testo, cl, fare) => { const b = el("button", cl, testo); b.type = "button"; b.addEventListener("click", () => fare(b)); return b; };
const uno = a => a[Math.floor(Math.random() * a.length)];
const mischia = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
// Fra poco, se nel frattempo non si è cambiata pagina; a schermo spento si aspetta che si riaccenda.
const dopo = (ms, f) => { const t = generazione, fai = () => { if (t !== generazione) return; if (document.hidden) document.addEventListener("visibilitychange", fai, {once: true}); else f(); }; setTimeout(fai, ms); };

// ---------- memoria ----------
const S = {imp: {ppm: 20, eff: 8, tono: 700, volume: 0.8, ppmTasto: 10, tonoTasto: 600, disturbo: 0, scrive: "dito", attesa: 1}, profilo: {call: "IU1XJQ", nome: "", qth: ""}, lez: {}, car: {}, cod: {}, giorni: {}, mano: {}, qso: 0, dati: 2};
try { const s = JSON.parse(localStorage.getItem(CHIAVE) || "{}"); for (const k in s) S[k] = typeof S[k] === "object" ? {...S[k], ...s[k]} : s[k]; if (s.imp && !(s.dati >= 2)) { S.dati = 2; if (S.imp.attesa === 0.8) S.imp.attesa = 1; } } catch { /* memoria non leggibile: si parte da capo */ }
let avvisato = false;
const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(S)); } catch { if (!avvisato) { avvisato = true; avviso("Il telefono non salva i progressi: libera spazio o esci dalla navigazione in incognito."); } } };
const oggi = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const praticato = () => { S.giorni[oggi()] = (S.giorni[oggi()] ?? 0) + 1; };
const contaCarattere = (c, ok) => { const v = S.car[c] ?? (S.car[c] = []); v.push(ok ? 1 : 0); if (v.length > 20) v.shift(); };
const lezione = n => S.lez[n] ?? (S.lez[n] = {passi: {}, prova: 0});
const superata = n => (S.lez[n]?.prova ?? 0) >= 90;
const prossima = () => LEZIONI.find(l => !superata(l.n))?.n ?? 16;
const io = () => ({call: S.profilo.call || "IU1XJQ", nome: S.profilo.nome || "MARIO", qth: S.profilo.qth || "ALBA"});
let tAvviso;
function avviso(t, ms = 5000) { $("avviso").textContent = t; $("avviso").hidden = false; clearTimeout(tAvviso); tAvviso = setTimeout(() => { $("avviso").hidden = true; }, ms); }

// ---------- suono ----------
let ctx = null, inCorso = null, generazione = 0, sveglia = null;
// Su iPhone il suono deve uscire anche con l'interruttore in silenzioso, come per un video.
try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* non c'è */ }
const contesto = () => { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== "running") ctx.resume().catch(() => {}); return ctx; };
// Un soffio che non si sente tiene acceso l'altoparlante (o la cuffia senza fili): se si addormenta, si mangia il primo punto.
function tieniSveglio(c) {
  if (sveglia) return false; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.0004;
  sveglia = c.createBufferSource(); sveglia.buffer = b; sveglia.loop = true; sveglia.connect(c.destination); sveglia.start(); return true;
}
function zitto() { if (!inCorso) return; const f = inCorso; inCorso = null; clearTimeout(f.t); f.ferma?.(); f.fine?.(false); }
let bufferRumore = null;
function rumore(c, quanto, f) {
  if (!bufferRumore) { bufferRumore = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = bufferRumore.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
  s.buffer = bufferRumore; s.loop = true; b.type = "bandpass"; b.frequency.value = f; b.Q.value = 1.5; g.gain.value = quanto;
  s.connect(b); b.connect(g); g.connect(c.destination); s.start(); return s;
}
// Suona un testo; mano > 0: irregolarità di chi batte a mano. fine(true) quando ha suonato tutto.
function suona(testo, {ppm = S.imp.ppm, eff = Math.min(S.imp.eff, ppm), mano = 0, fine} = {}) {
  zitto();
  const c = contesto(), i = S.imp;
  const seq = tempi(inMorse(testo), ppm, eff).map(x => mano ? {...x, durata: x.durata * (1 + mano * (2 * Math.random() - 1))} : x);
  if (!seq.length) { fine?.(true); return; }
  const mio = inCorso = {fine}, chiesto = performance.now();
  // Si comincia solo quando l'audio del telefono è davvero partito, altrimenti le prime lettere si perdono.
  const parti = () => {
    if (inCorso !== mio) return;
    if (c.state !== "running") { if (performance.now() - chiesto > 3000) { zitto(); avviso("Il telefono tiene fermo l'audio: tocca di nuovo «Ripeti» o «Ascolta»."); return; } mio.t = setTimeout(parti, 40); return; }
    const p = pianifica(c, seq, c.currentTime + (tieniSveglio(c) ? 0.45 : 0.15), {f: i.tono, volume: i.volume * (i.disturbo ? 0.6 : 1), rampa: 0.006});
    let r = null, u = p.gn;
    if (i.disturbo) {
      r = rumore(c, i.volume * [0, 0.25, 0.7, 0.7][i.disturbo], i.tono);
      if (i.disturbo === 3) { const o = c.createOscillator(), g = c.createGain(), v = c.createGain(); o.frequency.value = 0.18; g.gain.value = 0.38; v.gain.value = 0.6; o.connect(g); g.connect(v.gain); p.gn.disconnect(); p.gn.connect(v); v.connect(c.destination); o.start(); o.stop(p.fine + 0.2); u = v; }
    }
    mio.ferma = () => { try { p.osc.stop(); } catch { /* già finito */ } u.disconnect(); r?.stop(); };
    // La fine si legge sull'orologio dell'audio: se il telefono lo mette in pausa, si aspetta.
    const guarda = () => { if (inCorso !== mio) return; const manca = p.fine + 0.05 - c.currentTime; if (manca > 0.01) { if (c.state !== "running") c.resume().catch(() => {}); mio.t = setTimeout(guarda, Math.max(30, manca * 1000)); return; } inCorso = null; r?.stop(); fine?.(true); };
    guarda();
  };
  parti();
}
const ascolta = (testo, scritta = "▶ Ascolta", cl = "", opz) => bott(scritta, cl, () => suona(testo, opz));

function rigaSuono() { const i = S.imp; $("apri-suono").innerHTML = svgIcona("cw"); $("apri-suono").append(`Ascolto ${i.ppm}/${Math.min(i.eff, i.ppm)} · ${i.tono} Hz  |  Tasto ${i.ppmTasto} · ${i.tonoTasto} Hz`); }
function pannelloSuono() {
  const box = $("suono"); box.replaceChildren(); const i = S.imp;
  const curs = (nome, k, min, max, passo, unita, dopo) => {
    const v = el("b", "", `${i[k]}${unita}`), r = el("input"); Object.assign(r, {type: "range", min, max, step: passo, value: i[k]});
    r.addEventListener("input", () => { i[k] = +r.value; v.textContent = `${k === "volume" ? Math.round(i[k] * 100) : i[k]}${unita}`; dopo?.(); rigaSuono(); salva(); });
    if (k === "volume") v.textContent = Math.round(i[k] * 100) + unita;
    const l = el("label", "cursore", el("span", "", nome), r, v); l.agg = () => { r.value = i[k]; v.textContent = `${i[k]}${unita}`; }; return l;
  };
  const eff = curs("Velocità complessiva (più bassa = pause più lunghe)", "eff", 4, 40, 1, " ppm", () => { if (i.eff > i.ppm) { i.ppm = i.eff; lett.agg(); } });
  const lett = curs("Velocità delle lettere", "ppm", 5, 40, 1, " ppm", () => { if (i.eff > i.ppm) { i.eff = i.ppm; eff.agg(); } });
  const dist = el("select"); ["Nessuno", "Leggero", "Forte", "Forte, con evanescenza (QSB)"].forEach((t, k) => { const o = el("option", "", t); o.value = k; dist.append(o); }); dist.value = i.disturbo;
  dist.addEventListener("change", () => { i.disturbo = +dist.value; salva(); });
  metti(box, el("h2", "titoletto", "Quando ascolti"), lett, eff, curs("Tono", "tono", 400, 1000, 10, " Hz"), curs("Volume", "volume", 0.1, 1, 0.05, " %"),
    el("div", "campi uno", el("label", "", "Disturbo in banda", dist)),
    el("h2", "titoletto", "Quando batti"), curs("Velocità di partenza (poi segue la tua mano)", "ppmTasto", 5, 30, 1, " ppm"), curs("Tono del tasto", "tonoTasto", 400, 1000, 10, " Hz"),
    el("h2", "titoletto", "Quando scrivi col dito"), curs("Attesa dopo ogni lettera (più alta se scrivi con calma)", "attesa", 0.4, 2, 0.1, " s"),
    el("p", "nota", "«ppm» vuol dire parole al minuto. Consiglio: lascia le lettere a 18-25 e abbassa solo la velocità complessiva."),
    el("div", "comandi", ascolta("CQ CQ", "▶ Prova", "principale"), bott("Chiudi", "", () => apriSuono(false))));
}
function apriSuono(si) { $("suono").hidden = !si; $("apri-suono").setAttribute("aria-expanded", si); if (si) { pannelloSuono(); scrollTo(0, 0); } else zitto(); }

// ---------- punti e linee ----------
const segno = codice => { const s = el("span", "segni"); s.setAttribute("role", "img"); s.setAttribute("aria-label", [...codice].map(c => c === "." ? "punto" : "linea").join(" ")); for (const c of codice) s.append(el("i", c === "." ? "p" : "l")); return s; };
// Ogni lettera con i suoi punti e linee sotto; i segni di procedura restano un pezzo solo.
const conSegni = cw => { const r = el("div", "riga-segni"); for (const x of inMorse(cw)) r.append(x.spazio ? el("span", "vuoto") : el("span", "lettera-segni", el("b", "", canone(x.testo)), segno(x.codice))); return r; };

// ---------- spiegazioni ----------
function descrizione(t) {
  const dl = el("dl", ""); const r = (a, b) => dl.append(el("dt", "", a), el("dd", "", b));
  r("Che cosa vuol dire", t.vuol); r("Da dove viene", t.origine); r("Come si usa", t.uso);
  if (t.es) { const d = el("dd", ""); d.append(el("b", "", canone(t.es)), ` = ${t.esIt}`); dl.append(el("dt", "", "Esempio"), d); }
  return dl;
}
function spiega(t) {
  const f = $("foglio"); f.replaceChildren(); metti(f, el("h2", "", t.sigla), t.es && conSegni(inOnda(t.sigla)), descrizione(t), el("div", "comandi", t.es && ascolta(inOnda(t.sigla), "▶ La sigla"), t.es && t.es !== inOnda(t.sigla) && ascolta(t.es, "▶ L'esempio"), bott("Chiudi", "principale", () => f.close())));
  if (!f.open) f.showModal();
}
// Un testo in CW con le sigle toccabili.
function conSigle(cw) {
  const p = el("p", "cw-testo");
  for (const w of cw.split(" ")) { const t = termine(w); const s = w.replace(/[<>]/g, ""); if (t) { const b = bott(s, "sig", () => spiega(t)); b.setAttribute("aria-label", `${s}: spiegazione`); p.append(b, " "); } else p.append(s + " "); }
  return p;
}
const sigleIn = cw => [...new Set(cw.split(" ").map(termine).filter(Boolean))];
const elencoSigle = cw => { const s = sigleIn(cw); if (!s.length) return null; const u = el("ul", ""); for (const t of s) u.append(el("li", "", el("b", "", t.sigla), ": " + t.vuol)); return u; };

function colora(box, r) {
  box.replaceChildren();
  for (const p of r.passi) metti(box, el("span", p.tipo.replace(" ", "-"), p.tipo === "mancante" ? p.atteso : p.scritto || p.atteso));
}

// ---------- esercizi ----------
// Riconosci: suona un carattere, si tocca quello giusto.
function esRiconosci(box, {set, nuovi = [], quante = 20, fine}) {
  let n = 0, giuste = 0, ora = null, bloccato = false, coda = [];
  const conta = el("p", "conta"), griglia = el("div", "tastiera"), msg = el("div", "nota", "Tocca «Comincia», ascolta e tocca il carattere che hai sentito."), via = bott("▶ Comincia", "principale largo", () => { if (!ora) nuovo(); else if (bloccato) riascolta(); else suona(ora); });
  // Dopo un errore: si riascolta, poi si va avanti, anche se il suono viene interrotto.
  const riascolta = () => { const giro = n; suona(ora, {fine: () => dopo(500, () => { if (n === giro && bloccato && !inCorso) nuovo(); })}); };
  const tasti = new Map(set.map(c => { const b = bott(canone(c), "", () => scelta(c)); griglia.append(b); return [c, b]; }));
  const nuovo = () => {
    tasti.forEach(b => b.classList.remove("giusta", "sbagliata")); bloccato = false;
    if (n >= quante) { ora = null; praticato(); salva(); fine(Math.round(100 * giuste / quante)); return; }
    if (!coda.length) coda = mischia([...set, ...nuovi, ...nuovi]);
    ora = coda.pop(); n++; conta.textContent = `${n} di ${quante} · giuste ${giuste}`; via.textContent = "↻ Ripeti"; msg.textContent = "Che cosa hai sentito?"; suona(ora);
  };
  const scelta = c => {
    if (!ora || bloccato) return; bloccato = true; const ok = c === ora; contaCarattere(ora, ok); tasti.get(ora).classList.add("giusta");
    if (ok) { giuste++; msg.replaceChildren("Giusto. ", conSegni(ora)); const giro = n; dopo(900, () => { if (n === giro) nuovo(); }); } else { tasti.get(c).classList.add("sbagliata"); msg.replaceChildren("Era questo: riascoltalo. ", conSegni(ora)); dopo(350, riascolta); }
  };
  metti(box, conta, via, griglia, msg);
}
// ---------- scrivere col dito ----------
const conDito = () => S.imp.scrive === "dito";
let ridisegna = null;
const cambiaScrittura = () => bott(conDito() ? "Preferisco la tastiera" : "Preferisco scrivere col dito", "piccolo pieno", () => { S.imp.scrive = conDito() ? "tastiera" : "dito"; salva(); ridisegna?.(); });
const tratteggia = (c, tratti, k, spesso) => { c.lineCap = c.lineJoin = "round"; c.lineWidth = spesso; c.strokeStyle = "#fff"; for (const t of tratti) { c.beginPath(); t.forEach(([x, y], i) => i ? c.lineTo(x * k, y * k) : c.moveTo(x * k, y * k)); if (t.length === 1) c.lineTo(t[0][0] * k + 0.1, t[0][1] * k); c.stroke(); } };
// Il foglio: una lettera alla volta. Quando il dito resta sollevato per l'attesa scelta, la lettera è finita;
// se sembra a metà (una F senza trattini, una A senza traversa) si aspetta di più.
function lavagna({ammessi, noti, scritta}) {
  const cv = el("canvas", "lavagna"); cv.setAttribute("aria-label", "Foglio: scrivi col dito una lettera in stampatello"); let tratti = [], ora = null, dito = null, timer = null, w = 0, h = 0;
  const cx = cv.getContext("2d"), dpr = Math.min(3, devicePixelRatio || 1), opz = {noti, get miei() { return S.mano; }};
  const misura = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0); tratteggia(cx, tratti, 1, 7); };
  const pulisci = () => { clearTimeout(timer); tratti = []; ora = dito = null; if (cv.clientWidth) misura(); };
  const chiudi = () => { clearTimeout(timer); if (!tratti.length) return; const t = tratti, r = leggi(t, h || 200, ammessi, opz), W = w || 300, H = h || 200; pulisci(); if (r) scritta({...r, tratti: t, w: W, h: H}); else avviso("Era solo un tocco: scrivi la lettera più grande.", 2500); };
  const punto = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left - cv.clientLeft, e.clientY - r.top - cv.clientTop]; };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); if (dito !== null) return; if (!w || cv.clientWidth !== w) misura(); clearTimeout(timer); dito = e.pointerId; try { cv.setPointerCapture(dito); } catch { /* puntatore già rilasciato */ } ora = [punto(e)]; tratti.push(ora); tratteggia(cx, [ora], 1, 7); });
  cv.addEventListener("pointermove", e => { if (!ora || e.pointerId !== dito) return; const da = Math.max(0, ora.length - 1), c = e.getCoalescedEvents?.() ?? []; for (const q of c.length ? c : [e]) ora.push(punto(q)); tratteggia(cx, [ora.slice(da)], 1, 7); });
  const su = e => { if (!ora || e.pointerId !== dito) return; ora = dito = null; clearTimeout(timer); const s = leggi(tratti, h || 200, ammessi, opz)?.sospesa ?? 0; timer = setTimeout(() => { if (cv.isConnected) chiudi(); }, S.imp.attesa * 1000 * (1 + 1.3 * Math.min(1, s * 2))); };
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(n, su);
  // Sui telefoni meno recenti touch-action non basta: qui la pagina non deve scorrere mai.
  for (const n of ["touchstart", "touchmove"]) cv.addEventListener(n, e => e.preventDefault(), {passive: false});
  cv.addEventListener("contextmenu", e => e.preventDefault());
  if (window.ResizeObserver) new ResizeObserver(() => { if (cv.clientWidth && cv.clientWidth !== w) misura(); }).observe(cv);
  requestAnimationFrame(pulisci);
  return {nodo: cv, pulisci, chiudi, mostra: si => { cv.hidden = !si; pulisci(); if (si) requestAnimationFrame(() => { if (cv.isConnected) cv.scrollIntoView({block: "nearest"}); }); }, cancella: () => { if (!tratti.length) return false; pulisci(); return true; }};
}
// Quando corregge una lettura, l'app si ricorda com'è fatta la sua lettera (al massimo quattro esempi per carattere).
function imparaMano(car, tratti) { if (!tratti?.length || ".,".includes(car)) return; const v = S.mano[car] ?? (S.mano[car] = []); v.push(esempio(tratti)); if (v.length > 4) v.shift(); salva(); }
// Serie di cinque, come nelle dispense: insieme = false, una lettera alla volta; true, il gruppo intero di seguito (dettato).
function esSerie(box, {set, noti = set, nuovi = [], serie = 4, insieme = false, infinito = false, fine}) {
  let n = 0, giuste = 0, tot = 0, gruppo = [], caselle = [], qui = 0, stato = "fermo", borsa = [];
  const conta = el("p", "conta"), riga = el("div", "caselle"), msg = el("p", "nota"), fatte = el("div", "colonne"), ammessi = [...new Set([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", ...set])].filter(c => LEGGIBILI.includes(c));
  const pesca = () => { if (!borsa.length) borsa = mischia([...set, ...nuovi, ...nuovi]); return borsa.pop(); };
  const foglio = lavagna({ammessi, noti, scritta: r => { if (stato === "scrivi") metteIn(r); }});
  const via = bott("▶ Comincia", "principale", () => { if (stato === "fermo") nuova(); else if (stato === "scrivi") risuona(); else correggi(); });
  const salta = bott(insieme ? "Lascia vuota" : "Non l'ho capita", "", () => { if (stato === "scrivi") { foglio.pulisci(); metteIn(null); } });
  const canc = bott("⌫ Cancella", "", () => { if (foglio.cancella()) return; const k = prossimaVuota() < 0 ? 4 : qui - 1; if (k >= 0 && stato !== "fermo") riscrivi(k); });
  const comandi = el("div", "comandi", via, salta, canc);
  const risuona = () => suona(insieme ? gruppo.join("") : gruppo[qui] ?? "");
  const prossimaVuota = () => caselle.findIndex(c => c === undefined);
  const disegnaRiga = corretta => {
    riga.replaceChildren(); caselle.length = 5;
    for (let i = 0; i < 5; i++) {
      const c = caselle[i], q = gruppo[i], b = bott("", "casella", () => tocca(i)); b.disabled = stato === "fermo" || c === undefined || corretta;
      const cv = el("canvas", ""); cv.width = cv.height = 120; if (c?.tratti) { const x = cv.getContext("2d"), pt = c.tratti.flat(), x0 = Math.min(...pt.map(p => p[0])), x1 = Math.max(...pt.map(p => p[0])), y0 = Math.min(...pt.map(p => p[1])), y1 = Math.max(...pt.map(p => p[1])), z = Math.min(96 / Math.max(x1 - x0, c.h * 0.35), 96 / Math.max(y1 - y0, c.h * 0.35)); x.translate(60 - (x0 + x1) / 2 * z, 60 - (y0 + y1) / 2 * z); tratteggia(x, c.tratti, z, 9); }
      b.append(cv, el("small", "", c === undefined ? " " : c ? c.car : "–")); if (stato === "scrivi" && i === qui) b.classList.add("ora"); if (stato === "rileggi" && c?.incerti?.length > 1) b.classList.add("incerta");
      if (corretta) { const ok = c && stessaForma(c.car, q); b.classList.add(ok ? "giusta" : "sbagliata"); }
      b.setAttribute("aria-label", c === undefined ? `Casella ${i + 1} vuota` : c ? `Casella ${i + 1}: ho letto ${c.car}` : `Casella ${i + 1}: non capita`); riga.append(b);
    }
  };
  const metteIn = r => {
    if (qui > 4 || qui < 0) return; caselle[qui] = r; const succ = prossimaVuota(), era = qui;
    if (succ < 0) { qui = 5; stato = "rileggi"; zitto(); foglio.mostra(false); via.textContent = "Correggi"; salta.hidden = true; msg.textContent = "Ho letto queste lettere. Se una l'ho letta male, tocca la casella. Poi «Correggi»."; disegnaRiga(); return; }
    qui = succ; disegnaRiga(); if (!insieme && succ !== era) dopo(200, risuona);
  };
  const riscrivi = i => { foglio.mostra(true); caselle[i] = undefined; qui = i; stato = "scrivi"; via.textContent = "↻ Ripeti"; salta.hidden = false; msg.textContent = `Riscrivi la lettera numero ${i + 1}.`; disegnaRiga(); if (!insieme) dopo(200, risuona); };
  const tocca = i => {
    const c = caselle[i]; if (stato === "fermo") return; const f = $("foglio"), chiudi = () => { f.close(); }, scelte = el("div", "tastiera");
    for (const x of ammessi) scelte.append(bott(x, c?.incerti?.includes(x) ? "forse" : "", () => { caselle[i] = {...(c || {}), car: x, incerti: [x]}; if (c?.car !== x) imparaMano(x, c?.tratti); chiudi(); disegnaRiga(); }));
    f.replaceChildren(el("h2", "", "Che cosa hai scritto?"), el("p", "nota", "Rispondi con quello che hai scritto davvero: la correzione viene dopo."), scelte, el("div", "comandi", bott("Riscrivila", "", () => { chiudi(); riscrivi(i); }), bott("Va bene così", "principale", chiudi))); f.showModal();
  };
  const nuova = () => {
    if (!infinito && n >= serie) { praticato(); salva(); fine(tot ? Math.round(100 * giuste / tot) : 0); return; }
    n++; gruppo = Array.from({length: 5}, pesca); caselle = []; qui = 0; stato = "scrivi"; via.textContent = "↻ Ripeti"; salta.hidden = canc.hidden = false; foglio.mostra(true);
    conta.textContent = `${insieme ? "Gruppo" : "Serie"} ${n}${infinito ? "" : ` di ${serie}`}${tot ? ` · giuste ${giuste} su ${tot}` : ""}`; msg.textContent = insieme ? "Le cinque lettere arrivano di seguito. Scrivile una alla volta su tutto il foglio: ognuna va da sola nella sua casella." : "Ascolta, poi scrivi la lettera col dito, in stampatello. Quando sollevi il dito arriva la prossima.";
    correzione.replaceChildren(); disegnaRiga(); risuona();
  };
  const correzione = el("div", "");
  const correggi = () => {
    stato = "fermo"; let ok = 0; gruppo.forEach((q, i) => { const si = !!caselle[i] && stessaForma(caselle[i].car, q); contaCarattere(q, si); if (si) ok++; }); giuste += ok; tot += 5; salva(); if (infinito) praticato(); disegnaRiga(true);
    foglio.mostra(false); salta.hidden = canc.hidden = true; via.textContent = !infinito && n >= serie ? "Fine" : insieme ? "Gruppo successivo" : "Serie successiva"; msg.textContent = ok === 5 ? "Cinque su cinque: tutto giusto." : `${ok} su 5 giuste. Ecco che cosa era stato trasmesso:`;
    const r = conSegni(gruppo.join("")); r.classList.add("cinque"); [...r.children].forEach((x, i) => { if (!caselle[i] || !stessaForma(caselle[i].car, gruppo[i])) x.classList.add("errata"); });
    const sb = [...new Set(gruppo.filter((q, i) => !caselle[i] || !stessaForma(caselle[i].car, q)))]; correzione.replaceChildren(r, el("div", "comandi", ascolta(gruppo.join(""), "▶ Riascolta il gruppo"), ...sb.slice(0, 2).map(q => ascolta(`${q} ${q} ${q}`, `▶ Solo ${q}`))));
    fatte.append(el("span", ok === 5 ? "bene" : "", gruppo.join("")));
  };
  salta.hidden = canc.hidden = true; foglio.nodo.hidden = true; msg.textContent = insieme ? "Gruppi di cinque, come nei dettati dei corsi di telegrafia." : "Serie di cinque lettere: le scrivi, poi ti dico quali sono giuste."; disegnaRiga();
  metti(box, conta, riga, msg, correzione, foglio.nodo, comandi, fatte, cambiaScrittura());
}
// Scrivi quello che senti. voci: [{cw, it?}]
function esScrivi(box, {voci, fine, infinito, noti}) {
  let i = -1, giuste = 0, tot = 0, v = null, controllato = true;
  const conta = el("p", "conta"), inp = el("input", "risposta"); Object.assign(inp, {placeholder: "Scrivi quello che senti", autocomplete: "off", autocorrect: "off", autocapitalize: "characters", spellcheck: false}); inp.setAttribute("aria-label", "Quello che senti"); inp.readOnly = conDito();
  const foglio = conDito() ? lavagna({ammessi: LEGGIBILI, noti, scritta: r => { if (!v || controllato) return; const m = attaccato(v.cw); inp.value += m.includes(r.car) ? r.car : [...m].find(c => stessaForma(c, r.car)) ?? r.car; }}) : null;
  const sottoFoglio = foglio && el("div", "comandi", bott("Spazio", "", () => { inp.value += " "; }), bott("⌫ Cancella", "", () => { if (!foglio.cancella()) inp.value = inp.value.slice(0, -1); }));
  const foglioAperto = si => { if (foglio) { foglio.mostra(si); sottoFoglio.hidden = !si; } };
  const esito = el("div", "esito"), extra = el("div", "grande-testo");
  const via = bott("▶ Comincia", "principale", () => v && !controllato ? suona(v.cw) : nuovo()), ok = bott("Controlla", "", () => controlla());
  const nuovo = () => {
    if (!infinito && i + 1 >= voci.length) { praticato(); salva(); fine(tot ? Math.round(100 * giuste / tot) : 0); return; }
    v = infinito ? infinito() : voci[i + 1]; i++; controllato = false; inp.value = ""; esito.replaceChildren(); extra.replaceChildren(); via.textContent = "↻ Ripeti"; ok.hidden = false;
    conta.textContent = infinito ? `Esercizio ${i + 1}${tot ? ` · giuste ${Math.round(100 * giuste / tot)} %` : ""}` : `${i + 1} di ${voci.length}`; foglioAperto(true); if (!foglio) inp.focus({preventScroll: true}); suona(v.cw);
  };
  const controlla = () => {
    if (!v || controllato) return; foglio?.chiudi(); controllato = true; zitto(); foglioAperto(false); const r = valuta(v.cw, inp.value); colora(esito, r); giuste += r.lettere * r.percento / 100; tot += r.lettere;
    for (const p of r.passi) if (p.atteso && p.atteso !== " ") contaCarattere(p.atteso, p.tipo === "giusto");
    esito.append(el("small", "", r.percento === 100 ? "Tutto giusto." : `${r.percento} % giusto. Era:`), conSegni(v.cw));
    const li = elencoSigle(v.cw); if (v.it) extra.append(el("p", "", "Vuol dire: ", el("b", "", v.it), ".")); if (li) extra.append(li);
    extra.append(el("div", "comandi", ascolta(v.cw, "▶ Riascolta")));
    ok.hidden = true; via.textContent = "Avanti"; salva(); if (infinito) praticato();
  };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); controllato ? nuovo() : controlla(); } });
  ok.hidden = true; foglioAperto(false); metti(box, conta, inp, foglio?.nodo, sottoFoglio, el("div", "comandi", via, ok), esito, extra, cambiaScrittura());
}
// Scegli il significato (o il codice). voci: elementi del dizionario.
function esSignificato(box, {voci, verso = "senti", fine, conto = true}) {
  let i = 0, giuste = 0;
  const giro = () => {
    box.replaceChildren(); if (i >= voci.length) { praticato(); salva(); fine(Math.round(100 * giuste / voci.length), giuste); return; }
    const t = voci[i++], opz = scelte(t, TERMINI.filter(x => x.es)), lista = el("div", "scelte"), sotto = el("div", "");
    const testo = x => verso === "codice" ? x.sigla : x.vuol; let fatto = false;
    for (const o of opz) lista.append(bott(testo(o), "", b => {
      if (fatto) return; fatto = true; const ok = o === t; if (ok) giuste++; if (conto) segna(S.cod, t.sigla, ok); salva(); b.classList.add(ok ? "giusta" : "sbagliata"); [...lista.children][opz.indexOf(t)].classList.add("giusta");
      sotto.append(el("div", "scheda-sigla", el("h2", "", t.sigla), conSegni(inOnda(t.sigla)), descrizione(t)), bott("Avanti", "principale largo", giro)); suona(inOnda(t.sigla)); sotto.scrollIntoView({block: "nearest"});
    }));
    metti(box, el("p", "conta", `${i} di ${voci.length} · giuste ${giuste}`));
    if (verso === "senti") { metti(box, el("p", "grande-testo", "Ascolta: che cosa vuol dire?"), ascolta(inOnda(t.sigla), "↻ Ripeti", "largo")); suona(inOnda(t.sigla)); }
    else if (verso === "leggi") metti(box, el("div", "scheda-sigla", el("h2", "", t.sigla)));
    else metti(box, el("div", "scheda-sigla", el("dl", "", el("dt", "", "Quale sigla vuol dire"), el("dd", "", t.vuol))));
    metti(box, lista, sotto);
  };
  giro();
}
// Il tasto sullo schermo, con la lettura della mano.
let orologioTasto = null, tastoAttivo = null;
function tasto({cambia, atteso} = {}) {
  const t = {letto: "", segni: [], pause: []}; let int, libero = "", fermo = "", aperta = "", manca = "", giu = false, dito = null, ultimo = 0, da = 0, osc = null, gn = null; const meta = atteso && canone(atteso);
  const mostra = el("div", "battuto"), segniV = el("span", ""), b = el("button", "tasto", "Tasto"); b.type = "button"; b.setAttribute("aria-label", "Tasto Morse: tieni premuto per trasmettere");
  // All'inizio la velocità della mano non si sa: una E lenta e una T veloce durano uguale. Quando si sa che cosa va battuto
  // (atteso), si tiene la lettura che va d'accordo con l'inizio del testo (leggiBattuto).
  const aggiorna = (fine = false) => { const l = meta && leggiBattuto(manca, t.segni, giu ? t.pause : [...t.pause, fine ? 1e9 : performance.now() - da]), x = meta ? fermo + l.testo : libero; aperta = meta ? l.resto : int.inCorso || ""; if (x === t.letto) return; t.letto = x; mostra.textContent = canone(x); cambia?.(t); };
  t.azzera = () => { int = nuovoInterprete({punto: 1.2 / S.imp.ppmTasto, minimo: 8, lettera0: 3, scartaBrevi: 0}); libero = fermo = t.letto = aperta = ""; manca = meta; t.segni = []; t.pause = []; ultimo = performance.now(); mostra.textContent = ""; segniV.textContent = ""; cambia?.(t); };
  const passo = () => { const ora = performance.now(), dt = Math.round(ora - ultimo); if (dt <= 0) return; ultimo = ora; int.avanza(giu, dt); const r = int.prendi(); if (r.togli || r.metti) libero = applica(libero, r); aggiorna(); segniV.textContent = aperta.replace(/\./g, "•").replace(/-/g, "—"); };
  const premi = e => { e?.preventDefault?.(); if (giu) return; if (inCorso) zitto(); passo(); const ora = performance.now(); if (t.segni.length) t.pause.push(ora - da); da = ora; giu = true; b.classList.add("giu"); const c = contesto(); if (!osc) { osc = c.createOscillator(); gn = c.createGain(); gn.gain.value = 0; osc.connect(gn); gn.connect(c.destination); osc.start(); } osc.frequency.value = S.imp.tonoTasto; gn.gain.setTargetAtTime(0.5 * S.imp.volume, c.currentTime, 0.003); };
  const lascia = e => { e?.preventDefault?.(); if (!giu) return; passo(); const ora = performance.now(); t.segni.push(ora - da); da = ora; giu = false; b.classList.remove("giu"); gn.gain.setTargetAtTime(0, ctx.currentTime, 0.003); };
  b.addEventListener("pointerdown", e => { e.preventDefault(); if (dito !== null) return; dito = e.pointerId; try { b.setPointerCapture(dito); } catch { /* puntatore già rilasciato */ } premi(e); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, e => { if (e.pointerId !== dito) return; dito = null; lascia(e); });
  for (const n of ["touchstart", "touchmove"]) b.addEventListener(n, e => e.preventDefault(), {passive: false}); b.addEventListener("contextmenu", e => e.preventDefault());
  t.cancella = () => { passo(); int.cancella(); const r = int.prendi(); libero = applica(libero, r); if (meta) { fermo = aperta ? t.letto : t.letto.trimEnd().replace(/(<[A-Z]+>|.)$/, ""); let n = attaccato(fermo).length, k = 0; while (n > 0 && k < meta.length) if (meta[k++] !== " ") n--; manca = meta.slice(k).trimStart(); } t.segni = []; t.pause = []; t.letto = null; aggiorna(); };
  t.finito = () => { passo(); aggiorna(true); };
  t.spegni = () => { dito = null; lascia(); try { osc?.stop(); } catch { /* già fermo */ } };
  t.premi = premi; t.lascia = lascia;
  t.nodo = el("div", "", mostra, el("p", "conta", "Stai battendo: ", segniV), b, el("div", "comandi", bott("⌫ Cancella", "", () => t.cancella()), bott("Ricomincia", "", () => t.azzera())));
  spegniTasto(); tastoAttivo = t; t.azzera(); orologioTasto = setInterval(passo, 15);
  return t;
}
function spegniTasto() { clearInterval(orologioTasto); tastoAttivo?.spegni(); tastoAttivo = null; }
const scrive = () => ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
addEventListener("keydown", e => { if (e.code === "Space" && tastoAttivo && !scrive()) { e.preventDefault(); if (!e.repeat) tastoAttivo.premi(); } });
addEventListener("keyup", e => { if (e.code === "Space" && tastoAttivo && !scrive()) { e.preventDefault(); tastoAttivo.lascia(); } });
function giudizioMano(testo, t) {
  const g = giudica(testo, t.segni, t.pause); if (!g) return null;
  const u = el("ul", ""); g.consigli.forEach(c => u.append(el("li", "", c)));
  return el("div", "chicca", el("h3", "", "La tua mano"), el("p", "", `Circa ${g.ppm} parole al minuto${g.linea ? `; linea lunga ${g.linea.toFixed(1).replace(".", ",")} punti (giusto: 3)` : ""}.`), u);
}
function esBatti(box, {voci, fine}) {
  let i = 0, somma = 0;
  const giro = () => {
    spegniTasto(); box.replaceChildren(); if (i >= voci.length) { praticato(); salva(); fine(Math.round(somma / voci.length)); return; }
    const v = voci[i++], esito = el("div", "esito"), sotto = el("div", ""); let chiuso = false;
    const verifica = bott("Controlla", "principale largo", () => { if (chiuso) { giro(); return; } chiuso = true; t.finito(); const r = valuta(v.cw, t.letto, {spazi: false}); somma += r.percento; colora(esito, r); esito.append(el("small", "", `${r.percento} % giusto.`)); const g = giudizioMano(v.cw, t); if (g) sotto.append(g); verifica.textContent = "Avanti"; });
    const t = tasto({atteso: v.cw});
    const aiuto = el("p", "cw-testo", inMorse(v.cw).map(x => x.spazio ? "   " : x.codice.replace(/\./g, "•").replace(/-/g, "—")).join("  ")); aiuto.hidden = true;
    metti(box, el("p", "conta", `${i} di ${voci.length}`), el("p", "genere", "Batti"), conSigle(v.cw), v.it && el("p", "nota", v.it), el("div", "comandi", ascolta(v.cw, "▶ Senti come suona"), bott("Mostra i segni", "", b => { aiuto.hidden = !aiuto.hidden; b.textContent = aiuto.hidden ? "Mostra i segni" : "Nascondi i segni"; })), aiuto, t.nodo, verifica, esito, sotto);
  };
  giro();
}

// ---------- viste ----------
const VISTE = {
  home() {
    const n = prossima(), carta = (ico, nome, sotto, v, cl = "") => { const b = bott("", "mattoncino " + cl, () => vai(v)); const s = el("span", "ico"); s.innerHTML = svgIcona(ico); b.append(s, el("b", "", nome), el("small", "", sotto)); return b; };
    const scad = daRipassare(S.cod, TERMINI.filter(t => t.es && S.cod[t.sigla]).map(t => t.sigla), Date.now(), 99).length;
    return ["Corso CW", `Round Robin Labs™ · versione ${VERSIONE}`, el("div", "mattoncini",
      carta("guide", "Corso", LEZIONI.some(l => superata(l.n)) ? `Prosegui: lezione ${n}, ${LEZIONI[n - 1].titolo.toLowerCase()}` : "Sedici lezioni guidate, si parte da zero", "corso", "grande"),
      carta("cw", "Esercizi liberi", "Ascolta, batti, scrivi e ascolta", "liberi"), carta("codici", "Codice Q e sigle", scad ? `${scad} da ripassare` : "Impara e ripassa", "codici"),
      carta("stazione", "Simulatore di QSO", "Un corrispondente che risponde", "qso"), carta("registro", "Progressi", "Lettere, giorni, fonti", "progressi")),
      el("p", "nota", "In alto c'è sempre la riga con velocità e tono: toccala per cambiarli. Le sigle sottolineate in rosso si toccano per rivedere la spiegazione. Un quarto d'ora al giorno vale più di due ore la domenica.")];
  },
  corso() {
    const box = el("div", ""), p = prossima();
    for (const l of LEZIONI) { const b = bott("", `guida-carta lezione-riga${superata(l.n) ? " fatta" : ""}${l.n === p ? " prossima" : ""}`, () => vai("lezione", l.n)); const pr = S.lez[l.n]?.prova; b.append(el("span", "ico", superata(l.n) ? "✓" : String(l.n)), el("span", "scritta", el("b", "", l.titolo), el("small", "", (l.nuovi.length ? "Nuovi: " + l.nuovi.map(canone).join(" ") : l.termini.join(", ")) + (pr ? ` · prova ${pr} %` : "")))); metti(box, b); }
    return ["Corso", "Sedici lezioni da circa un quarto d'ora", el("p", "nota prima", "Ogni lezione si apre con un po' di storia o di tecnica. Passa alla successiva quando superi la prova con almeno il 90 %. Se sai già qualcosa, puoi aprire qualunque lezione."), box];
  },
  lezione(n, passo) {
    const l = LEZIONI[n - 1], st = lezione(n), box = el("div", "");
    const passi = [["storia", l.storia[0]], ...(l.nuovi.length ? [["suoni", "Suoni nuovi"], ["riconosci", "Scrivi"]] : []), ["dettato", "Dettato"], ["sigle", "Sigle"], ["ascolta", "Ascolta"], ["batti", "Batti"], ["prova", "Prova"]];
    const k = Math.max(0, passi.findIndex(p => p[0] === passo)), [id] = passi[k];
    const barra = el("div", "passi-lezione"); passi.forEach(([i, nome]) => { const b = bott(nome, `${i === id ? "attiva" : ""} ${st.passi[i] ? "fatto" : ""}`, () => vai("lezione", n, i, true)); if (i === id) { b.setAttribute("aria-current", "step"); requestAnimationFrame(() => b.scrollIntoView({block: "nearest", inline: "center"})); } barra.append(b); });
    const avanti = () => { st.passi[id] = 1; praticato(); salva(); const s = passi[k + 1]; s ? vai("lezione", n, s[0], true) : n < 16 ? vai("lezione", n + 1) : vai("qso"); };
    const prosegui = testo => bott(testo ?? (passi[k + 1] ? `Avanti: ${passi[k + 1][1].toLowerCase()}` : "Avanti"), "principale largo", avanti);
    const fatto = (testo, extra) => box.replaceChildren(el("div", "scheda-sigla", el("h2", "", testo), extra && el("p", "grande-testo", extra)), prosegui(), bott("Rifai", "largo", () => vai("lezione", n, id, true)));
    const noti = caratteri(n), tutte = LEZIONI.slice(0, n);
    if (id === "storia") { const d = el("div", "grande-testo"); d.append(el("p", "genere", l.storia[0]), el("h2", "guida-titolo", l.storia[1]), ...l.storia[2].map(t => el("p", "", t))); metti(box, d, el("div", "chicca", el("p", "genere", "Chicca"), el("h3", "", l.chicca[0]), el("p", "", l.chicca[1])), prosegui()); }
    if (id === "suoni") {
      const g = el("div", "suoni"); for (const c of l.nuovi) g.append(bott(conSegni(c), "", b => { [...g.children].forEach(x => x.classList.remove("suona")); b.classList.add("suona"); suona(`${c} ${c} ${c}`); }));
      metti(box, el("p", "grande-testo", "Tocca ogni carattere: lo senti tre volte. Sotto vedi i suoi punti e le sue linee. Guardali, poi chiudi gli occhi e ripeti il suono a voce: è quello che devi ricordare."), g, el("div", "comandi", ascolta(l.nuovi.map(c => `${c} ${c}`).join(" "), "▶ Tutti di seguito")), l.nuovi.some(c => c.startsWith("<")) && el("p", "nota", "AR, BT, SK, BK e KN sono segni di procedura: due lettere battute attaccate, senza pausa, come un suono unico. Li spieghiamo fra poco, in Sigle."), prosegui());
    }
    const scrivibili = noti.filter(c => LEGGIBILI.includes(c)), nuoviS = l.nuovi.filter(c => LEGGIBILI.includes(c));
    if (id === "riconosci") {
      const esito = p => fatto(`${p} %`, p >= 90 ? "Ottimo: li riconosci." : "Buon inizio. Sotto il 90 % conviene rifarlo, oppure allungare le pause dalla riga in alto.");
      if (conDito()) { const vecchi = mischia(scrivibili.filter(c => !nuoviS.includes(c))).slice(0, 14); esSerie(box, {noti: scrivibili, set: [...nuoviS, ...vecchi], nuovi: nuoviS, serie: 4, fine: esito}); if (l.nuovi.length > nuoviS.length) box.append(el("p", "nota", "I segni di procedura (AR, BT, SK, BK, KN) si imparano in Sigle: sono due lettere attaccate.")); }
      else { esRiconosci(box, {set: noti.length > 24 ? mischia([...l.nuovi, ...mischia(noti.filter(c => !l.nuovi.includes(c))).slice(0, 18 - l.nuovi.length)]) : noti, nuovi: l.nuovi, fine: esito}); box.append(cambiaScrittura()); }
    }
    if (id === "dettato") {
      const esito = p => fatto(`${p} %`, "Se una lettera ti scappa, lascia la casella vuota e resta con l'orecchio sulla prossima.");
      if (conDito()) esSerie(box, {set: scrivibili, nuovi: nuoviS, serie: 5, insieme: true, fine: esito});
      else esScrivi(box, {noti, voci: Array.from({length: 5}, () => ({cw: Array.from({length: 5}, () => nuoviS.length && Math.random() < 0.4 ? uno(nuoviS) : uno(scrivibili)).join("")})), fine: esito});
    }
    if (id === "sigle") {
      const ts = l.termini.map(termine); let i = 0;
      const carta = () => { box.replaceChildren(); if (i >= ts.length) { const q = ts.filter(t => t.es); esSignificato(box, {voci: mischia(q), verso: "senti", fine: (p, g) => fatto(`${g} su ${q.length}`, "Le ritrovi nel ripasso di «Codice Q e sigle», quando serve.")}); return; }
        const t = ts[i++]; metti(box, el("p", "conta", `Sigla nuova ${i} di ${ts.length}`), el("div", "scheda-sigla", el("h2", "", t.sigla), t.es && conSegni(inOnda(t.sigla)), descrizione(t), t.es && el("div", "comandi", ascolta(inOnda(t.sigla), "▶ La sigla"), t.es !== inOnda(t.sigla) && ascolta(t.es, "▶ L'esempio"))), bott(i < ts.length ? "Ho capito, avanti" : "Ho capito, mettimi alla prova", "principale largo", carta)); if (t.es) dopo(200, () => suona(inOnda(t.sigla))); };
      carta();
    }
    if (id === "ascolta") esScrivi(box, {noti, voci: [...mischia(l.parole).slice(0, 4).map(cw => ({cw})), ...l.frasi.map(([cw, it]) => ({cw, it}))], fine: p => fatto(`${p} %`, "Se una parola ti scappa, lasciala andare: riparti dalla lettera dopo.")});
    if (id === "batti") esBatti(box, {voci: [...l.nuovi.slice(0, 6).map(c => ({cw: c.startsWith("<") ? `${c} ${c} ${c}` : c.repeat(5), it: "riscaldamento: lo stesso segno, sempre uguale"})), {cw: uno(l.parole)}, ...mischia(l.frasi).slice(0, 2).map(([cw, it]) => ({cw, it}))], fine: p => fatto(`${p} %`, "Per il ritmo vale più la calma della velocità.")});
    if (id === "prova") {
      const soli = noti.filter(c => !c.startsWith("<")), nuo = l.nuovi.filter(c => !c.startsWith("<")), gr = () => Array.from({length: 5}, () => nuo.length && Math.random() < 0.4 ? uno(nuo) : uno(soli)).join("");
      metti(box, el("p", "grande-testo", "Sei ascolti, senza fretta: scrivi quello che senti. Con il 90 % la lezione è superata."));
      const b2 = el("div", ""); metti(box, b2);
      esScrivi(b2, {noti, voci: [...(l.nuovi.length ? [{cw: gr()}, {cw: gr()}] : mischia(tutte.flatMap(x => x.frasi)).slice(0, 2).map(([cw, it]) => ({cw, it}))), {cw: uno(l.parole)}, {cw: uno(tutte.flatMap(x => x.parole))}, ...mischia(l.frasi).slice(0, 2).map(([cw, it]) => ({cw, it}))],
        fine: p => { st.prova = Math.max(st.prova, p); if (p >= 90) st.passi.prova = 1; salva(); if (p >= 90) fatto(`${p} %: superata`, n < 16 ? "Puoi passare alla lezione successiva." : "Hai finito il corso. Adesso il simulatore di QSO, poi la radio vera."); else { box.replaceChildren(el("div", "scheda-sigla", el("h2", "", `${p} %`), el("p", "grande-testo", "Ci sei quasi: serve il 90 %. Ripassa i suoni nuovi, allunga le pause e riprova.")), bott("Riprova", "principale largo", () => vai("lezione", n, "prova", true)), bott("Torna a «Ascolta»", "largo", () => vai("lezione", n, "ascolta", true))); } }});
    }
    return [`Lezione ${n}`, l.titolo, barra, box];
  },
  liberi(scheda = "ascolta") {
    const box = el("div", ""), sch = el("div", "sotto"); for (const [i, t] of [["ascolta", "Ascolta"], ["batti", "Batti"], ["scrivi", "Scrivi e ascolta"]]) sch.append(bott(t, "sottoscheda" + (i === scheda ? " attiva" : ""), () => vai("liberi", i, null, true)));
    if (scheda === "ascolta") {
      const tipo = el("select"), fino = el("select"); for (const [v, t] of [["gruppi", "Dettato a gruppi di cinque"], ["lettere", "Serie di cinque, una alla volta"], ["parole", "Parole italiane"], ["sigle", "Sigle e codice Q"], ["frasi", "Frasi da QSO"], ["nominativi", "Nominativi"], ["numeri", "Numeri e rapporti"], ["deboli", "I miei caratteri deboli"]]) { const o = el("option", "", t); o.value = v; tipo.append(o); }
      for (const l of LEZIONI) { const o = el("option", "", `Lezione ${l.n}`); o.value = l.n; fino.append(o); } fino.value = S.imp.fino ?? prossima(); tipo.value = S.imp.tipo ?? "gruppi";
      const es = el("div", "");
      const parti = () => {
        zitto(); generazione++; const n = +fino.value; S.imp.fino = n; S.imp.tipo = tipo.value; salva(); es.replaceChildren(); const soli = caratteri(n).filter(c => !c.startsWith("<")), ll = LEZIONI.slice(0, n), sig = terminiFino(n).map(termine).filter(t => t.es);
        const deb = soli.filter(c => { const v = S.car[c]; return v?.length > 3 && v.reduce((a, b) => a + b, 0) / v.length < 0.9; });
        const gruppo = (a, q) => Array.from({length: q}, () => uno(a)).join("");
        if (tipo.value === "deboli" && !deb.length) { es.append(el("p", "grande-testo", "Per ora non ci sono caratteri deboli: servono almeno quattro ascolti di un carattere, con meno del 90 % di risposte giuste.")); return; }
        const fai = {gruppi: () => ({cw: gruppo(soli, 5)}), lettere: () => ({cw: uno(soli)}), parole: () => ({cw: uno(ll.flatMap(l => l.parole))}), sigle: () => { const t = uno(sig); return {cw: inOnda(t.sigla)}; }, frasi: () => { const [cw, it] = uno(ll.flatMap(l => l.frasi)); return {cw, it}; }, nominativi: () => { const c = corrispondente(); return {cw: c.call, it: `un nominativo inventato, prefisso di ${c.qthIt}`}; }, numeri: () => Math.random() < 0.5 ? {cw: `${uno(["4", "5"])}${uno([..."3456789"])}9`, it: "un rapporto RST"} : {cw: gruppo([..."0123456789"], 4)}, deboli: () => ({cw: gruppo(deb, 4)})}[tipo.value];
        const scr = soli.filter(c => LEGGIBILI.includes(c));
        if (conDito() && ["gruppi", "lettere", "deboli"].includes(tipo.value)) esSerie(es, {noti: scr, set: tipo.value === "deboli" ? deb.filter(c => LEGGIBILI.includes(c)) : scr, insieme: tipo.value !== "lettere", infinito: true});
        else esScrivi(es, {infinito: fai, noti: ["parole", "frasi", "gruppi", "lettere"].includes(tipo.value) ? soli : undefined});
      };
      tipo.addEventListener("change", parti); fino.addEventListener("change", parti);
      metti(box, el("div", "campi", el("label", "", "Che cosa ascolti", tipo), el("label", "", "Caratteri fino alla", fino)), es); parti();
    }
    if (scheda === "batti") {
      const inp = el("input", "risposta"); Object.assign(inp, {placeholder: "Testo da battere (facoltativo)", autocomplete: "off", autocorrect: "off", autocapitalize: "characters", spellcheck: false}); inp.setAttribute("aria-label", "Testo da battere"); const esito = el("div", "esito"), sotto = el("div", ""); const t = tasto();
      metti(box, el("p", "grande-testo", "Batti quello che vuoi: l'app lo legge. Se scrivi un testo, alla fine giudica anche il ritmo."), inp, el("div", "comandi", bott("Proponi una frase", "", () => { inp.value = canone(uno(LEZIONI.slice(0, prossima()).flatMap(l => l.frasi))[0]); t.azzera(); esito.replaceChildren(); sotto.replaceChildren(); }), bott("▶ Senti", "", () => suona(inp.value || "CQ"))), t.nodo,
        bott("Controlla", "principale largo", () => { sotto.replaceChildren(); const att = inp.value || t.letto; if (!t.letto.trim()) { esito.replaceChildren(el("small", "", "Batti qualcosa, poi tocca «Controlla».")); return; } const r = valuta(att, t.letto, {spazi: false}); colora(esito, r); if (inp.value) esito.append(el("small", "", `${r.percento} % giusto.`)); const g = giudizioMano(attaccato(att), t); const li = elencoSigle(canone(t.letto)); if (g) sotto.append(g); if (li) sotto.append(el("div", "chicca", el("h3", "", "Che cosa hai detto"), li)); praticato(); salva(); }), esito, sotto);
    }
    if (scheda === "scrivi") {
      const ta = el("textarea"); Object.assign(ta, {rows: 4, placeholder: "Scrivi qui: una frase, il tuo nominativo, un messaggio", spellcheck: false}); ta.setAttribute("aria-label", "Testo da trasformare in Morse"); const sotto = el("div", "");
      const agg = () => { sotto.replaceChildren(); const no = nonTrasmissibili(ta.value); if (no.length) sotto.append(el("p", "nota avviso-testo", "In Morse non si trasmettono: " + no.join(" "))); const li = elencoSigle(normalizza(ta.value)); if (li) sotto.append(el("div", "chicca", el("h3", "", "Sigle nel testo"), li)); };
      ta.addEventListener("input", agg);
      metti(box, el("p", "grande-testo", "Scrivi un testo e ascoltalo in Morse, alla velocità e al tono che vuoi."), ta, el("div", "comandi", bott("▶ Ascolta", "principale", () => ta.value.trim() ? suona(ta.value) : avviso("Prima scrivi qualcosa.")), bott("■ Ferma", "", zitto), bott("Velocità e tono", "", () => apriSuono(true))), el("p", "nota", "Per i segni di procedura scrivi fra < >: <AR>, <SK>, <BT>."), sotto);
    }
    return ["Esercizi liberi", "Scegli tu che cosa e quanto", sch, box];
  },
  codici(filtro = "q") {
    const box = el("div", ""), sch = el("div", "sotto"); const gruppi = {q: "Codice Q", sigle: "Sigle", proc: "Procedura", alfabeto: "Alfabeto"}; sch.classList.add("quattro"); for (const g in gruppi) sch.append(bott(gruppi[g], "sottoscheda" + (g === filtro ? " attiva" : ""), () => vai("codici", g, null, true)));
    if (filtro === "alfabeto") { for (const [t, cc] of [["Lettere", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"], ["Cifre", "1234567890"], ["Segni", ".,?/"]]) { const g = el("div", "suoni alfabeto"); for (const c of cc) g.append(bott(conSegni(c), "", () => suona(c))); metti(box, el("h2", "titoletto", t), g); } return ["Alfabeto Morse", "Tocca un carattere per sentirlo", sch, box]; }
    const mie = TERMINI.filter(t => t.gruppo === filtro), chiavi = mie.filter(t => t.es).map(t => t.sigla), elenco = el("div", "");
    const via = verso => { const v = daRipassare(S.cod, chiavi, Date.now(), 8).map(termine); if (!v.length) { avviso("Tutto ripassato: torna domani, oppure scorri l'elenco."); return; } const e = el("div", ""); box.replaceChildren(e); scrollTo(0, 0); esSignificato(e, {voci: v, verso, fine: (p, g) => box.replaceChildren(el("div", "scheda-sigla", el("h2", "", `${g} su ${v.length}`), el("p", "grande-testo", "Quelle sbagliate tornano subito; quelle giuste fra uno, tre, sette giorni e così via.")), bott("Ancora", "principale largo", () => via(verso)), bott("Torna all'elenco", "largo", () => vai("codici", filtro, null, true)))}); };
    for (const t of mie) { const v = voce(S.cod, t.sigla), b = bott("", "guida-carta", () => spiega(t)); b.append(el("span", "ico", el("b", "", t.sigla)), el("span", "scritta", el("small", "", t.vuol), el("small", "", `Lezione ${lezioneDi(t.sigla)}${v.viste ? v.s >= 3 ? " · la sai" : " · da ripassare" : ""}`))); elenco.append(b); }
    metti(box, el("p", "nota prima", `Ne sai ${sapute(S.cod, chiavi)} su ${chiavi.length}. Il ripasso ti propone prima quelle che sbagli.`), el("div", "comandi grandi", bott("Senti e indovina", "principale", () => via("senti")), bott("Leggi e indovina", "", () => via("leggi"))), el("div", "comandi", bott("Dal significato alla sigla", "", () => via("codice"))), el("h2", "titoletto", "Elenco: tocca per la spiegazione"), elenco);
    return ["Codice Q e sigle", "Che cosa vuol dire, da dove viene, come si usa", sch, box];
  },
  qso() {
    const box = el("div", ""), c = {ruolo: S.imp.ruolo ?? "rispondo", guida: S.imp.guida ?? "si", modo: S.imp.modo ?? "scrivi"};
    const campo = (nome, k, ph) => { const i = el("input"); Object.assign(i, {value: S.profilo[k], placeholder: ph, autocomplete: "off", autocorrect: "off", autocapitalize: "characters", spellcheck: false}); i.addEventListener("input", () => { S.profilo[k] = normalizza(i.value); salva(); }); return el("label", "", nome, i); };
    const sel = (nome, k, opz) => { const s = el("select"); for (const [v, t] of opz) { const o = el("option", "", t); o.value = v; s.append(o); } s.value = c[k]; s.addEventListener("change", () => { c[k] = S.imp[k] = s.value; salva(); }); return el("label", "", nome, s); };
    metti(box, el("p", "grande-testo", "Un corrispondente inventato ti risponde in Morse. Capisce anche le richieste: QRS (più lento), QRQ (più veloce), AGN (ripeti), QTH?, NAME?, RST?."), el("h2", "titoletto", "Chi sei"), el("div", "campi", campo("Nominativo", "call", "IU1XJQ"), campo("Nome", "nome", "MARIO"), campo("Località", "qth", "ALBA")),
      el("h2", "titoletto", "Come vuoi fare"), el("div", "campi uno", sel("Chi comincia", "ruolo", [["rispondo", "Chiama lui: io rispondo al CQ"], ["chiamo", "Chiamo io CQ"]]), sel("Aiuto", "guida", [["si", "Con il copione"], ["no", "Da solo"]]), sel("Come trasmetti", "modo", [["scrivi", "Scrivendo"], ["tasto", "Con il tasto"]])),
      bott("Comincia", "principale largo", () => { const no = nonTrasmissibili(io().call + io().nome + io().qth); if (no.length) { avviso("In Morse non si trasmettono: " + no.join(" ")); return; } partita(box, c); }), el("p", "nota", "Nominativi e nomi sono inventati: se ne esiste uno uguale è un caso. Il simulatore non trasmette nulla per radio."));
    return ["Simulatore di QSO", "Prova un collegamento intero", box];
  },
  progressi() {
    const giorni = Object.keys(S.giorni).sort(); let fila = 0; const d = new Date(); if (!S.giorni[oggi()]) d.setDate(d.getDate() - 1);
    for (;; d.setDate(d.getDate() - 1)) { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; if (!S.giorni[k]) break; fila++; }
    const num = (n, t) => el("div", "", el("b", "", String(n)), el("small", "", t)), let_ = el("div", "lettere-stato");
    for (const c of caratteri(16)) { const v = S.car[c] ?? S.car[canone(c)]; if (!v?.length) continue; const p = Math.round(100 * v.reduce((a, b) => a + b, 0) / v.length), i = el("i"); i.style.width = p + "%"; if (p < 90) i.style.background = "var(--rosso)"; let_.append(el("div", "", canone(c), el("small", "", p + " %"), el("div", "barretta", i))); }
    const fonti = el("ol", "fonti-corso"); for (const [t, f, u] of FONTI) { const a = el("a", "", f); a.href = u; a.target = "_blank"; a.rel = "noopener"; fonti.append(el("li", "", t + ": ", a)); }
    const tutteQ = TERMINI.filter(t => t.es).map(t => t.sigla);
    return ["Progressi", "Restano solo su questo telefono", el("div", "numeri", num(LEZIONI.filter(l => superata(l.n)).length + "/16", "lezioni superate"), num(fila, "giorni di fila"), num(giorni.length, "giorni di pratica"), num(sapute(S.cod, tutteQ) + "/" + tutteQ.length, "sigle che sai"), num(S.qso, "QSO simulati"), num(Object.keys(S.car).length, "caratteri ascoltati")),
      el("h2", "titoletto", "Caratteri"), let_.children.length ? let_ : el("p", "nota", "Qui vedrai quanto riconosci ogni carattere, negli ultimi venti ascolti."), el("h2", "titoletto", "Fonti del corso"), el("p", "nota prima", "Controllate il 25/12/2026. Per aprirle serve internet."), fonti,
      el("h2", "titoletto", "Ricominciare"), bott("Azzera i progressi", "largo", b => { if (b.dataset.si) { S.lez = {}; S.car = {}; S.cod = {}; S.giorni = {}; S.mano = {}; S.qso = 0; salva(); vai("progressi", null, null, true); } else { b.dataset.si = 1; b.textContent = "Tocca di nuovo per azzerare davvero"; setTimeout(() => { delete b.dataset.si; b.textContent = "Azzera i progressi"; }, 4000); } })];
  }
};
// Una partita del simulatore.
function partita(box, c) {
  const lui = corrispondente(Math.random, io().call), q = nuovoQso({ruolo: c.ruolo, io: io(), lui, ppm: S.imp.ppm}); let mostrato = false;
  const dial = el("div", "dialogo"), sotto = el("div", ""); box.replaceChildren(dial, sotto);
  const sente = m => {
    const tx = el("div", ""), v = {ppm: m.ppm, eff: Math.min(S.imp.eff + 4, m.ppm), mano: 0.08}; tx.hidden = true; tx.append(conSigle(m.messaggio.cw), el("p", "nota", m.messaggio.it));
    const b = el("div", "battuta lui", el("span", "chi", "Il corrispondente"), el("div", "comandi", bott("↻ Riascolta", "", () => suona(m.messaggio.cw, v)), bott("Mostra il testo", "", x => { tx.hidden = !tx.hidden; mostrato = true; x.textContent = tx.hidden ? "Mostra il testo" : "Nascondi il testo"; })), tx); dial.append(b); suona(m.messaggio.cw, v);
  };
  const turno = () => {
    spegniTasto(); sotto.replaceChildren(); if (q.finito) { fineQso(); return; }
    const s = q.suggerimento();
    if (c.guida === "si" && s) sotto.append(el("div", "chicca", el("p", "genere", "Copione"), conSigle(s.cw), el("p", "", s.it), el("div", "comandi", ascolta(s.cw, "▶ Senti come suona"))));
    let t = null, inp = null; const manda = () => {
      t?.finito(); const testo = t ? t.letto : inp.value; if (!attaccato(testo)) { avviso(t ? "Batti il tuo messaggio, poi tocca «Passo»." : "Scrivi il tuo messaggio, poi tocca «Passo»."); return; }
      const g = t && c.guida === "si" && s ? giudizioMano(s.cw, t) : null; dial.append(el("div", "battuta tu", el("span", "chi", "Tu"), conSigle(canone(testo)), g));
      const vaiAvanti = () => { const r = q.rispondi(testo); if (r.consigli.length) { const u = el("ul", ""); r.consigli.forEach(x => u.append(el("li", "", x))); dial.append(el("div", "richiamo nell-app", el("span", "etichetta", "Consigli"), u)); } if (r.messaggio) sente(r); turno(); sotto.scrollIntoView({block: "start", behavior: "smooth"}); };
      if (t) vaiAvanti(); else { sotto.replaceChildren(el("p", "conta", "Stai trasmettendo…"), bott("Salta", "", zitto)); const gen = generazione; suona(testo, {eff: S.imp.ppm, fine: () => { if (gen === generazione) dopo(300, vaiAvanti); }}); }
    };
    if (c.modo === "tasto") { t = tasto({atteso: c.guida === "si" && s ? s.cw : null}); sotto.append(t.nodo); } else { inp = el("textarea"); Object.assign(inp, {rows: 3, placeholder: "Il tuo messaggio", spellcheck: false, autocapitalize: "characters"}); inp.setAttribute("aria-label", "Il tuo messaggio"); sotto.append(inp); }
    sotto.append(el("div", "comandi", bott("Passo", "principale", manda), bott("Chiudi il QSO", "", () => vai("qso", null, null, true))));
  };
  const fineQso = () => {
    S.qso++; praticato(); salva(); const campi = {}, form = el("div", "campi"); for (const [k, n] of [["call", "Il suo nominativo"], ["rst", "Il rapporto che ti ha dato"], ["nome", "Il suo nome"], ["qth", "La sua località"]]) { campi[k] = el("input"); Object.assign(campi[k], {autocomplete: "off", autocorrect: "off", spellcheck: false}); form.append(el("label", "", n, campi[k])); } const es = el("div", "");
    sotto.append(el("h2", "titoletto", "Collegamento finito: che cosa hai capito?"), form, bott("Controlla", "principale largo", b => { b.hidden = true; let ok = 0; const u = el("ul", ""); for (const [k, n] of [["call", "Nominativo"], ["rst", "Rapporto"], ["nome", "Nome"], ["qth", "Località"]]) { const g = attaccato(campi[k].value) === attaccato(lui[k]); ok += g; u.append(el("li", "", `${n}: `, el("b", "", lui[k]), g ? " (giusto)" : campi[k].value ? ` (hai scritto ${campi[k].value.toUpperCase()})` : " (non scritto)")); } es.append(el("div", "chicca", el("h3", "", `${ok} su 4`), u, el("p", "", ok === 4 ? mostrato ? "Tutto giusto. La prossima volta prova senza mostrare il testo." : "Tutto giusto, a orecchio: questo QSO è da mettere a log." : "Quando un dato ti sfugge, chiedilo: QTH?, NAME?, RST? oppure PSE AGN."))); }), es, bott("Un altro QSO", "largo", () => { generazione++; partita(box, c); }), bott("Torna all'inizio", "largo", () => vai("home")));
  };
  const i = q.inizio(); if (i.messaggio) sente(i); turno();
}

// ---------- navigazione ----------
let profondo = 0, daRicaricare = false;
function disegna(st) {
  generazione++; zitto(); spegniTasto(); if ($("foglio").open) $("foglio").close(); $("suono").hidden = true; $("apri-suono").setAttribute("aria-expanded", false);
  if (daRicaricare && st.v === "home") { location.reload(); return; }
  profondo = st.d ?? 0; ridisegna = () => disegna(st); const v = VISTE[st.v] ? st.v : "home", [t, s, ...corpo] = VISTE[v](st.a ?? undefined, st.b ?? undefined);
  $("titolo").textContent = t; $("sottotitolo").textContent = s; $("indietro").hidden = v === "home"; $("vista").replaceChildren(...corpo.filter(Boolean)); scrollTo(0, 0); rigaSuono();
}
function vai(v, a = null, b = null, sostituisci = false) { const st = {v, a, b, d: sostituisci ? profondo : profondo + 1}; history[sostituisci ? "replaceState" : "pushState"](st, ""); disegna(st); }
addEventListener("popstate", e => { if ($("foglio").open) $("foglio").close(); disegna(e.state ?? {v: "home", d: 0}); });
$("indietro").addEventListener("click", () => profondo > 0 ? history.back() : vai("home", null, null, true));
$("apri-suono").addEventListener("click", () => apriSuono($("suono").hidden));
$("foglio").addEventListener("click", e => { if (e.target === $("foglio")) $("foglio").close(); });
$("foglio").addEventListener("close", zitto);
document.addEventListener("visibilitychange", () => { if (document.hidden) { zitto(); tastoAttivo?.lascia(); try { sveglia?.stop(); } catch { /* già fermo */ } sveglia = null; ctx?.suspend?.().catch(() => {}); } });
history.replaceState({v: "home", d: 0}, ""); disegna({v: "home", d: 0});
navigator.storage?.persist?.().catch(() => {});
// Versione nuova: arriva mentre l'app è aperta e si carica da sola appena sei nella pagina iniziale.
if ("serviceWorker" in navigator) {
  const vecchia = !!navigator.serviceWorker.controller; let ricarico = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (!vecchia || ricarico) return; ricarico = true; if (profondo === 0 && $("suono").hidden) location.reload(); else { daRicaricare = true; avviso("È arrivata una versione nuova dell'app: si carica quando torni alla pagina iniziale."); } });
  navigator.serviceWorker.register("./sw.js", {updateViaCache: "none"}).then(r => document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
}
