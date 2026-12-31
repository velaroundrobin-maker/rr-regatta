// Corso CW · Round Robin Labs™ · le schermate.
import {inMorse, tempi, applica, nuovoInterprete, normalizza, nonTrasmissibili, decodificaCodice} from "../../radio/js/morse.mjs";
import {pianifica} from "../../radio/js/suono.mjs";
import {LEZIONI, FONTI, FRASI, caratteri, nuoviDi, paroleFino, paroleDi, paroleFinoA} from "./lezioni.mjs";
import {TERMINI, PRIMA, DODICI, PROCEDURA, termine, inOnda} from "./termini.mjs";
import {valuta, attaccato, canone} from "./testo.mjs";
import {DA_CAPIRE, nuovoQso, corrispondente} from "./qso.mjs";
import {segna, giroDi, sapute, scelte, voce} from "./ripasso.mjs";
import {giudica, giudicaRiga, leggiBattuto, leggiLettera, SOGLIA} from "./mano.mjs";
import {errore, sbagliate, peggiori, pesata, serieRipasso} from "./deboli.mjs";
import {VALORI, fascia, nei} from "./valori.mjs";
import {SCAFFALI, BANDE, CREDITO, mestiereDi, adesso} from "./letture.mjs";
import {cielo, tasto as disegnoTasto} from "./disegni.mjs";
import {ESERCIZI, esercizioLibro, gruppi as gruppiLibro, canto} from "./manuale.mjs";
import {leggi, stessaForma, esempio, LEGGIBILI} from "./scrittura.mjs";
import {RADIO, NOME, capisce, ascolta as ascoltaVoce, smetti, parla, zittisci} from "./voce.mjs";

const VERSIONE = "0.8.1", CHIAVE = "rr-corso-cw";
const $ = id => document.getElementById(id);
const el = (tag, cl, ...figli) => { const e = document.createElement(tag); if (cl) e.className = cl; e.append(...figli.filter(f => f != null && f !== false)); return e; };
const metti = (dove, ...figli) => dove.append(...figli.filter(f => f != null && f !== false));
const bott = (testo, cl, fare) => { const b = el("button", cl, testo); b.type = "button"; b.addEventListener("click", () => fare(b)); return b; };
const uno = a => a[Math.floor(Math.random() * a.length)];
const mischia = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
// Fra poco, se nel frattempo non si è cambiata pagina; a schermo spento si aspetta che si riaccenda.
const dopo = (ms, f) => { const t = generazione, fai = () => { if (t !== generazione) return; if (document.hidden) document.addEventListener("visibilitychange", fai, {once: true}); else f(); }; setTimeout(fai, ms); };

// ---------- memoria ----------
const S = {imp: {ppm: 20, eff: 8, tono: 700, volume: 0.8, timbro: "pura", ppmTasto: 10, disturbo: 0, scrive: "dito", attesa: 1, fino: 0, luci: "auto"}, corso: {}, ultima: [1, 0], profilo: {call: "IU1XJQ", nome: "", qth: ""}, car: {}, bat: {}, scambi: {car: {}, bat: {}}, cod: {}, giorni: {}, mano: {}, libro: {}, foglio: 1, punto: 0, qso: 0, dati: 5};
try {
  const s = JSON.parse(localStorage.getItem(CHIAVE) || "{}"); for (const k in s) S[k] = typeof S[k] === "object" && !Array.isArray(S[k]) ? {...S[k], ...s[k]} : s[k];
  if (s.dati !== undefined && s.dati < 3 || s.imp && s.dati === undefined) { if (S.imp.attesa === 0.8) S.imp.attesa = 1; if (S.imp.scrive === "tastiera") S.imp.scrive = "tasti"; }
  // Fino alla 0.4 le lezioni erano dieci, da quattro caratteri: ognuna ora ne vale due. L'ascolto resta, la scrittura è da fare.
  if (!(s.dati >= 4)) { const v = s.corso ?? {}; S.corso = {}; for (const [k, x] of Object.entries(v)) if (x?.meglio > 0) for (const n of [2 * k - 1, 2 * k]) if (n <= LEZIONI.length) S.corso[n] = {asc: x.meglio}; delete S.lez; }
  // Con la 0.8 le lezioni seguono l'ordine del manuale: ogni lezione nuova eredita il risultato più basso delle sue due lettere.
  if (s.corso && !(s.dati >= 5)) {
    const PRIMA8 = ["ET", "AN", "IM", "UD", "SO", "VB", "H5", "GQ", "WJ", "12", "KX", "RP", "LF", "89", "CY", "37", "Z0", "46", "?/"], v = S.corso, di = c => v[PRIMA8.findIndex(x => x.includes(c)) + 1] ?? {}; S.corso = {};
    for (const l of LEZIONI) for (const k of ["asc", "scr"]) { const x = [...l.nuovi].map(c => di(c)[k]); if (x.every(y => y != null)) (S.corso[l.n] ??= {})[k] = Math.min(...x); }
    S.ultima = [LEZIONI.find(l => !(S.corso[l.n]?.asc >= 90 && S.corso[l.n]?.scr >= 90))?.n ?? LEZIONI.length, 0]; S.imp.fino = 0;
  }
  S.dati = 5;
  for (const k of ["ppm", "tono", "ppmTasto", "eff"]) S.imp[k] = nei(k, S.imp[k]); delete S.imp.tonoTasto; // come nelle radio, un tono solo: il tasto suona come quello che si ascolta
} catch { /* memoria non leggibile: si parte da capo */ }
let avvisato = false;
const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(S)); } catch { if (!avvisato) { avvisato = true; avviso("Il telefono non salva i progressi: libera spazio o esci dalla navigazione in incognito."); } } };
const oggi = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const praticato = () => { S.giorni[oggi()] = (S.giorni[oggi()] ?? 0) + 1; };
// Gli ultimi venti tentativi di ogni carattere: car = a sentirlo, bat = a scriverlo in Morse.
const conta20 = (dove, c, ok) => { const v = S[dove][c] ?? (S[dove][c] = []); v.push(ok ? 1 : 0); if (v.length > 20) v.shift(); };
// Per ogni lezione il miglior risultato dell'ascolto e della scrittura, in percento.
const corso = n => S.corso[n] ?? (S.corso[n] = {});
const fatta = n => S.corso[n]?.asc != null && S.corso[n]?.scr != null, bene = n => (S.corso[n]?.asc ?? 0) >= 90 && (S.corso[n]?.scr ?? 0) >= 90;
const io = () => ({call: S.profilo.call || "IU1XJQ", nome: S.profilo.nome || "MARIO", qth: S.profilo.qth || "ALBA"});
// Quello che cambia da solo lo legge anche chi usa il lettore di schermo.
const avvisa = n => { n.setAttribute("role", "status"); return n; };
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
function zitto() { smetti(); zittisci(); if (!inCorso) return; const f = inCorso; inCorso = null; clearTimeout(f.t); f.ferma?.(); f.fine?.(false); }
// Due note leggere, diverse dal Morse: vogliono dire «giusto» anche a chi non guarda.
function campanella() { const c = contesto(); if (c.state !== "running") return; [[1175, 0], [1568, 0.09]].forEach(([f, d]) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + d; o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16 * S.imp.volume, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.18); }); }
let bufferRumore = null;
function rumore(c, quanto, f) {
  if (!bufferRumore) { bufferRumore = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = bufferRumore.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
  s.buffer = bufferRumore; s.loop = true; b.type = "bandpass"; b.frequency.value = f; b.Q.value = 1.5; g.gain.value = quanto;
  s.connect(b); b.connect(g); g.connect(c.destination); s.start(); return s;
}
// Suona un testo; mano > 0: irregolarità di chi batte a mano. fine(true) quando ha suonato tutto.
// Nota pura, come esce dalla radio, oppure morbida: la stessa nota con un po' di corpo.
let onda = null;
const timbra = (c, o) => { if (S.imp.timbro === "morbida") o.setPeriodicWave(onda ??= c.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.28, 0.12, 0.05]))); else o.type = "sine"; };
function suona(testo, {ppm = S.imp.ppm, eff = Math.min(S.imp.eff, ppm), mano = 0, fine} = {}) {
  zitto();
  const c = contesto(), i = S.imp;
  const seq = tempi(inMorse(testo), ppm, eff).map(x => mano ? {...x, durata: x.durata * (1 + mano * (2 * Math.random() - 1))} : x);
  if (!seq.length) { fine?.(true); return; }
  const mio = inCorso = {fine}, chiesto = performance.now();
  // Si comincia solo quando l'audio del telefono è davvero partito, altrimenti le prime lettere si perdono.
  const parti = () => {
    if (inCorso !== mio) return;
    if (c.state !== "running") { if (performance.now() - chiesto > 3000) { zitto(); avviso("L'audio del telefono non è partito: tocca di nuovo «Ripeti» o «Ascolta»."); return; } mio.t = setTimeout(parti, 40); return; }
    const p = pianifica(c, seq, c.currentTime + (tieniSveglio(c) ? 0.45 : 0.15), {f: i.tono, volume: i.volume * (i.disturbo ? 0.6 : 1), rampa: 0.006}); timbra(c, p.osc);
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

function rigaSuono() { const i = S.imp, b = $("apri-suono"); b.innerHTML = '<svg class="icona" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6l-5 4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>'; b.append(el("span", "nascosto", "Suono e schermo: "), el("span", "", `${i.ppm} ppm`, el("small", "", `${i.tono} Hz`))); }
function pannelloSuono() {
  const box = $("suono"), i = S.imp, tutti = []; box.replaceChildren();
  const curs = (nome, k, min, max, passo, unita, dopo, prova) => {
    const dice = () => `${k === "volume" ? Math.round(i[k] * 100) : String(i[k]).replace(".", ",")}${unita}`, v = el("b", "", dice()), r = el("input"), nota = el("small", "fascia"); Object.assign(r, {type: "range", min, max, step: passo, value: i[k]}); r.setAttribute("aria-label", nome);
    const agg = () => { r.value = i[k]; r.style.setProperty("--q", `${100 * (i[k] - min) / (max - min)}%`); v.textContent = dice(); const f = fascia(k, i[k]); nota.hidden = !f; if (f) { nota.textContent = f.testo; nota.classList.toggle("reale", f.reale); } solito(); };
    r.addEventListener("input", () => { i[k] = +r.value; dopo?.(); agg(); rigaSuono(); salva(); }); if (prova) r.addEventListener("change", () => suona(prova));
    const l = el("label", "cursore", el("span", "", nome), r, v, nota); l.agg = agg; tutti.push(l); return l;
  };
  // Un cursore per ogni valore che si usa in radio: i limiti e i suggerimenti sono in valori.mjs.
  const reale = (nome, k, passo, unita, dopo, prova) => curs(nome, k, VALORI[k].min, VALORI[k].max, passo, unita, dopo, prova);
  const consigliati = bott("Valori consigliati", "largo", () => { for (const k in VALORI) i[k] = VALORI[k].consigliato; i.timbro = "pura"; S.punto = 0; salva(); rigaSuono(); tutti.forEach(l => l.agg()); note(); suona("A"); });
  const solito = () => { consigliati.disabled = i.timbro !== "morbida" && Object.keys(VALORI).every(k => i[k] === VALORI[k].consigliato); };
  const eff = reale("Velocità di parole e frasi: più è bassa, più le pause sono lunghe", "eff", 1, " ppm", () => { if (i.eff > i.ppm) { i.ppm = i.eff; lett.agg(); } });
  const lett = reale("Velocità", "ppm", 1, " ppm", () => { if (i.eff > i.ppm) { i.eff = i.ppm; eff.agg(); } }, "CQ");
  const dist = el("select"); ["Nessuno", "Leggero", "Forte", "Forte, con evanescenza (QSB)"].forEach((t, k) => { const o = el("option", "", t); o.value = k; dist.append(o); }); dist.value = i.disturbo;
  dist.addEventListener("change", () => { i.disturbo = +dist.value; salva(); });
  // La nota: i toni che si usano davvero, la regolazione fine e il timbro.
  const toni = el("div", "modi"), timbri = el("div", "modi"), tono = reale("Regolazione fine della nota", "tono", 10, " Hz", () => note(), "A");
  const scelta = (t, si, fai) => { const b = bott(t, si ? "attivo" : "", () => { fai(); salva(); rigaSuono(); tono.agg(); note(); suona("A"); }); b.setAttribute("aria-pressed", si); return b; };
  const note = () => { toni.replaceChildren(...VALORI.tono.usati.map(h => scelta(`${h} Hz`, i.tono === h, () => { i.tono = h; }))); timbri.replaceChildren(...[["pura", "Pura"], ["morbida", "Morbida"]].map(([k, t]) => scelta(t, (i.timbro ?? "pura") === k, () => { i.timbro = k; }))); }; note();
  const schermo = el("div", "modi"); const luci = () => { rrLuci(i.luci); schermo.replaceChildren(...[["auto", "Automatico"], ["giorno", "Giorno"], ["sera", "Sera"]].map(([k, t]) => { const b = bott(t, i.luci === k ? "attivo" : "", () => { i.luci = k; salva(); luci(); }); b.setAttribute("aria-pressed", i.luci === k); return b; })); }; luci();
  metti(box, el("h2", "titoletto", "Schermo"), schermo, el("p", "nota", "«Sera» usa colori scuri, senza bianco. Con «Automatico» si attiva dalle 20 alle 7."), el("h2", "titoletto", "Quando ascolti"), lett, curs("Volume, anche del tuo tasto", "volume", 0.1, 1, 0.05, " %", null, "A"),
    el("h2", "titoletto", "La nota, anche del tuo tasto"), toni, tono, timbri, el("p", "nota", "«Pura» è la nota che si sente in una radio. «Morbida» ha un suono più pieno. Scegli quella che ti affatica meno."),
    el("h2", "titoletto", "Quando scrivi in Morse"), reale("Velocità della tua mano", "ppmTasto", 1, " ppm", () => { S.punto = 0; }), consigliati,
    el("details", "altro", el("summary", "", "Altre regolazioni"), eff, curs("Scrittura col dito: attesa dopo ogni lettera", "attesa", 0.4, 2, 0.1, " s"), el("div", "campi uno", el("label", "", "Disturbo in banda", dist))),
    el("div", "comandi", ascolta("ALBA", "▶ Prova"), bott("Fatto", "principale", () => apriSuono(false))), el("p", "nota", "«ppm» vuol dire parole al minuto."));
  tutti.forEach(l => l.agg());
}
function apriSuono(si) { $("suono").hidden = !si; $("apri-suono").setAttribute("aria-expanded", si); zitto(); if (si) { pannelloSuono(); scrollTo(0, 0); } }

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

// ---------- scrivere col dito ----------
const conDito = () => S.imp.scrive !== "tasti";
let ridisegna = null;
const cambiaScrittura = () => bott(conDito() ? "Preferisco la tastiera" : "Preferisco scrivere col dito", "largo cambia-modo", () => { S.imp.scrive = conDito() ? "tasti" : "dito"; salva(); ridisegna?.(); });
const tratteggia = (c, tratti, k, spesso) => { c.lineCap = c.lineJoin = "round"; c.lineWidth = spesso; c.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--bianco"); for (const t of tratti) { c.beginPath(); t.forEach(([x, y], i) => i ? c.lineTo(x * k, y * k) : c.moveTo(x * k, y * k)); if (t.length === 1) c.lineTo(t[0][0] * k + 0.1, t[0][1] * k); c.stroke(); } };
// Il foglio: una lettera alla volta. Quando il dito resta sollevato per l'attesa scelta, la lettera è finita;
// se sembra a metà (una F senza trattini, una A senza traversa) si aspetta di più.
function lavagna({ammessi, noti, scritta}) {
  const cv = el("canvas", "lavagna"); cv.setAttribute("aria-label", "Foglio: scrivi col dito una lettera in stampatello"); let tratti = [], ora = null, dito = null, timer = null, w = 0, h = 0, accesa = true;
  const cx = cv.getContext("2d"), dpr = Math.min(3, devicePixelRatio || 1), opz = {noti, get miei() { return S.mano; }};
  const misura = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0); tratteggia(cx, tratti, 1, 7); };
  const pulisci = () => { clearTimeout(timer); tratti = []; ora = dito = null; if (cv.clientWidth) misura(); };
  const chiudi = () => { clearTimeout(timer); if (!tratti.length) return; const t = tratti, r = leggi(t, h || 200, ammessi, opz), W = w || 300, H = h || 200; pulisci(); if (r) scritta({...r, tratti: t, w: W, h: H}); else avviso("Era solo un tocco: scrivi la lettera più grande.", 2500); };
  const punto = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left - cv.clientLeft, e.clientY - r.top - cv.clientTop]; };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); if (dito !== null || !accesa) return; if (!w || cv.clientWidth !== w) misura(); clearTimeout(timer); dito = e.pointerId; try { cv.setPointerCapture(dito); } catch { /* puntatore già rilasciato */ } ora = [punto(e)]; tratti.push(ora); tratteggia(cx, [ora], 1, 7); });
  cv.addEventListener("pointermove", e => { if (!ora || e.pointerId !== dito) return; const da = Math.max(0, ora.length - 1), c = e.getCoalescedEvents?.() ?? []; for (const q of c.length ? c : [e]) ora.push(punto(q)); tratteggia(cx, [ora.slice(da)], 1, 7); });
  const su = e => { if (!ora || e.pointerId !== dito) return; ora = dito = null; clearTimeout(timer); const s = leggi(tratti, h || 200, ammessi, opz)?.sospesa ?? 0; timer = setTimeout(() => { if (cv.isConnected) chiudi(); }, S.imp.attesa * 1000 * (1 + 1.3 * Math.min(1, s * 2))); };
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(n, su);
  // Sui telefoni meno recenti touch-action non basta: qui la pagina non deve scorrere mai.
  for (const n of ["touchstart", "touchmove"]) cv.addEventListener(n, e => e.preventDefault(), {passive: false});
  cv.addEventListener("contextmenu", e => e.preventDefault());
  if (window.ResizeObserver) new ResizeObserver(() => { if (cv.clientWidth && cv.clientWidth !== w) misura(); }).observe(cv);
  requestAnimationFrame(pulisci);
  return {nodo: cv, pulisci, accendi: si => { accesa = si; cv.classList.toggle("spenta", !si); }, chiudi, mostra: si => { cv.hidden = !si; pulisci(); if (si) requestAnimationFrame(() => { if (cv.isConnected) cv.scrollIntoView({block: "nearest"}); }); }, cancella: () => { if (!tratti.length) return false; pulisci(); return true; }};
}
// Quando corregge una lettura, l'app si ricorda com'è fatta la sua lettera (al massimo quattro esempi per carattere).
function imparaMano(car, tratti) { if (!tratti?.length || ".,".includes(car)) return; const v = S.mano[car] ?? (S.mano[car] = []); v.push(esempio(tratti)); if (v.length > 4) v.shift(); salva(); }
// ---------- ascolta e riconosci ----------
// Un esercizio solo, uguale dappertutto: senti un carattere, rispondi, sai subito se è giusto. Si risponde col dito, a voce o con i tasti.
// gruppi(k): la serie k, {g: caratteri, parola?, it?}, oppure null quando è finito. tutti: i caratteri in gioco.
// Quelli sbagliati tornano nella serie dopo. fine(percento, quanti).
const MODI = {dito: "Dito", voce: "Voce", tasti: "Tasti"};
let blocco = null;
const svegliaSchermo = async si => { try { if (si) blocco ??= await navigator.wakeLock?.request("screen"); else { await blocco?.release(); blocco = null; } } catch { blocco = null; } };
// Le caselle della serie: quelle fatte con il loro esito, quella di adesso in evidenza.
function disegnaCaselle(riga, {n, qui, esiti, testo, corso}) {
  riga.replaceChildren(); riga.style.gridTemplateColumns = `repeat(${Math.max(5, n)},1fr)`; riga.classList.toggle("lunga", n > 6);
  for (let i = 0; i < n; i++) riga.append(el("div", `casella${esiti[i] === undefined ? i === qui && corso ? " ora" : "" : esiti[i] ? " giusta" : " sbagliata"}`, testo(i)));
}
const titoloSerie = (s, k, serie, giuste, tot) => `${s?.nome ?? (s?.parola ? "Una parola" : serie ? `Serie ${k + 1} di ${serie}` : `Serie ${k + 1}`)}${tot ? ` · giuste ${giuste} su ${tot}` : ""}`;
function esercizio(box, {gruppi, tutti, serie, fine}) {
  let k = -1, s = null, gruppo = [], esiti = [], qui = 0, stato = "fermo", giuste = 0, tot = 0, giro = 0, vuoti = 0, foglio = null, soloDaSe = false, ultimiTratti = null; const daRivedere = [];
  const conta = el("p", "conta", serie ? `${serie} serie: senti, poi rispondi` : "Senti, poi rispondi"), riga = el("div", "caselle"), msg = avvisa(el("div", "responso")), area = el("div", "area"), modi = el("div", "modi");
  const via = bott("▶ Comincia", "principale", () => stato === "fermo" ? prossimaSerie() : stato === "sbagliata" ? avanti() : stato === "chiesta" ? (vuoti = 0, chiedi()) : null), salta = bott("Non la so", "", () => rispondi(null)), mia = bott("", "mia", () => eraGiusta());
  const gen = generazione, vivo = g => g === giro && gen === generazione;
  const modo = () => S.imp.scrive, ora = () => gruppo[qui], uguale = (a, b) => a === b || (modo() === "dito" && stessaForma(a, b));
  const ammessi = [...new Set(tutti)], accendi = si => { area.classList.toggle("spenta", !si); foglio?.accendi(si); };
  const disegnaRiga = () => disegnaCaselle(riga, {n: Math.max(5, gruppo.length), qui, esiti, corso: stato !== "fermo", testo: i => esiti[i] === undefined ? "" : canone(gruppo[i])});
  const dillo = (...x) => msg.replaceChildren(...x), compito = () => ({dito: "Scrivila qui sotto, in stampatello.", voce: "Dilla adesso.", tasti: "Tocca quella giusta."})[modo()];
  const prossimaSerie = () => {
    s = gruppi(++k); if (!s) { svegliaSchermo(false); praticato(); salva(); fine(tot ? Math.round(100 * giuste / tot) : 0, tot); return; }
    gruppo = [...s.g]; if (!s.parola) for (let i = 0; i < 2 && daRivedere.length; i++) gruppo[1 + 2 * i] = daRivedere.shift(); esiti = []; qui = 0; chiedi();
  };
  const chiedi = () => {
    const g = ++giro; stato = "chiesta"; via.textContent = "↻ Ripeti"; via.className = ""; salta.hidden = false; mia.hidden = true; accendi(true); foglio?.pulisci();
    conta.textContent = titoloSerie(s, k, serie, giuste, tot); disegnaRiga(); dillo("Ascolta…"); statoVoce("ascolta");
    suona(ora(), {fine: tutto => { if (!vivo(g) || stato !== "chiesta") return; if (tutto) modo() === "voce" ? aspettaVoce(g) : dillo(compito()); else if (modo() === "voce") pausa("In pausa. Tocca «Ripeti» per riprendere."); }});
  };
  const rispondi = car => {
    if (stato !== "chiesta") return; giro++; zitto(); const q = ora(), ok = car !== null && uguale(car, q); tot++; giuste += ok; esiti[qui] = ok; conta20("car", q, ok); if (!ok && car) S.scambi.car[q] = canone(car); salva(); accendi(false); salta.hidden = true; conta.textContent = titoloSerie(s, k, serie, giuste, tot);
    if (ok) { stato = "giusta"; disegnaRiga(); dillo(el("b", "bene", "Giusto"), conSegni(q)); if (modo() === "voce") campanella(); dopo(modo() === "voce" ? 650 : 550, avanti); return; }
    stato = "sbagliata"; daRivedere.push(q); disegnaRiga(); via.textContent = "Avanti"; via.className = "contorno"; dillo(el("span", "", car === null ? "Era" : `${{dito: "Ho letto", voce: "Ho sentito", tasti: "Hai toccato"}[modo()]} ${canone(car)}. Era`), conSegni(q));
    mia.hidden = car === null || modo() === "tasti"; mia.textContent = `${modo() === "dito" ? "Avevo scritto" : "Avevo detto"} ${canone(q)}`; const g = giro;
    if (modo() === "voce") { statoVoce("parla"); parla(`Era ${detta(q)}`, () => { if (vivo(g)) suona(q, {fine: t => { if (t && vivo(g)) dopo(700, () => { if (vivo(g)) avanti(); }); }}); }); } else dopo(250, () => { if (vivo(g)) suona(q); });
  };
  const eraGiusta = () => { if (stato !== "sbagliata") return; const q = ora(); if (modo() === "dito") imparaMano(q, ultimiTratti); esiti[qui] = true; giuste++; daRivedere.pop(); S.car[q]?.splice(-1, 1, 1); delete S.scambi.car[q]; salva(); disegnaRiga(); avanti(); };
  const avanti = () => {
    giro++; zitto(); if (++qui < gruppo.length) { chiedi(); return; } if (!s.parola) { prossimaSerie(); return; }
    stato = "giusta"; accendi(false); mia.hidden = salta.hidden = true; disegnaRiga(); dillo(el("span", "", el("b", "bene", s.parola), s.it ? `: ${s.it}` : "")); const g = giro;
    suona(s.parola, {eff: Math.min(S.imp.ppm, Math.max(12, S.imp.eff)), fine: () => { if (vivo(g)) dopo(s.it ? 1400 : 500, () => { if (vivo(g)) prossimaSerie(); }); }});
  };
  // ---- la voce
  const scritta = el("b", "", ""), statoVoce = x => { const m = area.querySelector(".microfono"); if (!m) return; m.className = `microfono ${x}`; scritta.textContent = {ascolta: "Ascolta", tocca: "Dilla adesso", parla: "Senti", fermo: "In pausa"}[x]; };
  const pausa = perche => { giro++; stato = "chiesta"; statoVoce("fermo"); dillo(perche); };
  const aspettaVoce = g => {
    if (soloDaSe || !capisce()) { // senza riconoscimento: dici la lettera, poi il telefono dice qual era
      statoVoce("tocca"); dillo("Dilla ad alta voce: fra poco l'app ti mostra qual era."); dopo(2300, () => { if (!vivo(g) || stato !== "chiesta") return; const q = ora(); esiti[qui] = true; stato = "giusta"; disegnaRiga(); dillo(el("span", "", "Era"), conSegni(q)); statoVoce("parla"); parla(detta(q), () => { if (vivo(g)) suona(q, {fine: t => { if (t && vivo(g)) dopo(500, () => { if (vivo(g)) avanti(); }); }}); }); }); return;
    }
    statoVoce("tocca"); dillo("Dilla come vuoi: «effe», «Foxtrot» o «Firenze».");
    ascoltaVoce(ammessi, x => {
      if (!vivo(g) || stato !== "chiesta") return;
      if (x.car) { vuoti = 0; rispondi(x.car); return; }
      if (x.altro) { vuoti = 0; rispondi(x.altro); return; }
      if (x.comando === "passo") { rispondi(null); return; }
      if (x.comando === "basta") { pausa("Esercizio in pausa. Tocca «Ripeti» per riprendere."); return; }
      if (x.comando === "ripeti") { chiedi(); return; }
      if (x.errore === "permesso") { soloDaSe = true; avviso("Il microfono non è autorizzato: puoi consentirlo nelle impostazioni del sito. Intanto di' la lettera ad alta voce: l'app ti mostra qual era.", 9000); aspettaVoce(g); return; }
      if (x.errore) { soloDaSe = true; avviso("Il riconoscimento della voce richiede internet. Intanto di' la lettera ad alta voce: l'app ti mostra qual era.", 7000); aspettaVoce(g); return; }
      if (++vuoti >= 4) { vuoti = 0; pausa("Nessuna risposta: esercizio in pausa. Tocca «Ripeti» per riprendere."); return; }
      if (vuoti % 2) aspettaVoce(g); else chiedi();
    });
  };
  // ---- l'area della risposta
  const disegnaArea = () => {
    zitto(); modi.replaceChildren(el("span", "", "Rispondi con"), ...Object.entries(MODI).map(([m, t]) => { const b = bott(t, m === modo() ? "attivo" : "", () => { if (m === modo()) return; S.imp.scrive = m; salva(); disegnaArea(); if (stato === "chiesta") chiedi(); else if (stato === "sbagliata") { mia.hidden = true; accendi(false); } }); b.setAttribute("aria-pressed", m === modo()); return b; }));
    area.replaceChildren(); foglio = null; svegliaSchermo(modo() === "voce"); try { if (navigator.audioSession) navigator.audioSession.type = modo() === "voce" ? "play-and-record" : "playback"; } catch { /* non c'è */ }
    if (modo() === "dito") { const l = ammessi.filter(c => LEGGIBILI.includes(c)); foglio = lavagna({ammessi: [...new Set([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", ...l])], noti: l, scritta: x => { if (stato !== "chiesta") return; ultimiTratti = x.tratti; const q = ora(); rispondi(stessaForma(x.car, q) ? q : x.car); }}); area.append(foglio.nodo); if (stato === "fermo") foglio.accendi(false); }
    if (modo() === "tasti") { const g = el("div", "tastiera"); g.style.gridTemplateColumns = `repeat(${ammessi.length <= 4 ? 2 : ammessi.length <= 12 ? 4 : 6},1fr)`; for (const c of [...ammessi].sort((a, b) => /\d/.test(a) - /\d/.test(b) || a.localeCompare(b))) g.append(bott(canone(c), "", () => rispondi(c))); area.append(g); }
    if (modo() === "voce") { const m = el("div", "microfono fermo"); m.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/></svg>'; m.append(scritta); scritta.textContent = stato === "fermo" ? "Tocca «Comincia»" : "Tocca «Avanti»";
      area.append(m, el("p", "nomi-radio", ammessi.slice(-8).map(c => `${c} ${RADIO[c]}`).join(" · ")), el("p", "nota", capisce() ? "Puoi dire la lettera in tre modi: «effe», «Foxtrot» o «Firenze». Puoi dire anche «ripeti», «non lo so» e «basta». Il riconoscimento della voce è svolto dal telefono e richiede internet; l'app non registra nulla." : "Il riconoscimento della voce non è disponibile, oppure manca internet. Di' la lettera ad alta voce: l'app ti mostra qual era.")); }
  };
  mia.hidden = salta.hidden = true; disegnaRiga(); disegnaArea(); dillo("Tocca «Comincia» e ascolta.");
  metti(box, conta, riga, msg, area, el("div", "comandi", via, salta, mia), modi);
  const ritorno = () => { if (gen !== generazione) { document.removeEventListener("visibilitychange", ritorno); return; } if (document.hidden) { smetti(); blocco = null; } else if (modo() === "voce") { svegliaSchermo(true); if (stato === "chiesta") pausa("In pausa. Tocca «Ripeti» per riprendere."); } };
  document.addEventListener("visibilitychange", ritorno);
}
const detta = c => NOME[c] ? `${NOME[c]}, ${RADIO[c]}` : RADIO[c];
// Una serie di cinque: metà dai caratteri nuovi, metà da tutti, con più probabilità quelli che si sbagliano; mai tre uguali di seguito.
const cinque = (tutte, nuove = [], st = S.car) => { const g = []; while (g.length < 5) { const c = nuove.length && Math.random() < 0.5 ? uno(nuove) : pesata(tutte, st); if (tutte.length > 1 && g.at(-1) === c && g.at(-2) === c) continue; g.push(c); } return g; };
const serieDi = (tutte, nuove, st) => ({g: cinque(tutte, nuove, st)}), parola = x => ({g: [...x.cw], parola: x.cw, it: x.it});

// ---------- scrivi in Morse ----------
// Un pulsante che suona finché lo tieni giù: col dito, con il mouse o con la barra spaziatrice.
let tastoAttivo = null;
function manipolatore({giu, su}) {
  const b = el("button", "tasto", "Tasto", el("span", "nascosto", " Morse: tieni premuto per trasmettere,"), el("small", "", "tocco breve ", el("i", "p"), " tieni giù ", el("i", "l"))); b.type = "button"; let premuto = false, dito = null, osc = null, gn = null;
  const premi = () => { if (premuto) return; if (inCorso) zitto(); const c = contesto(); premuto = true; giu?.(); b.classList.add("giu"); if (!osc) { osc = c.createOscillator(); gn = c.createGain(); gn.gain.value = 0; osc.connect(gn); gn.connect(c.destination); osc.start(); } timbra(c, osc); osc.frequency.value = S.imp.tono; gn.gain.setTargetAtTime(S.imp.volume, c.currentTime, 0.003); };
  const lascia = () => { if (!premuto) return; premuto = false; b.classList.remove("giu"); gn.gain.setTargetAtTime(0, ctx.currentTime, 0.003); su?.(); };
  b.addEventListener("pointerdown", e => { e.preventDefault(); if (dito !== null) return; dito = e.pointerId; try { b.setPointerCapture(dito); } catch { /* puntatore già rilasciato */ } premi(); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, e => { if (e.pointerId !== dito) return; dito = null; lascia(); });
  for (const n of ["touchstart", "touchmove"]) b.addEventListener(n, e => e.preventDefault(), {passive: false}); b.addEventListener("contextmenu", e => e.preventDefault());
  spegniTasto(); tastoAttivo = {premi, lascia, spegni: () => { dito = null; lascia(); try { osc?.stop(); } catch { /* già fermo */ } }};
  return {nodo: b, premuto: () => premuto};
}
let orologioTasto = null;
function spegniTasto() { clearInterval(orologioTasto); orologioTasto = null; tastoAttivo?.spegni(); tastoAttivo = null; }
const scrive = () => ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
addEventListener("keydown", e => { if (e.code === "Space" && tastoAttivo && !scrive()) { e.preventDefault(); if (!e.repeat) tastoAttivo.premi(); } });
addEventListener("keyup", e => { if (e.code === "Space" && tastoAttivo && !scrive()) { e.preventDefault(); tastoAttivo.lascia(); } });

// Una lettera alla volta: la vedi, la batti, sai subito se è giusta. Se è sbagliata la rifai, finché viene.
// Conta il primo tentativo. gruppi(k): {g, parola?, it?, segni?} (segni: punti e linee già in vista). fine(percento, quanti, ritmo).
function esTasto(box, {gruppi, serie, fine}) {
  let k = -1, s = null, gruppo = [], esiti = [], qui = 0, stato = "batti", giuste = 0, tot = 0, sbagliata = false, inVista = false, segni = [], da = 0, timer = null, punto = S.punto || 1200 / S.imp.ppmTasto; const daRivedere = [], corti = [], lunghi = [];
  const conta = el("p", "conta"), riga = el("div", "caselle"), modello = el("div", "modello-lettera"), msg = avvisa(el("div", "responso")), mia = el("div", "segni miei"), gen = generazione, vivo = () => gen === generazione;
  const codice = () => inMorse(gruppo[qui])[0].codice, dillo = (...x) => msg.replaceChildren(...x);
  const disegna = () => {
    conta.textContent = titoloSerie(s, k, serie, giuste, tot); disegnaCaselle(riga, {n: gruppo.length, qui, esiti, corso: true, testo: i => canone(gruppo[i])});
    modello.replaceChildren(el("b", "", canone(gruppo[qui])), inVista ? segno(codice()) : el("span", "coperti", "a memoria")); mostra.hidden = inVista;
  };
  const vivi = () => { mia.replaceChildren(...segni.map(d => el("i", d >= SOGLIA * punto ? "l" : "p"))); if (tasto.premuto()) mia.append(el("i", performance.now() - da >= SOGLIA * punto ? "l" : "p")); };
  const nuova = () => { stato = "batti"; sbagliata = false; inVista = !!s.segni; segni = []; vivi(); disegna(); dillo(inVista ? "Battila sul tasto, guardando i segni." : "Battila sul tasto, a memoria."); };
  const prossimaSerie = () => {
    s = gruppi(++k); if (!s) { praticato(); salva(); fine(tot ? Math.round(100 * giuste / tot) : 0, tot, corti.length > 2 && lunghi.length > 2 ? lunghi.reduce((a, b) => a + b, 0) / lunghi.length / (corti.reduce((a, b) => a + b, 0) / corti.length) : null); return; }
    gruppo = [...s.g]; if (!s.parola) for (let i = 0; i < 2 && daRivedere.length; i++) gruppo[1 + 2 * i] = daRivedere.shift(); esiti = []; qui = 0; nuova();
  };
  const avanti = () => {
    clearTimeout(timer); if (++qui < gruppo.length) { nuova(); return; } if (!s.parola) { prossimaSerie(); return; }
    stato = "parola"; segni = []; vivi(); dillo(el("span", "", el("b", "bene", s.parola), s.it ? `: ${s.it}` : "")); suona(s.parola, {eff: S.imp.ppm, fine: () => { if (vivo() && stato === "parola") dopo(s.it ? 1400 : 500, () => { if (stato === "parola") { stato = "batti"; prossimaSerie(); } }); }});
  };
  const segnaEsito = ok => { if (sbagliata) return; conta20("bat", canone(gruppo[qui]), ok); tot++; giuste += ok; esiti[qui] = ok; if (!ok) { sbagliata = true; daRivedere.push(gruppo[qui]); } };
  const giudica1 = () => {
    if (!vivo() || stato !== "batti" || !segni.length) return; const c = gruppo[qui], cod = codice(), r = leggiLettera(cod, segni, punto), primo = !sbagliata; segnaEsito(r.ok);
    if (r.ok) {
      const base = 1200 / S.imp.ppmTasto; S.punto = punto = Math.min(1.8 * base, Math.max(base / 1.8, r.punto)); [...cod].forEach((x, i) => (x === "." ? corti : lunghi).push(segni[i])); mia.replaceChildren(...[...cod].map(x => el("i", x === "." ? "p" : "l"))); segni = [];
      stato = "giusta"; disegna(); dillo(el("b", "bene", primo ? "Giusto" : "Ora è giusto")); timer = setTimeout(() => { if (vivo() && stato === "giusta") avanti(); }, 600); return;
    }
    const letta = decodificaCodice(r.battuto), una = cod.length === 1 && r.battuto.length === 1; if (letta) S.scambi.bat[canone(c)] = canone(letta); salva(); segni = []; inVista = true; disegna();
    dillo(una ? (cod === "." ? `Troppo lungo: per la ${c} basta un tocco.` : `Troppo corto: per la ${c} tieni premuto più a lungo, quanto tre punti.`) : `Hai battuto ${letta ? canone(letta) : "un segno che non esiste"}. Guarda i segni di ${canone(c)} e riprova.`); suona(c);
  };
  const tasto = manipolatore({
    giu: () => { clearTimeout(timer); if (stato === "parola") { stato = "batti"; prossimaSerie(); if (!s) return; } if (stato === "giusta") avanti(); if (stato !== "batti") return; if (!segni.length) mia.replaceChildren(); da = performance.now(); clearInterval(orologioTasto); orologioTasto = setInterval(vivi, 30); vivi(); },
    // Finita la lettera si aspetta poco; se manca ancora qualcosa si aspetta di più, per chi va piano.
    su: () => { clearInterval(orologioTasto); if (stato !== "batti" || !vivo()) return; segni.push(performance.now() - da); vivi(); timer = setTimeout(giudica1, segni.length < codice().length ? Math.max(1500, 8 * punto) : Math.max(350, 2.6 * punto)); }
  });
  const mostra = bott("Segni", "", () => { if (stato !== "batti") return; inVista = true; disegna(); });
  metti(box, conta, riga, modello, msg, mia, tasto.nodo, el("div", "comandi", bott("▶ Senti", "", () => { if (stato === "batti") { clearTimeout(timer); segni = []; vivi(); suona(gruppo[qui]); } }), mostra, bott("Saltala", "", () => { if (stato !== "batti" || !s) return; clearTimeout(timer); zitto(); if (!sbagliata) segnaEsito(false); daRivedere.pop(); avanti(); })));
  if (navigator.userActivation?.hasBeenActive !== false) tieniSveglio(contesto()); // il primo tocco deve già suonare
  prossimaSerie();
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
    v = infinito ? infinito() : voci[i + 1]; i++; controllato = false; inp.value = ""; esito.replaceChildren(); extra.replaceChildren(); via.textContent = "↻ Ripeti"; via.className = ""; ok.className = "contorno"; ok.hidden = false;
    conta.textContent = infinito ? `Esercizio ${i + 1}${tot ? ` · giuste ${Math.round(100 * giuste / tot)} %` : ""}` : `${i + 1} di ${voci.length}`; foglioAperto(true); if (!foglio) inp.focus({preventScroll: true}); suona(v.cw);
  };
  const controlla = () => {
    if (!v || controllato) return; foglio?.chiudi(); controllato = true; zitto(); foglioAperto(false); const r = valuta(v.cw, inp.value); colora(esito, r); giuste += r.lettere * r.percento / 100; tot += r.lettere;
    for (const p of r.passi) if (p.atteso && p.atteso !== " ") conta20("car", p.atteso, p.tipo === "giusto");
    esito.append(el("small", "", r.percento === 100 ? "Tutto giusto." : `${r.percento} % giusto. Era:`), conSegni(v.cw));
    const li = elencoSigle(v.cw); if (v.it) extra.append(el("p", "", "Vuol dire: ", el("b", "", v.it), ".")); if (li) extra.append(li);
    extra.append(el("div", "comandi", ascolta(v.cw, "▶ Riascolta")));
    ok.hidden = true; via.textContent = "Avanti"; via.className = "contorno"; salva(); if (infinito) praticato();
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
// Il tasto libero: legge quello che si batte. Con un testo atteso si tiene la lettura che va d'accordo con l'inizio del testo
// (leggiBattuto), perché all'inizio la velocità della mano non si sa: una E lenta e una T veloce durano uguale.
function tasto({cambia, atteso} = {}) {
  const t = {letto: "", segni: [], pause: []}; let int, libero = "", fermo = "", aperta = "", manca = "", ultimo = 0, da = 0; const meta = atteso && canone(atteso);
  const mostra = el("div", "battuto"), segniV = el("span", "");
  const aggiorna = (fine = false) => { const l = meta && leggiBattuto(manca, t.segni, m.premuto() ? t.pause : [...t.pause, fine ? 1e9 : performance.now() - da]), x = meta ? fermo + l.testo : libero; aperta = meta ? l.resto : int.inCorso || ""; if (x === t.letto) return; t.letto = x; mostra.textContent = canone(x); cambia?.(t); };
  const passo = giu => { const ora = performance.now(), dt = Math.round(ora - ultimo); if (dt <= 0) return; ultimo = ora; int.avanza(giu ?? m.premuto(), dt); const r = int.prendi(); if (r.togli || r.metti) libero = applica(libero, r); aggiorna(); segniV.textContent = aperta.replace(/\./g, "•").replace(/-/g, "—"); };
  const m = manipolatore({giu: () => { passo(false); const ora = performance.now(); if (t.segni.length) t.pause.push(ora - da); da = ora; }, su: () => { passo(true); const ora = performance.now(); t.segni.push(ora - da); da = ora; }});
  t.azzera = () => { int = nuovoInterprete({punto: 1.2 / S.imp.ppmTasto, minimo: 8, lettera0: 3, scartaBrevi: 0}); libero = fermo = t.letto = aperta = ""; manca = meta; t.segni = []; t.pause = []; ultimo = performance.now(); mostra.textContent = ""; segniV.textContent = ""; cambia?.(t); };
  t.cancella = () => { passo(); int.cancella(); const r = int.prendi(); libero = applica(libero, r); if (meta) { fermo = aperta ? t.letto : t.letto.trimEnd().replace(/(<[A-Z]+>|.)$/, ""); let n = attaccato(fermo).length, k = 0; while (n > 0 && k < meta.length) if (meta[k++] !== " ") n--; manca = meta.slice(k).trimStart(); } t.segni = []; t.pause = []; t.letto = null; aggiorna(); };
  t.finito = () => { passo(); aggiorna(true); };
  t.nodo = el("div", "", mostra, el("p", "conta", "Stai battendo: ", segniV), m.nodo, el("div", "comandi", bott("⌫ Cancella", "", () => t.cancella()), bott("Ricomincia", "", () => t.azzera())));
  t.azzera(); orologioTasto = setInterval(passo, 15);
  return t;
}
function giudizioMano(testo, t) {
  const g = giudica(testo, t.segni, t.pause); if (!g) return null;
  const u = el("ul", ""); g.consigli.forEach(c => u.append(el("li", "", c)));
  return el("div", "chicca", el("h3", "", "La tua mano"), el("p", "", `Circa ${g.ppm} parole al minuto${g.linea ? `; linea lunga ${g.linea.toFixed(1).replace(".", ",")} punti (giusto: 3)` : ""}.`), u);
}

// ---------- viste ----------
const storiaNodo = st => el("div", "grande-testo", el("h2", "guida-titolo", st[1]), ...st[2].map(t => el("p", "", t)));
const vocePezzo = (genere, v) => el("div", "chicca mestiere", el("p", "genere", genere), el("h3", "", v.t), ...v.p.map(x => el("p", "", x)));
const disegno = html => { const d = el("div", "cornice"); d.innerHTML = html; return d; };
// Da alcune lezioni si va dritti alla lettura che le completa.
const ALTRO = {10: ["Approfondisci: la propagazione", "letture", "cielo"], 13: ["Le dodici sigle indispensabili", "codici"], 14: ["Esercizi sui segni che si confondono", "libro", 37], 15: ["Le bande, una per una", "letture", "bande"], 16: ["Prova un collegamento", "qso"], 18: ["DX e diplomi", "letture", "lontano"]};
const chiccaNodo = ch => el("div", "chicca", el("p", "genere", "Chicca"), el("h3", "", ch[0]), el("p", "", ch[1]));
const riga = (titolo, sotto, v, a) => { const b = bott("", "voce-elenco", () => vai(v, a)); b.append(el("span", "scritta", el("b", "", titolo), el("small", "", sotto)), el("span", "freccia", "›")); return b; };
// I caratteri incontrati fin qui, e quelli da ripassare: prima i più sbagliati, a sentirli o a scriverli.
const incontrati = () => { const n = new Set(LEZIONI.filter(l => S.corso[l.n]?.asc != null || S.corso[l.n]?.scr != null).flatMap(l => [...l.nuovi])); return caratteri(LEZIONI.length).filter(c => n.has(c) || S.car[c]?.length || S.bat[c]?.length); };
const daRivedere = () => { const p = c => Math.max(sbagliate(S.car[c]) ? errore(S.car[c]) : 0, sbagliate(S.bat[c]) ? errore(S.bat[c]) : 0), n = incontrati(); return [...new Set([...peggiori(S.car, n), ...peggiori(S.bat, n)])].sort((a, b) => p(b) - p(a)); };
const esitoNodo = (titolo, testo, ...altro) => el("div", "scheda-sigla", el("h2", "", titolo), testo && el("p", "grande-testo", testo), ...altro);
// In alto le parti, da toccare per andarci; in basso, sempre in vista, la parte prima e quella dopo.
const righello = (nomi, k, fatte, va) => { const r = el("nav", "parti"); r.setAttribute("aria-label", "Parti"); nomi.forEach((t, i) => { const b = bott(fatte[i] ? `✓ ${t}` : t, i === k ? "qui" : "", () => va(i)); if (i === k) b.setAttribute("aria-current", "step"); r.append(b); }); return r; };
function passaggio(prima, dopo) {
  const p = el("div", "passaggio"), sin = bott(prima ? `‹ ${prima[0]}` : "", "", () => prima[1]()), des = bott(`${dopo[0]} ›`, "", () => dopo[1]()); sin.disabled = !prima; if (!prima) sin.classList.add("vuoto");
  p.append(sin, des); p.pronto = (testo, fare) => { des.className = "principale"; if (testo) { des.textContent = `${testo} ›`; dopo = [testo, fare ?? dopo[1]]; } }; return p;
}
const PARTI = ["Leggi", "Segni", "Ascolta", "Scrivi"];
// Le serie dell'ascolto e della scrittura: prima i due segni nuovi, poi in mezzo a tutti gli altri, alla fine una parola.
// Studiare gruppi separati e unirli dopo fa dimenticare i primi (Koch, 1936).
function serieLezione(n, quante, st) {
  const nuovi = nuoviDi(n), noti = caratteri(n), p = paroleDi(n), w = p.length ? parola(uno(p)) : null;
  return {serie: quante + (w ? 1 : 0), tutti: noti, gruppi: k => k === 0 ? {g: due(nuovi), segni: true} : k < quante ? serieDi(noti, nuovi, st) : k === quante ? w : null};
}
// La prima serie: solo i due segni nuovi, tutti e due presenti almeno due volte.
const due = ([a, b]) => mischia([a, a, b, b, uno([a, b])]);
// Le sigle da imparare, nell'ordine in cui servono in un QSO: due nuove per giro, più qualcuna da ripassare.
const SIGLE = [...new Set([...PRIMA, ...TERMINI.filter(t => t.es).map(t => t.sigla)])].filter(k => termine(k)?.es);
let giro = null;
let pagina = null; // la pagina aperta degli esercizi del manuale
const nuovoGiro = () => { giro = giroDi(S.cod, SIGLE); };
const VISTE = {
  home() {
    const tutte = LEZIONI.every(x => fatta(x.n)), [n, k] = S.ultima, l = LEZIONI[n - 1], box = el("div", "");
    const grande = bott("", "avvia", () => tutte ? vai("allena") : vai("lezione", n, k)); grande.append(el("small", "", tutte ? "Le lezioni sono finite" : `Lezione ${n} di ${LEZIONI.length}`), el("b", "", tutte ? "Allenati" : [...l.nuovi].join(" ")), el("span", "", tutte ? "Ascolta e scrivi, finché vuoi" : k > 0 ? `Riprendi da «${PARTI[k]}»` : "Comincia")); metti(box, grande);
    if (!LEZIONI.some(x => S.corso[x.n]?.asc != null || S.corso[x.n]?.scr != null)) metti(box, riga("Per cominciare", "Che cosa sapere prima della prima lezione", "letture", "inizio"));
    const g = el("div", "quadri"), punto = v => el("i", v == null ? "" : v >= 90 ? "bene" : "meta");
    for (const x of LEZIONI) { const c = S.corso[x.n], b = bott("", `quadro${x.n === n && !tutte ? " prossima" : ""}`, () => vai("lezione", x.n, x.n === n ? k : 0)); b.append(el("span", "nascosto", "Lezione "), el("small", "", String(x.n)), el("b", "", [...x.nuovi].join(" ")), el("span", "due-punti", punto(c?.asc), punto(c?.scr))); b.append(el("span", "nascosto", `, ascolto ${c?.asc ?? 0} %, scrittura ${c?.scr ?? 0} %`)); g.append(b); }
    metti(box, el("h2", "titoletto", "Le lezioni, due segni alla volta"), g, el("p", "nota legenda", "I due pallini: il primo è l'ascolto, il secondo la scrittura. ", el("i", "bene"), " dal 90 %, ", el("i", "meta"), " da ripassare."),
      el("h2", "titoletto", "Esercizi e letture"), riga("Ripasso", daRivedere().length ? `Le più sbagliate: ${daRivedere().slice(0, 6).join(" ")}` : "Le lettere che sbagli più spesso", "ripasso"), riga("Allenamento", "Gli esercizi del manuale e quelli liberi", "allena"), riga("Codice Q e sigle", "Due alla volta, con la spiegazione", "codici"), riga("Il QSO", "Un collegamento di prova con l'app", "qso"), riga("Letture", "Consigli, propagazione, bande, storie", "letture"),
      el("div", "comandi", bott("Alfabeto", "", () => vai("alfabeto")), bott("Progressi", "", () => vai("progressi"))), el("p", "nota", `Versione ${VERSIONE}`));
    return ["Corso CW", "", box];
  },
  // Sempre le stesse quattro parti, in fila: una pagina da leggere, i due segni, l'ascolto, la scrittura.
  lezione(n, k = 0) {
    n = +n; k = Math.min(3, Math.max(0, +k || 0)); const l = LEZIONI[n - 1], st = corso(n), box = el("div", "corpo"), va = i => vai("lezione", n, i, true), altra = m => vai("lezione", m, 0, true); S.ultima = [n, k]; salva();
    const ultima = n === LEZIONI.length, oltre = ultima ? ["Codice Q", () => vai("codici", null, null, true)] : [`Lezione ${n + 1}`, () => altra(n + 1)];
    const sotto = passaggio(k > 0 ? [PARTI[k - 1], () => va(k - 1)] : n > 1 ? [`Lezione ${n - 1}`, () => altra(n - 1)] : null, k < 3 ? [PARTI[k + 1], () => va(k + 1)] : oltre), parti = righello(PARTI, k, [false, false, st.asc >= 90, st.scr >= 90], va);
    if (k === 0) { metti(box, storiaNodo(l.storia), vocePezzo("Da sapere", mestiereDi(n)), ALTRO[n] && bott(`${ALTRO[n][0]} ›`, "largo", () => vai(ALTRO[n][1], ALTRO[n][2]))); sotto.pronto(); }
    if (k === 1) {
      const g = el("div", "coppia"); for (const c of l.nuovi) { const b = bott("", "carta-lettera", x => { [...g.children].forEach(y => y.classList.remove("suona")); x.classList.add("suona"); suona(`${c} ${c} ${c}`); }); b.append(conSegni(c), el("span", "canto", canto(inMorse(c)[0].codice)), el("small", "", RADIO[c])); g.append(b); }
      metti(box, el("p", "grande-testo", "I due segni di questa lezione. Tocca una lettera per ascoltarla tre volte, poi ripeti il suono ad alta voce."), g, el("p", "consiglio", l.consiglio)); sotto.pronto();
    }
    if (k === 2) {
      const d = serieLezione(n, n === 1 ? 3 : 4, S.car); esercizio(box, {...d, fine: (perc, quanti) => {
        // Senza riconoscimento della voce si controlla da soli: niente voto.
        if (quanti) st.asc = Math.max(st.asc ?? 0, perc); salva(); box.replaceChildren(esitoNodo(quanti ? `Ascolto: ${perc} %` : "Ascolto finito", !quanti ? "In questa modalità le risposte non vengono valutate. Passa alla scrittura con il tasto." : perc >= 90 ? "Bene: riconosci i segni nuovi. Ora passa alla scrittura con il tasto." : "Sei sotto il 90 %: conviene ripetere l'ascolto, adesso o più tardi. Puoi anche proseguire: ritroverai questi segni nel ripasso."), bott("Rifai l'ascolto", "largo", () => va(2))); sotto.pronto(); scrollTo(0, 0); }});
    }
    if (k === 3) {
      const d = serieLezione(n, 3, S.bat); esTasto(box, {...d, fine: (perc, quanti, ritmo) => {
        st.scr = Math.max(st.scr ?? 0, perc); if (!ultima) S.ultima = [n + 1, 0]; salva(); const r = ritmo && ritmo.toFixed(1).replace(".", ",");
        box.replaceChildren(esitoNodo(`Scrittura: ${perc} %`, st.asc == null ? "L'ascolto di questa lezione è ancora da fare." : bene(n) ? `Lezione superata. Ora conosci ${caratteri(n).length} segni.` : `Ascolto ${st.asc} %. La lezione è superata con almeno il 90 % sia nell'ascolto sia nella scrittura.`, r && el("p", "nota", `La tua linea dura in media ${r} punti; dovrebbe durarne 3${ritmo < 2.3 ? ": tienila premuta più a lungo" : ritmo > 4.2 ? ": rilasciala prima" : ": va bene"}.`)),
          el("div", "comandi", bott("Rifai l'ascolto", "", () => va(2)), bott("Rifai la scrittura", "", () => va(3))), chiccaNodo(l.chicca)); sotto.pronto(); scrollTo(0, 0); }});
    }
    return [`Lezione ${n}`, [...l.nuovi].join(" "), parti, box, sotto];
  },
  // Il ripasso ha tre parti come le lezioni: quali sono, l'ascolto, la scrittura. Le due liste sono separate.
  ripasso(k = 0) {
    k = +k || 0; const noti = incontrati(), nomi = ["Lettere", "Ascolta", "Scrivi"], va = i => vai("ripasso", i, null, true), box = el("div", "corpo");
    if (noti.length < 2) { metti(box, el("p", "grande-testo", "Qui troverai le lettere che sbagli più spesso. Comincia dalla prima lezione.")); const p = passaggio(null, ["Lezione 1", () => vai("lezione", 1, 0, true)]); p.pronto(); return ["Ripasso", "", box, p]; }
    const sotto = passaggio(k > 0 ? [nomi[k - 1], () => va(k - 1)] : null, k < 2 ? [nomi[k + 1], () => va(k + 1)] : ["Lettere", () => va(0)]), dove = k === 2 ? "bat" : "car", ancora = d => { const p = peggiori(S[d], noti, 4); return p.length ? `Da ripassare ancora: ${p.join(" ")}.` : "Non ci sono lettere da ripassare."; };
    if (k === 0) {
      const lista = (titolo, d, vuoto) => { const g = el("div", "deboli"); for (const c of peggiori(S[d], noti)) { const v = S[d][c], x = S.scambi[d][c], b = bott(conSegni(c), "", () => suona(`${c} ${c}`)); b.append(el("small", "", `${sbagliate(v)} ${sbagliate(v) === 1 ? "errore" : "errori"} su ${v.length}`), el("small", "", x && x !== c ? `scambi con ${x}` : "")); g.append(b); } metti(box, el("h2", "titoletto", titolo), g.children.length ? g : el("p", "nota", vuoto)); };
      const prova = d => noti.some(c => S[d][c]?.length) ? "Nessuna, per ora." : "Non hai ancora fatto questi esercizi.";
      metti(box, el("p", "grande-testo", "Le lettere che sbagli più spesso. Nel ripasso compaiono più delle altre.")); lista("A sentirle", "car", prova("car")); lista("A scriverle", "bat", prova("bat")); metti(box, el("p", "nota", "Il conteggio riguarda gli ultimi venti tentativi. Tocca una lettera per ascoltarla.")); sotto.pronto();
    }
    const serie = {serie: 5, tutti: noti, gruppi: i => i < 5 ? {g: serieRipasso(S[dove], noti, S.scambi[dove])} : null}, finito = (nome, i, quanti, perc) => { box.replaceChildren(esitoNodo(quanti ? `${nome}: ${perc}\u00a0%` : `${nome}: finito`, ancora(dove)), bott(i === 1 ? "Ancora ascolto" : "Ancora scrittura", "largo", () => va(i))); sotto.pronto(); scrollTo(0, 0); };
    if (k === 1) esercizio(box, {...serie, fine: (p, q) => finito("Ascolto", 1, q, p)});
    if (k === 2) esTasto(box, {...serie, fine: (p, q) => finito("Scrittura", 2, q, p)});
    return ["Ripasso", daRivedere().slice(0, 6).join(" "), righello(nomi, k, [], va), box, sotto];
  },
  allena(che) {
    const fatte = Math.max(1, ...LEZIONI.filter(l => S.corso[l.n]?.asc != null).map(l => l.n)), n = S.imp.fino || fatte, noti = caratteri(n), box = el("div", "");
    // Fino a quale lezione arrivano i caratteri: di regola quelle già fatte, ma si può scegliere.
    const scegli = () => { const s = el("select"); for (const [v, t] of [[0, `Quelli che sai: ${fatte === 1 ? "lezione 1" : `lezioni da 1 a ${fatte}`}`], ...LEZIONI.map(l => [l.n, l.n === LEZIONI.length ? "Tutti" : `Fino alla lezione ${l.n}: ${[...l.nuovi].join(" ")}`])]) { const o = el("option", "", t); o.value = v; s.append(o); } s.value = S.imp.fino; s.addEventListener("change", () => { S.imp.fino = +s.value; salva(); ridisegna(); }); return el("div", "campi uno", el("label", "", "Caratteri", s)); };
    const serieLibera = st => { const p = paroleFinoA(n); return k => k % 3 === 2 && p.length ? parola(uno(p)) : serieDi(noti, peggiori(st, noti, 4), st); };
    if (che === "ascolta") { esercizio(box, {tutti: noti, gruppi: serieLibera(S.car)}); return ["Ascolta", "Serie da cinque e parole, finché vuoi", box]; }
    if (che === "scrivi") { esTasto(box, {gruppi: serieLibera(S.bat)}); return ["Scrivi in Morse", "Serie da cinque e parole, finché vuoi", box]; }
    if (che === "seguito") {
      const tipo = el("select"), es = el("div", ""); for (const [v, t] of [["gruppi", "Gruppi di cinque"], ["parole", "Parole"], ["sigle", "Sigle e codice Q"], ["frasi", "Frasi da QSO"], ["nominativi", "Nominativi"], ["numeri", "Numeri e rapporti"]]) { const o = el("option", "", t); o.value = v; tipo.append(o); } tipo.value = S.imp.tipo ?? "gruppi"; if (!tipo.value) tipo.value = "gruppi";
      const w = paroleFino(n); const parti = () => { zitto(); generazione++; S.imp.tipo = tipo.value; salva(); es.replaceChildren(); const sig = TERMINI.filter(t => t.es);
        const fai = {gruppi: () => ({cw: cinque(noti).join("")}), parole: () => ({cw: w.length ? uno(w) : cinque(noti).join("")}), sigle: () => ({cw: inOnda(uno(sig).sigla)}), frasi: () => { const [cw, it] = uno(FRASI); return {cw, it}; }, nominativi: () => { const c = corrispondente(); return {cw: c.call, it: `un nominativo di esempio, con il prefisso di ${c.qthIt}`}; }, numeri: () => Math.random() < 0.5 ? {cw: `${uno(["4", "5"])}${uno([..."3456789"])}9`, it: "un rapporto RST"} : {cw: Array.from({length: 4}, () => uno([..."0123456789"])).join("")}}[tipo.value];
        esScrivi(es, {infinito: fai, noti: ["gruppi", "parole"].includes(tipo.value) ? noti : undefined}); };
      tipo.addEventListener("change", parti); metti(box, el("div", "campi uno", el("label", "", "Che cosa ascolti", tipo)), es); parti(); return ["Ascolta di seguito", "Senti tutto intero, poi lo scrivi", box];
    }
    if (che === "libero") {
      const inp = el("input", "risposta"); Object.assign(inp, {placeholder: "Testo da battere (facoltativo)", autocomplete: "off", autocorrect: "off", autocapitalize: "characters", spellcheck: false}); inp.setAttribute("aria-label", "Testo da battere"); const esito = el("div", "esito"), sotto = el("div", ""), t = tasto(), w = paroleFino(n), pulisci = () => { t.azzera(); esito.replaceChildren(); sotto.replaceChildren(); };
      metti(box, el("p", "nota prima", "Batti quello che vuoi: l'app legge le lettere. Se prima scrivi qui sotto il testo da battere, alla fine ti dice anche se il ritmo è giusto."), inp, el("div", "comandi", bott("Proponi una parola", "", () => { inp.value = w.length ? uno(w) : cinque(noti).join(""); pulisci(); }), bott("▶ Senti", "", () => suona(inp.value || "CQ"))), t.nodo,
        bott("Controlla", "principale largo", () => { sotto.replaceChildren(); t.finito(); const att = inp.value.trim() || t.letto; if (!attaccato(t.letto)) { esito.replaceChildren(el("small", "", "Batti qualcosa, poi tocca «Controlla».")); return; } const r = valuta(att, t.letto, {spazi: false}); colora(esito, r); if (inp.value.trim()) for (const p of r.passi) if (p.atteso && p.atteso !== " ") conta20("bat", p.atteso, p.tipo === "giusto"); if (inp.value.trim()) esito.append(el("small", "", `${r.percento} % giusto.`)); const g = giudizioMano(attaccato(att), t); const li = elencoSigle(canone(t.letto)); if (g) sotto.append(g); if (li) sotto.append(el("div", "chicca", el("h3", "", "Le sigle che hai battuto"), li)); praticato(); salva(); }), esito, sotto);
      return ["Tasto libero", "", box];
    }
    if (che === "scalda") {
      let d = [], da = 0, punto = 0, fase = 0; const testo = [["Dieci punti", "Brevi e tutti uguali, senza fretta."], ["Dieci linee", "Ognuna lunga quanto tre punti, tutte uguali."]], tit = el("h2", "guida-titolo"), sotto = el("p", "grande-testo"), barre = el("div", "barre"), es = avvisa(el("div", "responso")), poi = el("div", "comandi");
      const parti = f => { fase = f; d = []; da = 0; if (!f) punto = 0; tit.textContent = testo[f][0]; sotto.textContent = testo[f][1]; barre.replaceChildren(...Array.from({length: 10}, () => el("i", ""))); es.replaceChildren(); poi.replaceChildren(); };
      const fine = () => { const g = giudicaRiga(d, fase ? punto : 0); if (!fase) punto = g.media; es.replaceChildren(el("div", "", el("b", g.bene ? "bene" : "", g.bene ? "Regolari: va bene." : g.consigli.join(" ")), fase === 1 && el("p", "nota", `La tua linea dura in media ${g.linea.toFixed(1).replace(".", ",")} punti; dovrebbe durarne 3.`))); poi.replaceChildren(bott("Rifai", "", () => parti(fase)), fase ? bott("Agli esercizi", "principale", () => vai("libro", S.foglio, 1)) : bott("Adesso le linee", "principale", () => parti(1))); praticato(); salva(); };
      const m = manipolatore({giu: () => { if (d.length < 10) da = performance.now(); }, su: () => { if (!da || d.length >= 10) return; d.push(performance.now() - da); da = 0; const b = barre.children[d.length - 1], base = fase ? 3 * punto : d[0]; b.style.height = `${Math.min(100, Math.max(12, 50 * d.at(-1) / base))}%`; b.className = "piena"; if (d.length === 10) fine(); }});
      metti(box, tit, sotto, barre, es, m.nodo, poi); parti(0); return ["Scaldare la mano", "Prima di ogni seduta", box];
    }
    if (che === "testo") {
      const ta = el("textarea"); Object.assign(ta, {rows: 4, placeholder: "Scrivi qui: una frase, il tuo nominativo, un messaggio", spellcheck: false}); ta.setAttribute("aria-label", "Testo da trasformare in Morse"); const sotto = el("div", "");
      const agg = () => { sotto.replaceChildren(); const no = nonTrasmissibili(ta.value); if (no.length) sotto.append(el("p", "nota avviso-testo", "In Morse non si trasmettono: " + no.join(" "))); const cw = normalizza(ta.value); if (cw) sotto.append(conSegni(cw)); const li = elencoSigle(cw); if (li) sotto.append(el("div", "chicca", el("h3", "", "Sigle nel testo"), li)); };
      ta.addEventListener("input", agg);
      metti(box, ta, el("div", "comandi", bott("▶ Ascolta", "principale", () => ta.value.trim() ? suona(ta.value) : avviso("Prima scrivi qualcosa.")), bott("■ Ferma", "", zitto)), sotto, el("p", "nota", "I segni di procedura si scrivono fra < >: <AR>, <SK>, <BT>."));
      return ["Il tuo testo in Morse", "Lo scrivi, lo vedi e lo ascolti", box];
    }
    const e0 = esercizioLibro(S.foglio) ?? ESERCIZI[0]; metti(box, el("h2", "titoletto", "Dal manuale"), riga("Gli esercizi del manuale", `72 esercizi. Sei al numero ${e0.n}: ${e0.titolo}`, "libro"), riga("Scaldare la mano", "Dieci punti e dieci linee prima di cominciare", "allena", "scalda"), scegli(), el("h2", "titoletto", "Ascoltare"), riga("Ascolta e riconosci", "Un segno alla volta: dito, voce o tasti", "allena", "ascolta"), riga("Ascolta di seguito", "Gruppi, parole, sigle, nominativi, frasi", "allena", "seguito"),
      el("h2", "titoletto", "Scrivere"), riga("Scrivi in Morse", "Vedi la lettera e la batti", "allena", "scrivi"), riga("Tasto libero", "Batti quello che vuoi", "allena", "libero"), riga("Il tuo testo in Morse", "Lo scrivi e lo ascolti", "allena", "testo"));
    return ["Allenamento", "Dal manuale, oppure libero", box];
  },
  // Gli esercizi del manuale: stessa numerazione e stesse lettere, una riga per volta, da ascoltare o da battere.
  libro(n, k = 0) {
    const e = esercizioLibro(n), box = el("div", "corpo"), fatto = x => S.libro[x]?.asc >= 90 && S.libro[x]?.scr >= 90;
    if (!e) {
      const serve = x => LEZIONI.find(l => [...x.tutte].every(c => caratteri(l.n).includes(c)))?.n, gruppo = (nome, da, a) => { metti(box, el("h2", "titoletto", nome)); for (const x of ESERCIZI.filter(y => y.n >= da && y.n <= a)) { const b = riga(`${x.n === 41 ? "41–72" : x.n}. ${x.titolo}`, serve(x) <= 1 ? "Si comincia da qui" : `Dopo la lezione ${serve(x)}`, "libro", x.n); if (fatto(x.n)) b.lastChild.textContent = "✓"; metti(box, b); } };
      metti(box, el("p", "grande-testo", "Gli esercizi del manuale di Amorati, nello stesso ordine. I gruppi di lettere cambiano a ogni esecuzione, perché un dettato sempre uguale si impara a memoria."));
      gruppo("Una lettera alla volta", 1, 29); gruppo("Numeri e lettere straniere", 30, 32); gruppo("Tutto insieme", 33, 36); gruppo("Lettere e cifre simili", 37, 40); gruppo("I dettati", 41, 41); return ["Esercizi del manuale", "72 esercizi", box];
    }
    k = +k || 0; S.foglio = e.n; salva(); if (pagina?.n !== e.n) pagina = {n: e.n, g: gruppiLibro(e.n), riga: 0}; const va = i => vai("libro", e.n, i, true), altro = x => vai("libro", x, k, true), altraRiga = () => { if (++pagina.riga >= e.righe) pagina = null; va(k); };
    const sotto = passaggio(e.n > 1 ? [`Esercizio ${e.n - 1}`, () => altro(e.n - 1)] : null, e.n < ESERCIZI.length ? [`Esercizio ${e.n + 1}`, () => altro(e.n + 1)] : ["Tutti gli esercizi", () => vai("libro", null, null, true)]);
    const sei = pagina.g.slice(pagina.riga * 6, pagina.riga * 6 + 6).map(x => ({g: [...x]})), dove = k ? "scr" : "asc", dati = {serie: 6, tutti: [...e.tutte], gruppi: i => sei[i] ?? null};
    const fine = (perc, quanti) => { const v = S.libro[e.n] ??= {}; if (quanti) v[dove] = Math.max(v[dove] ?? 0, perc); salva(); box.replaceChildren(esitoNodo(quanti ? `Riga ${pagina.riga + 1}: ${perc}\u00a0%` : `Riga ${pagina.riga + 1} finita`, perc >= 90 || !quanti ? "Bene. Quando ti riesce facile, passa all'esercizio successivo." : "Conviene ripetere ancora una riga di questo esercizio."), bott("Un'altra riga", "largo", altraRiga)); if (perc >= 90) sotto.pronto(); scrollTo(0, 0); };
    if (k) esTasto(box, {...dati, fine}); else esercizio(box, {...dati, fine}); if (e.nota) metti(box, el("p", "consiglio", e.nota));
    return [`${e.n === 41 ? "41–72" : `Esercizio ${e.n}`}`, e.titolo, righello(["Ascolta", "Batti"], k, [S.libro[e.n]?.asc >= 90, S.libro[e.n]?.scr >= 90], va), box, sotto];
  },
  alfabeto() { const box = el("div", ""); for (const [t, cc] of [["Lettere", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"], ["Cifre", "1234567890"], ["Segni", ".,?/"]]) { const g = el("div", "suoni alfabeto"); for (const c of cc) { const b = bott(conSegni(c), "", () => suona(c)); if (/[A-Z]/.test(c)) b.append(el("small", "", RADIO[c])); g.append(b); } metti(box, el("h2", "titoletto", t), g); } return ["Alfabeto", "Tocca un carattere per sentirlo", box]; },
  storie() { return VISTE.letture(); }, // il nome di prima, per chi ha ancora quella pagina nella cronologia
  // Gli scaffali: ognuno è un elenco di letture brevi. Le storie e le chicche delle lezioni si ritrovano qui.
  letture(id) {
    const box = el("div", ""), apri = v => el("details", "storia", el("summary", "", v.t), ...v.p.map(x => el("p", "", x))), di = g => LEZIONI.filter(l => l.storia[0] === g).map(({storia: s}) => ({t: s[1], p: s[2]}));
    const tutti = [...SCAFFALI.map(s => s.id === "storia" ? {...s, voci: [...di("Storia"), ...s.voci]} : s), {id: "tecnica", nome: "Tecnica del CW", sotto: "Segni, velocità, rapporto, nominativi", voci: di("Tecnica")}, {id: "chicche", nome: "Chicche", sotto: "Curiosità sul codice Morse", voci: LEZIONI.map(({chicca: c}) => ({t: c[0], p: [c[1]]}))}];
    const s = tutti.find(x => x.id === id);
    if (!s) { metti(box, ...tutti.map(x => riga(x.nome, x.sotto, "letture", x.id))); return ["Letture", "Testi brevi, da leggere quando vuoi", box]; }
    if (s.id === "tasto") metti(box, disegno(disegnoTasto()));
    if (s.id === "cielo") {
      const d = el("div", ""), b = [["Di giorno", 0], ["Di notte", 1]], quadro = k => d.replaceChildren(righello(b.map(x => x[0]), k, [], quadro), disegno(cielo(k))); quadro(adesso()[0] === "notte" ? 1 : 0); metti(box, d);
    }
    if (s.id === "bande") {
      const [momento, quali, perche] = adesso(), carta = ([m, cw, lento, giorno, notte, nota]) => { const c = el("div", quali.includes(m) ? "banda adesso" : "banda", el("h3", "", `${m} metri`, quali.includes(m) && el("small", "", "da provare adesso")), cw && el("p", "freq", `CW ${cw} kHz${lento ? `, lento a ${lento}` : ""}`)), dl = el("dl", ""); for (const [x, y] of [["Giorno", giorno], ["Notte", notte]]) dl.append(el("dt", "", x), el("dd", "", y)); c.append(dl, el("p", "nota", nota)); return c; };
      metti(box, el("h2", "nascosto", "Che cosa provare adesso"), el("div", "chicca", el("p", "genere", "Adesso"), el("h3", "", momento === "il Sole è basso" ? "In Italia il Sole è basso" : `In Italia è ${momento}`), el("p", "", perche), el("p", "nota", "Sono indicazioni generali: la propagazione cambia ogni giorno e va verificata ascoltando.")), ...s.voci.map(apri), ...BANDE.map(carta), el("p", "nota", "Segmenti e frequenze di ritrovo secondo il piano di banda IARU, Regione 1."));
      return [s.nome, "Letture", box];
    }
    if (s.intro) metti(box, el("p", "grande-testo", s.intro));
    metti(box, ...s.voci.map(apri)); if (s.id === "aria" || s.id === "lontano") metti(box, bott("Prova un collegamento ›", "largo", () => vai("qso"))); if (s.id === "cielo") metti(box, bott("Banda per banda ›", "largo", () => vai("letture", "bande")));
    return [s.nome, "Letture", box];
  },
  codici() {
    const box = el("div", ""), g = giroDi(S.cod, SIGLE), gruppo = (nome, quale, solo = () => true) => { const d = el("details", "storia", el("summary", "", nome)); for (const t of TERMINI.filter(t => t.gruppo === quale && solo(t))) { const b = bott("", "voce-elenco", () => spiega(t)); b.append(el("span", "scritta", el("b", "", t.sigla), el("small", "", t.vuol)), el("span", "freccia", voce(S.cod, t.sigla).s >= 3 ? "✓" : "›")); d.append(b); } return d; };
    const nomi = [...g.nuove, ...g.ripasso], grande = bott("", "avvia", () => { nuovoGiro(); vai("giro", 0); }); grande.append(el("small", "", g.nuove.length ? "Due sigle nuove" : "Da ripassare"), el("b", "", (g.nuove.length ? g.nuove : g.ripasso.slice(0, 2)).join(" ")), el("span", "", "Comincia"));
    metti(box, nomi.length ? grande : el("p", "grande-testo", "Per oggi hai ripassato tutto: torna domani."), el("p", "nota", `Ne conosci ${sapute(S.cod, SIGLE)} su ${SIGLE.length}. Per ogni sigla: la spiegazione, il riconoscimento a orecchio e la scrittura in Morse.`), el("h2", "titoletto", "Cerca una sigla"), gruppo("Codice Q: le dodici indispensabili", "q", t => DODICI.includes(t.sigla)), gruppo("Codice Q: le altre", "q", t => !DODICI.includes(t.sigla)), gruppo("Sigle", "sigle"), gruppo("Segni di procedura", "proc"));
    return ["Codice Q e sigle", "Che cosa vogliono dire e come si usano", box];
  },
  // Un giro di sigle ha le stesse parti di una lezione: la spiegazione, l'ascolto, la scrittura.
  giro(k = 0) {
    k = +k || 0; if (!giro) nuovoGiro(); const tutte = [...giro.nuove, ...giro.ripasso].map(termine), prime = (giro.nuove.length ? giro.nuove : giro.ripasso.slice(0, 2)).map(termine), nomi = ["Sigle", "Ascolta", "Scrivi"], va = i => vai("giro", i, null, true), box = el("div", "corpo"); if (!tutte.length) return VISTE.codici();
    const sotto = passaggio(k > 0 ? [nomi[k - 1], () => va(k - 1)] : null, k < 2 ? [nomi[k + 1], () => va(k + 1)] : ["Altre due", () => { nuovoGiro(); if (giro.nuove.length + giro.ripasso.length) va(0); else vai("codici", null, null, true); }]);
    if (k === 0) { for (const t of prime) metti(box, el("div", "scheda-sigla", el("h2", "", t.sigla), conSegni(inOnda(t.sigla)), descrizione(t), el("div", "comandi", ascolta(inOnda(t.sigla), "▶ La sigla"), t.es !== inOnda(t.sigla) && ascolta(t.es, "▶ L'esempio")))); sotto.pronto(); }
    if (k === 1) esSignificato(box, {voci: mischia(tutte), fine: (p, g) => { box.replaceChildren(esitoNodo(`${g} su ${tutte.length}`, "Le sigle sbagliate vengono riproposte subito, quelle giuste dopo qualche giorno."), bott("Rifai l'ascolto", "largo", () => va(1))); sotto.pronto(); }});
    if (k === 2) esTasto(box, {serie: prime.length, gruppi: i => prime[i] ? {g: PROCEDURA.includes(prime[i].sigla) ? [inOnda(prime[i].sigla)] : [...prime[i].sigla], parola: inOnda(prime[i].sigla), it: prime[i].vuol, segni: true, nome: `${i + 1} di ${prime.length}`} : null, fine: p => { box.replaceChildren(esitoNodo(`Scrittura: ${p} %`, "Le ritroverai nel QSO di prova."), bott("Rifai la scrittura", "largo", () => va(2))); sotto.pronto(); }});
    return ["Codice Q e sigle", prime.map(t => t.sigla).join(" e "), righello(nomi, k, [], va), box, sotto];
  },
  qso() {
    const box = el("div", ""), c = {ruolo: S.imp.ruolo ?? "rispondo", guida: S.imp.guida ?? "si", modo: S.imp.modo ?? "scrivi", tipo: S.imp.qso === "lungo" ? "lungo" : "breve"}, TIPI = ["breve", "lungo"];
    const campo = (nome, k, ph) => { const i = el("input"); Object.assign(i, {value: S.profilo[k], placeholder: ph, autocomplete: "off", autocorrect: "off", autocapitalize: "characters", spellcheck: false}); i.addEventListener("input", () => { S.profilo[k] = normalizza(i.value); salva(); }); return el("label", "", nome, i); };
    const sel = (nome, k, opz) => { const s = el("select"); for (const [v, t] of opz) { const o = el("option", "", t); o.value = v; s.append(o); } s.value = c[k]; s.addEventListener("change", () => { c[k] = S.imp[k] = s.value; salva(); }); return el("label", "", nome, s); };
    const APRE = [["QRL?", "Chiedi se la frequenza è libera"], ["CQ CQ DE IU1XJQ K", "Chiamata generale: «a tutti, qui IU1XJQ, passo»"], ["UR RST 599 = NAME MARIO = QTH ALBA = HW? K", "Rapporto, nome, località, come mi ricevi?"]], CHIUDE = ["TNX QSO 73 <SK>", "Grazie del collegamento, saluti, fine"];
    const SCHEMA = {breve: ["Lo schema più comune: nominativi, rapporto, nome e località.", [...APRE, CHIUDE]], lungo: ["Come il QSO breve, con un passaggio in più sulla stazione e sul tempo.", [...APRE, ["HR PWR 5W = ANT DIPOLE = WX SUNNY TEMP 15 = UR WX? K", "Potenza, antenna, tempo. Che tempo fa da te?"], CHIUDE]]}[c.tipo];
    const passi = el("ol", "passi-qso"); for (const [cw, it] of SCHEMA[1]) passi.append(el("li", "", conSigle(cw), el("span", "", it), bott("▶", "piccolo", () => suona(cw))));
    metti(box, righello(["Breve", "Due chiacchiere"], TIPI.indexOf(c.tipo), [], i => { S.imp.qso = TIPI[i]; salva(); ridisegna(); }), el("p", "grande-testo", `${SCHEMA[0]} Tocca le sigle per la spiegazione.`), passi, bott("Comincia il QSO", "principale largo", () => { const no = nonTrasmissibili(io().call + io().nome + io().qth); if (no.length) { avviso("In Morse non si trasmettono: " + no.join(" ")); return; } scrollTo(0, 0); partita(box, c); }), el("p", "nota", `È un collegamento di prova: l'altra stazione è simulata dall'app e nulla viene trasmesso via radio. ${c.ruolo === "chiamo" ? "Tu chiami CQ e l'app risponde." : "L'app chiama CQ e tu rispondi."}${c.guida === "si" ? " A ogni passaggio trovi indicata la frase da trasmettere." : ""} Se non capisci, puoi chiedere QRS (più lentamente), AGN (ripeti) oppure QTH?, NAME?, RST?${c.tipo === "lungo" ? ", PWR?" : ""}`),
      el("details", "altro", el("summary", "", "Opzioni"), el("div", "campi uno", sel("Chi comincia", "ruolo", [["rispondo", "Chiama l'app, io rispondo"], ["chiamo", "Chiamo io, l'app risponde"]]), sel("Aiuto", "guida", [["si", "Con le frasi scritte"], ["no", "Senza aiuto"]]), sel("Come trasmetti", "modo", [["scrivi", "Scrivendo"], ["tasto", "Con il tasto"]])), el("div", "campi", campo("Nominativo", "call", "IU1XJQ"), campo("Nome", "nome", "MARIO"), campo("Località", "qth", "ALBA"))),
      riga("Operare in radio", "Il primo collegamento, le regole, il registro", "letture", "aria"));
    return ["Il QSO", "Il collegamento radio", box];
  },
  progressi() {
    const giorni = Object.keys(S.giorni).sort(); let fila = 0; const d = new Date(); if (!S.giorni[oggi()]) d.setDate(d.getDate() - 1);
    for (;; d.setDate(d.getDate() - 1)) { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; if (!S.giorni[k]) break; fila++; }
    const num = (n, t) => el("div", "", el("b", "", String(n)), el("small", "", t));
    const griglia = st => { const g = el("div", "lettere-stato"); for (const c of caratteri(LEZIONI.length)) { const v = st[c]; if (!v?.length) continue; const p = Math.round(100 * (v.length - sbagliate(v)) / v.length), i = el("i"); i.style.width = p + "%"; if (p < 90) i.style.background = "var(--rosso)"; g.append(el("div", "", c, el("small", "", p + "\u00a0%"), el("div", "barretta", i))); } return g.children.length ? g : el("p", "nota", "Nessun dato: i progressi compaiono dopo la prima lezione."); };
    const fonti = el("ol", "fonti-corso"); for (const [t, f, u] of FONTI) { if (!u) { fonti.append(el("li", "", `${t}: ${f}`)); continue; } const a = el("a", "", f); a.href = u; a.target = "_blank"; a.rel = "noopener"; fonti.append(el("li", "", t + ": ", a)); }
    const tutteQ = TERMINI.filter(t => t.es).map(t => t.sigla);
    return ["Progressi e fonti", "Sono salvati solo su questo telefono", el("div", "numeri", num(`${LEZIONI.filter(l => bene(l.n)).length}/${LEZIONI.length}`, "lezioni superate"), num(fila, "giorni di fila"), num(sapute(S.cod, tutteQ) + "/" + tutteQ.length, "sigle che sai")),
      el("h2", "titoletto", "Ascolto: quanto riconosci ogni lettera"), griglia(S.car), el("h2", "titoletto", "Scrittura: quanto trasmetti bene ogni lettera"), griglia(S.bat), el("p", "nota", "Negli ultimi venti tentativi."), el("h2", "titoletto", "Fonti del corso"), el("p", "", CREDITO), el("p", "nota prima", "Gli altri libri e siti consultati. Per aprire i siti serve internet."), fonti,
      el("h2", "titoletto", "Ricominciare"), bott("Azzera i progressi", "largo", b => { if (b.dataset.si) { S.corso = {}; S.libro = {}; S.foglio = 1; pagina = null; S.ultima = [1, 0]; S.car = {}; S.bat = {}; S.scambi = {car: {}, bat: {}}; S.cod = {}; S.giorni = {}; S.mano = {}; S.qso = 0; salva(); vai("progressi", null, null, true); } else { b.dataset.si = 1; b.textContent = "Tocca di nuovo per confermare"; setTimeout(() => { delete b.dataset.si; b.textContent = "Azzera i progressi"; }, 4000); } })];
  }
};
// Una partita del simulatore.
function partita(box, c) {
  const lui = corrispondente(Math.random, io().call), q = nuovoQso({ruolo: c.ruolo, tipo: c.tipo, io: io(), lui, ppm: S.imp.ppm}); let mostrato = false;
  const dial = el("div", "dialogo"), sotto = el("div", ""); box.replaceChildren(dial, sotto);
  const sente = m => {
    const tx = el("div", ""), v = {ppm: m.ppm, eff: Math.min(S.imp.eff + 4, m.ppm), mano: 0.08}; tx.hidden = true; tx.append(conSigle(m.messaggio.cw), el("p", "nota", m.messaggio.it));
    const b = el("div", "battuta lui", el("span", "chi", "L'altra stazione"), el("div", "comandi", bott("↻ Riascolta", "", () => suona(m.messaggio.cw, v)), bott("Mostra il testo", "", x => { tx.hidden = !tx.hidden; mostrato = true; x.textContent = tx.hidden ? "Mostra il testo" : "Nascondi il testo"; })), tx); dial.append(b); suona(m.messaggio.cw, v);
  };
  const turno = () => {
    spegniTasto(); sotto.replaceChildren(); if (q.finito) { fineQso(); return; }
    const s = q.suggerimento();
    if (c.guida === "si" && s) sotto.append(el("div", "chicca", el("p", "genere", "Da trasmettere"), conSigle(s.cw), el("p", "", s.it), el("div", "comandi", ascolta(s.cw, "▶ Senti come suona"))));
    let t = null, inp = null; const manda = () => {
      t?.finito(); const testo = t ? t.letto : inp.value; if (!attaccato(testo)) { avviso(t ? "Batti il tuo messaggio, poi tocca «Passo»." : "Scrivi il tuo messaggio, poi tocca «Passo»."); return; }
      const g = t && c.guida === "si" && s ? giudizioMano(s.cw, t) : null; dial.append(el("div", "battuta tu", el("span", "chi", "Tu"), conSigle(canone(testo)), g));
      const vaiAvanti = () => { const r = q.rispondi(testo); if (r.consigli.length) { const u = el("ul", ""); r.consigli.forEach(x => u.append(el("li", "", x))); dial.append(el("div", "richiamo nell-app", el("span", "etichetta", "Consigli"), u)); } if (r.messaggio) sente(r); turno(); sotto.scrollIntoView({block: "start", behavior: "smooth"}); };
      if (t) vaiAvanti(); else { sotto.replaceChildren(el("p", "conta", "Stai trasmettendo…"), bott("Salta", "", zitto)); const gen = generazione; suona(testo, {eff: S.imp.ppm, fine: () => { if (gen === generazione) dopo(300, vaiAvanti); }}); }
    };
    if (c.modo === "tasto") { t = tasto({atteso: c.guida === "si" && s ? s.cw : null}); sotto.append(t.nodo); } else { inp = el("textarea"); Object.assign(inp, {rows: 3, placeholder: "Il tuo messaggio", spellcheck: false, autocapitalize: "characters"}); inp.setAttribute("aria-label", "Il tuo messaggio"); sotto.append(inp); }
    sotto.append(el("div", "comandi", bott("Passo", "principale", manda), bott("Chiudi il QSO", "", () => vai("qso", null, null, true))));
  };
  const DATI = {call: ["Il suo nominativo", "Nominativo"], rst: ["Il rapporto che ti ha dato", "Rapporto"], nome: ["Il suo nome", "Nome"], qth: ["La sua località", "Località"], pwr: ["La sua potenza", "Potenza"]}, uguali = (k, a) => { const x = attaccato(a), y = attaccato(lui[k]); return k === "pwr" ? x.replace(/\D/g, "") === y.replace(/\D/g, "") : x === y; };
  const fineQso = () => {
    S.qso++; praticato(); salva(); const voci = DA_CAPIRE[c.tipo], campi = {}, form = el("div", "campi"); for (const k of voci) { campi[k] = el("input"); Object.assign(campi[k], {autocomplete: "off", autocorrect: "off", spellcheck: false}); form.append(el("label", "", DATI[k][0], campi[k])); } const es = el("div", ""), tutti = voci.length;
    sotto.append(el("h2", "titoletto", "Collegamento terminato. Che cosa hai ricevuto?"), form, bott("Controlla", "principale largo", b => { b.hidden = true; let ok = 0; const u = el("ul", ""); for (const k of voci) { const g = uguali(k, campi[k].value); ok += g; u.append(el("li", "", `${DATI[k][1]}: `, el("b", "", lui[k]), g ? " (giusto)" : campi[k].value ? ` (hai scritto ${campi[k].value.toUpperCase()})` : " (non scritto)")); } es.append(el("div", "chicca", el("h3", "", `${ok} su ${tutti}`), u, el("p", "", ok === tutti ? mostrato ? "Tutto giusto. La prossima volta prova senza mostrare il testo." : "Tutto giusto, ricevuto a orecchio." : "Alcuni dati non sono corretti. La prossima volta chiedi di ripeterli: QTH?, NAME?, RST? oppure PSE AGN."))); }), es, bott("Un altro QSO", "largo", () => { generazione++; partita(box, c); }), bott("Torna all'inizio", "largo", () => vai("home")));
  };
  const i = q.inizio(); if (i.messaggio) sente(i); turno();
}
// ---------- navigazione ----------
let profondo = 0, daRicaricare = false;
function disegna(st) {
  rrLuci(S.imp.luci);
  generazione++; zitto(); spegniTasto(); svegliaSchermo(false); if ($("foglio").open) $("foglio").close(); $("suono").hidden = true; $("apri-suono").setAttribute("aria-expanded", false);
  if (daRicaricare && st.v === "home") { location.reload(); return; }
  profondo = st.d ?? 0; ridisegna = () => disegna(st); const v = VISTE[st.v] ? st.v : "home", [t, s, ...corpo] = VISTE[v](st.a ?? undefined, st.b ?? undefined);
  const chiude = ["lezione", "giro", "ripasso"].includes(v) || v === "libro" && !!st.a; $("titolo").textContent = t; $("sottotitolo").textContent = s; $("sottotitolo").hidden = !s; $("indietro").hidden = v === "home"; $("indietro").textContent = chiude ? "✕" : "‹"; $("indietro").setAttribute("aria-label", chiude ? "Chiudi" : "Torna indietro"); document.body.classList.toggle("dentro", v !== "home"); $("vista").classList.toggle("a-parti", chiude); $("vista").replaceChildren(...corpo.filter(Boolean)); scrollTo(0, 0); rigaSuono();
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
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (!vecchia || ricarico) return; ricarico = true; if (profondo === 0 && $("suono").hidden) location.reload(); else { daRicaricare = true; avviso("È disponibile una nuova versione dell'app: verrà caricata quando torni alla pagina iniziale."); } });
  navigator.serviceWorker.register("./sw.js", {updateViaCache: "none"}).then(r => document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
}
