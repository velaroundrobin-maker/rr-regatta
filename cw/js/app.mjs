// Corso CW · Round Robin Labs™ · le schermate.
import {inMorse, tempi, applica, nuovoInterprete, normalizza, nonTrasmissibili} from "../../radio/js/morse.mjs";
import {pianifica} from "../../radio/js/suono.mjs";
import {svgIcona} from "../../radio/js/icone.mjs";
import {LEZIONI, FONTI, FRASI, STORIA_Q, STORIE_QSO, ALTRE_STORIE, ALTRE_CHICCHE, caratteri, nuoviDi, paroleFino} from "./lezioni.mjs";
import {TERMINI, PRIMA, termine, inOnda} from "./termini.mjs";
import {valuta, attaccato, canone} from "./testo.mjs";
import {nuovoQso, corrispondente} from "./qso.mjs";
import {segna, daRipassare, sapute, scelte, voce} from "./ripasso.mjs";
import {giudica, leggiBattuto} from "./mano.mjs";
import {leggi, stessaForma, esempio, LEGGIBILI} from "./scrittura.mjs";
import {RADIO, NOME, capisce, ascolta as ascoltaVoce, smetti, parla, zittisci} from "./voce.mjs";

const VERSIONE = "0.4.0", CHIAVE = "rr-corso-cw";
const $ = id => document.getElementById(id);
const el = (tag, cl, ...figli) => { const e = document.createElement(tag); if (cl) e.className = cl; e.append(...figli.filter(f => f != null && f !== false)); return e; };
const metti = (dove, ...figli) => dove.append(...figli.filter(f => f != null && f !== false));
const bott = (testo, cl, fare) => { const b = el("button", cl, testo); b.type = "button"; b.addEventListener("click", () => fare(b)); return b; };
const uno = a => a[Math.floor(Math.random() * a.length)];
const mischia = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
// Fra poco, se nel frattempo non si è cambiata pagina; a schermo spento si aspetta che si riaccenda.
const dopo = (ms, f) => { const t = generazione, fai = () => { if (t !== generazione) return; if (document.hidden) document.addEventListener("visibilitychange", fai, {once: true}); else f(); }; setTimeout(fai, ms); };

// ---------- memoria ----------
const S = {imp: {ppm: 20, eff: 8, tono: 700, volume: 0.8, ppmTasto: 10, tonoTasto: 600, disturbo: 0, scrive: "dito", attesa: 1}, corso: {}, profilo: {call: "IU1XJQ", nome: "", qth: ""}, lez: {}, car: {}, cod: {}, giorni: {}, mano: {}, qso: 0, dati: 3};
try { const s = JSON.parse(localStorage.getItem(CHIAVE) || "{}"); for (const k in s) S[k] = typeof S[k] === "object" ? {...S[k], ...s[k]} : s[k]; if (!(s.dati >= 3)) { S.dati = 3; if (S.imp.attesa === 0.8) S.imp.attesa = 1; if (S.imp.scrive === "tastiera") S.imp.scrive = "tasti"; } } catch { /* memoria non leggibile: si parte da capo */ }
let avvisato = false;
const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(S)); } catch { if (!avvisato) { avvisato = true; avviso("Il telefono non salva i progressi: libera spazio o esci dalla navigazione in incognito."); } } };
const oggi = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const praticato = () => { S.giorni[oggi()] = (S.giorni[oggi()] ?? 0) + 1; };
const contaCarattere = (c, ok) => { const v = S.car[c] ?? (S.car[c] = []); v.push(ok ? 1 : 0); if (v.length > 20) v.shift(); };
// Le dieci lezioni: per ognuna il miglior ripasso e il punto a cui si è arrivati.
const corso = n => S.corso[n] ?? (S.corso[n] = {meglio: 0, passo: 0});
const superata = n => (S.corso[n]?.meglio ?? 0) >= 90;
const prossima = () => LEZIONI.find(l => !superata(l.n))?.n ?? LEZIONI.length;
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

function rigaSuono() { const i = S.imp; $("apri-suono").innerHTML = svgIcona("cw"); $("apri-suono").append(`Velocità ${i.ppm} · tono ${i.tono} Hz`, el("span", "cambia", "Cambia")); }
function pannelloSuono() {
  const box = $("suono"); box.replaceChildren(); const i = S.imp;
  const curs = (nome, k, min, max, passo, unita, dopo) => {
    const v = el("b", "", `${i[k]}${unita}`), r = el("input"); Object.assign(r, {type: "range", min, max, step: passo, value: i[k]});
    r.addEventListener("input", () => { i[k] = +r.value; v.textContent = `${k === "volume" ? Math.round(i[k] * 100) : i[k]}${unita}`; dopo?.(); rigaSuono(); salva(); });
    if (k === "volume") v.textContent = Math.round(i[k] * 100) + unita;
    const l = el("label", "cursore", el("span", "", nome), r, v); l.agg = () => { r.value = i[k]; v.textContent = `${i[k]}${unita}`; }; return l;
  };
  const eff = curs("Velocità di gruppi e frasi: più bassa, pause più lunghe", "eff", 4, 40, 1, " ppm", () => { if (i.eff > i.ppm) { i.ppm = i.eff; lett.agg(); } });
  const lett = curs("Velocità delle lettere", "ppm", 5, 40, 1, " ppm", () => { if (i.eff > i.ppm) { i.eff = i.ppm; eff.agg(); } });
  const dist = el("select"); ["Nessuno", "Leggero", "Forte", "Forte, con evanescenza (QSB)"].forEach((t, k) => { const o = el("option", "", t); o.value = k; dist.append(o); }); dist.value = i.disturbo;
  dist.addEventListener("change", () => { i.disturbo = +dist.value; salva(); });
  const altro = el("details", "altro", el("summary", "", "Altre regolazioni"), eff, curs("Volume", "volume", 0.1, 1, 0.05, " %"), el("div", "campi uno", el("label", "", "Disturbo in banda", dist)),
    curs("Tasto: velocità di partenza, poi segue la tua mano", "ppmTasto", 5, 30, 1, " ppm"), curs("Tasto: tono", "tonoTasto", 400, 1000, 10, " Hz"), curs("Dito: attesa dopo ogni lettera", "attesa", 0.4, 2, 0.1, " s"));
  metti(box, lett, curs("Tono", "tono", 400, 1000, 10, " Hz"), el("div", "comandi", ascolta("ALBA", "▶ Prova", "principale"), bott("Chiudi", "", () => apriSuono(false))),
    el("p", "nota", "«ppm» vuol dire parole al minuto. Lascia le lettere fra 18 e 25: più lente si finisce per contare punti e linee. In cuffia, a volume basso, si sente meglio."), altro);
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
// ---------- scrivere col dito ----------
const conDito = () => S.imp.scrive !== "tasti";
let ridisegna = null;
const cambiaScrittura = () => bott(conDito() ? "Preferisco la tastiera" : "Preferisco scrivere col dito", "piccolo pieno", () => { S.imp.scrive = conDito() ? "tasti" : "dito"; salva(); ridisegna?.(); });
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
// ---------- l'esercizio ----------
// Uno solo, uguale dappertutto: senti una lettera, rispondi, sai subito se è giusta. Si risponde col dito, a voce o con i tasti.
// gruppi(k): le lettere della serie k (cinque, o una parola), oppure null quando è finito. tutti: i caratteri in gioco.
// recupera: le lettere sbagliate tornano nella serie dopo. fine(percento, quante).
const MODI = {dito: "Dito", voce: "Voce", tasti: "Tasti"};
let blocco = null;
const svegliaSchermo = async si => { try { if (si) blocco ??= await navigator.wakeLock?.request("screen"); else { await blocco?.release(); blocco = null; } } catch { blocco = null; } };
function esercizio(box, {gruppi, tutti, serie, recupera = true, parole = false, fine}) {
  let k = -1, gruppo = [], esiti = [], qui = 0, stato = "fermo", giuste = 0, tot = 0, giro = 0, vuoti = 0, foglio = null, soloDaSe = false; const daRivedere = [];
  const conta = el("p", "conta"), riga = el("div", "caselle"), msg = el("div", "responso"), area = el("div", "area"), modi = el("div", "modi");
  const via = bott("▶ Comincia", "principale", () => stato === "fermo" ? prossimaSerie() : stato === "sbagliata" ? avanti() : (vuoti = 0, chiedi())), salta = bott("Non la so", "", () => rispondi(null)), mia = bott("", "mia", () => eraGiusta());
  const gen = generazione, vivo = g => g === giro && gen === generazione;
  const modo = () => S.imp.scrive, ora = () => gruppo[qui], uguale = (a, b) => a === b || (modo() === "dito" && stessaForma(a, b));
  const ammessi = [...new Set(tutti)];
  const disegnaRiga = () => { riga.replaceChildren(); riga.style.gridTemplateColumns = `repeat(${Math.max(5, gruppo.length)},1fr)`; for (let i = 0; i < Math.max(5, gruppo.length); i++) { const e = esiti[i]; riga.append(el("div", `casella${e ? e.ok ? " giusta" : " sbagliata" : i === qui && stato !== "fermo" ? " ora" : ""}`, e ? canone(gruppo[i]) : "")); } };
  const dillo = (...x) => msg.replaceChildren(...x);
  const prossimaSerie = () => {
    const g = gruppi(++k); if (!g) { svegliaSchermo(false); praticato(); salva(); fine(tot ? Math.round(100 * giuste / tot) : 0, tot); return; }
    gruppo = [...g]; if (recupera) for (let i = 0; i < 2 && daRivedere.length; i++) gruppo[1 + 2 * i] = daRivedere.shift(); esiti = []; qui = 0; chiedi();
  };
  const chiedi = () => {
    const g = ++giro; stato = "chiesta"; via.textContent = "↻ Ripeti"; via.className = ""; salta.hidden = false; mia.hidden = true; area.classList.remove("spenta"); foglio?.pulisci();
    conta.textContent = `${parole ? "Parola" : "Serie"} ${k + 1}${serie ? ` di ${serie}` : ""}${tot ? ` · giuste ${giuste} su ${tot}` : ""}`; disegnaRiga(); dillo(modo() === "voce" ? "Ascolta, poi dilla." : "Che lettera è?"); statoVoce("ascolta");
    suona(ora(), {fine: tutto => { if (tutto && vivo(g) && stato === "chiesta" && modo() === "voce") aspettaVoce(g); else if (!tutto && vivo(g) && modo() === "voce") pausa("In pausa. Tocca «Ripeti» per riprendere."); }});
  };
  const rispondi = car => {
    if (stato !== "chiesta") return; giro++; smetti(); const q = ora(), ok = car !== null && uguale(car, q), prima = esiti[qui] === undefined; tot += prima; giuste += ok; esiti[qui] = {ok, car}; contaCarattere(q, ok); salva(); area.classList.add("spenta"); salta.hidden = true;
    if (ok) { stato = "giusta"; disegnaRiga(); dillo(el("b", "bene", "Giusto"), conSegni(q)); if (modo() === "voce") campanella(); dopo(modo() === "voce" ? 650 : 550, avanti); return; }
    stato = "sbagliata"; daRivedere.push(q); disegnaRiga(); via.textContent = "Avanti"; via.className = "principale"; dillo(el("span", "", car === null ? "Era" : `${{dito: "Ho letto", voce: "Ho sentito", tasti: "Hai toccato"}[modo()]} ${canone(car)}. Era`), conSegni(q));
    mia.hidden = car === null || modo() === "tasti"; mia.textContent = `${modo() === "dito" ? "Avevo scritto" : "Avevo detto"} ${canone(q)}`; const g = giro;
    if (modo() === "voce") { statoVoce("parla"); parla(`Era ${detta(q)}`, () => { if (vivo(g)) suona(q, {fine: t => { if (t && vivo(g)) dopo(700, () => { if (vivo(g)) avanti(); }); }}); }); } else dopo(250, () => { if (vivo(g)) suona(q); });
  };
  let ultimiTratti = null;
  const eraGiusta = () => { if (stato !== "sbagliata") return; const q = ora(); if (modo() === "dito") imparaMano(q, ultimiTratti); esiti[qui].ok = true; giuste++; daRivedere.pop(); S.car[q]?.splice(-1, 1, 1); salva(); disegnaRiga(); avanti(); };
  const avanti = () => { giro++; zitto(); if (++qui < gruppo.length) chiedi(); else if (parole) { stato = "giusta"; mia.hidden = salta.hidden = true; dillo(el("b", "bene", gruppo.join(""))); const g = giro; suona(gruppo.join(""), {eff: Math.min(S.imp.ppm, Math.max(12, S.imp.eff)), fine: () => { if (vivo(g)) dopo(400, () => { if (vivo(g)) prossimaSerie(); }); }}); } else prossimaSerie(); };
  // ---- la voce
  const scritta = el("b", "", ""), statoVoce = x => { const m = area.querySelector(".microfono"); if (!m) return; m.className = `microfono ${x}`; scritta.textContent = {ascolta: "Ascolta", tocca: "Dilla adesso", parla: "Senti", fermo: "In pausa"}[x]; };
  const pausa = perche => { giro++; stato = "chiesta"; statoVoce("fermo"); dillo(perche); };
  const aspettaVoce = g => {
    if (soloDaSe || !capisce()) { // senza riconoscimento: dici la lettera, poi il telefono dice qual era
      statoVoce("tocca"); dillo("Dilla ad alta voce: fra poco ti dico qual era."); dopo(2300, () => { if (!vivo(g) || stato !== "chiesta") return; const q = ora(); esiti[qui] = {ok: true, car: q}; stato = "giusta"; disegnaRiga(); dillo(el("span", "", "Era"), conSegni(q)); statoVoce("parla"); parla(detta(q), () => { if (vivo(g)) suona(q, {fine: t => { if (t && vivo(g)) dopo(500, () => { if (vivo(g)) avanti(); }); }}); }); }); return;
    }
    statoVoce("tocca"); dillo("Dilla: lettera, alfabeto radio o città.");
    ascoltaVoce(ammessi, x => {
      if (!vivo(g) || stato !== "chiesta") return;
      if (x.car) { vuoti = 0; rispondi(x.car); return; }
      if (x.altro) { vuoti = 0; rispondi(x.altro); return; }
      if (x.comando === "passo") { rispondi(null); return; }
      if (x.comando === "basta") { pausa("Mi fermo. Tocca «Ripeti» per riprendere."); return; }
      if (x.comando === "ripeti") { chiedi(); return; }
      if (x.errore === "permesso") { soloDaSe = true; avviso("Il telefono non mi fa usare il microfono. Puoi permetterlo dalle impostazioni del sito; intanto la dici tu e io ti dico qual era.", 9000); aspettaVoce(g); return; }
      if (x.errore) { soloDaSe = true; avviso("Il riconoscimento della voce non risponde: serve internet. Intanto la dici tu e io ti dico qual era.", 7000); aspettaVoce(g); return; }
      if (++vuoti >= 4) { vuoti = 0; pausa("Non ti sento più: mi fermo. Tocca «Ripeti» per riprendere."); return; }
      if (vuoti % 2) aspettaVoce(g); else chiedi();
    });
  };
  // ---- l'area della risposta
  const disegnaArea = () => {
    zitto(); modi.replaceChildren(el("span", "", "Rispondi con"), ...Object.entries(MODI).map(([m, t]) => { const b = bott(t, m === modo() ? "attivo" : "", () => { if (m === modo()) return; S.imp.scrive = m; salva(); disegnaArea(); if (stato === "chiesta") chiedi(); else if (stato === "sbagliata") mia.hidden = true; }); b.setAttribute("aria-pressed", m === modo()); return b; }));
    area.replaceChildren(); foglio = null; svegliaSchermo(modo() === "voce"); try { if (navigator.audioSession) navigator.audioSession.type = modo() === "voce" ? "play-and-record" : "playback"; } catch { /* non c'è */ }
    if (modo() === "dito") { const s = ammessi.filter(c => LEGGIBILI.includes(c)); foglio = lavagna({ammessi: [...new Set([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", ...s])], noti: s, scritta: x => { if (stato !== "chiesta") return; ultimiTratti = x.tratti; const q = ora(); rispondi(stessaForma(x.car, q) ? q : x.car); }}); area.append(foglio.nodo); }
    if (modo() === "tasti") { const g = el("div", "tastiera"); g.style.gridTemplateColumns = `repeat(${ammessi.length <= 4 ? 2 : ammessi.length <= 12 ? 4 : 6},1fr)`; for (const c of [...ammessi].sort((a, b) => /\d/.test(a) - /\d/.test(b) || a.localeCompare(b))) g.append(bott(canone(c), "", () => rispondi(c))); area.append(g); }
    if (modo() === "voce") { const m = el("div", "microfono fermo"); m.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/></svg>'; m.append(scritta); scritta.textContent = stato === "fermo" ? "Tocca «Comincia»" : "Tocca «Avanti»"; const l = ammessi.length <= 12 ? ammessi : [...gruppo.length ? [] : nuoviInGioco()];
      area.append(m, el("p", "nomi-radio", l.map(c => `${c} ${RADIO[c]}`).join(" · ")), el("p", "nota", capisce() ? "Meglio l'alfabeto radio, ma va bene anche «effe» o «Firenze». Puoi dire «ripeti», «non lo so», «basta». Serve internet: la voce la riconosce il servizio del telefono." : "Qui la voce non si può riconoscere, o manca internet: di' la lettera, poi ti dico qual era.")); }
  };
  const nuoviInGioco = () => ammessi.slice(-8);
  mia.hidden = salta.hidden = true; disegnaRiga(); disegnaArea(); dillo(parole ? "Adesso parole vere, una lettera alla volta." : "Senti una lettera, poi rispondi.");
  metti(box, conta, riga, msg, area, el("div", "comandi", via, salta, mia), modi);
  const ritorno = () => { if (gen !== generazione) { document.removeEventListener("visibilitychange", ritorno); return; } if (document.hidden) { smetti(); blocco = null; } else if (modo() === "voce") { svegliaSchermo(true); if (stato === "chiesta") pausa("In pausa. Tocca «Ripeti» per riprendere."); } };
  document.addEventListener("visibilitychange", ritorno);
  return {parti: () => { if (stato === "fermo") prossimaSerie(); }};
}
const detta = c => NOME[c] ? `${NOME[c]}, ${RADIO[c]}` : RADIO[c];
// Una serie di cinque: metà dalle lettere nuove, metà da tutte; mai tre uguali di seguito.
const cinque = (tutte, nuove = []) => { const g = []; while (g.length < 5) { const c = nuove.length && Math.random() < 0.5 ? uno(nuove) : uno(tutte); if (tutte.length > 1 && g.at(-1) === c && g.at(-2) === c) continue; g.push(c); } return g; };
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
const storiaNodo = (st, ch) => { const d = el("div", "grande-testo"); d.append(el("p", "genere", st[0]), el("h2", "guida-titolo", st[1]), ...st[2].map(t => el("p", "", t))); if (ch) d.append(chiccaNodo(ch)); return d; };
const chiccaNodo = ch => el("div", "chicca", el("p", "genere", "Chicca"), el("h3", "", ch[0]), el("p", "", ch[1]));
const riga = (titolo, sotto, v, a) => { const b = bott("", "voce-elenco", () => vai(v, a)); b.append(el("span", "scritta", el("b", "", titolo), el("small", "", sotto)), el("span", "freccia", "›")); return b; };
const deboli = () => Object.entries(S.car).filter(([c, v]) => v.length > 3 && v.slice(-10).reduce((a, b) => a + b, 0) / Math.min(10, v.length) < 0.85 && LEGGIBILI.includes(c)).sort((a, b) => a[1].reduce((x, y) => x + y, 0) / a[1].length - b[1].reduce((x, y) => x + y, 0) / b[1].length).map(([c]) => c);
// I passi di una lezione, uno dopo l'altro. Ogni coppia nuova si mescola subito con tutto quello che si sa già:
// studiare gruppi separati e unirli dopo fa dimenticare i primi (Koch, 1936).
function passiDi(n) {
  const l = LEZIONI[n - 1], prima = n > 1 ? caratteri(n - 1) : [], p = [{tipo: "storia"}]; let noti = prima;
  if (prima.length) p.push({tipo: "es", nome: "Riscaldamento", spiega: "Due serie con le lettere che sai già.", tutti: prima, serie: 2, gruppi: k => k < 2 ? cinque(prima, deboli().filter(c => prima.includes(c))) : null});
  for (const c of l.coppie) { const nuove = [...c], tutte = [...noti, ...nuove]; p.push({tipo: "coppia", nuove}, {tipo: "es", nome: noti.length ? `${nuove.join(" e ")}, poi in mezzo alle altre` : nuove.join(" e "), tutti: tutte, serie: 3, gruppi: k => k > 2 ? null : k === 0 ? cinque(nuove) : cinque(tutte, nuove)}); noti = tutte; }
  p.push({tipo: "es", id: "ripasso", nome: "Ripasso di tutto", spiega: "Quattro serie con tutte le lettere. Dal 90 % in su la lezione è superata.", tutti: noti, serie: 4, gruppi: k => k < 4 ? cinque(noti, nuoviDi(n)) : null});
  const corte = paroleFino(n).filter(w => w.length < 8), nuove = corte.filter(w => nuoviDi(n).some(c => w.includes(c))), par = mischia(nuove.length >= 3 ? nuove : corte).slice(0, 3);
  if (par.length) p.push({tipo: "es", id: "parole", nome: "Parole vere", tutti: noti, serie: par.length, parole: true, gruppi: k => par[k] ? [...par[k]] : null});
  p.push({tipo: "fine"}); return p;
}
const VISTE = {
  home() {
    const n = prossima(), l = LEZIONI[n - 1], iniziata = (S.corso[n]?.passo ?? 0) > 0, tutte = LEZIONI.every(x => superata(x.n)), box = el("div", "");
    const grande = bott("", "avvia", () => tutte ? vai("allena") : vai("lezione", n, S.corso[n]?.passo ?? 0)); grande.append(el("small", "", tutte ? "Le dieci lezioni sono fatte" : `Lezione ${n} di ${LEZIONI.length}`), el("b", "", tutte ? "Allenati" : l.coppie.join("").split("").join(" ")), el("span", "", tutte || iniziata ? "Continua" : n === 1 ? "Comincia" : "Comincia la lezione")); metti(box, grande);
    const g = el("div", "quadri"); for (const x of LEZIONI) { const b = bott("", `quadro${superata(x.n) ? " fatta" : ""}${x.n === n && !tutte ? " prossima" : ""}`, () => vai("lezione", x.n, x.n === n ? S.corso[n]?.passo ?? 0 : 0)); b.append(el("small", "", superata(x.n) ? "✓" : String(x.n)), el("b", "", x.coppie.join(" "))); b.setAttribute("aria-label", `Lezione ${x.n}: ${x.coppie.join(" ")}${superata(x.n) ? ", superata" : ""}`); g.append(b); }
    metti(box, el("h2", "titoletto", "Le dieci lezioni"), g, el("h2", "titoletto", "Poi"), riga("Codice Q e sigle", "Cinque alla volta, con la spiegazione", "codici"), riga("Il QSO", "Un collegamento simulato, passo per passo", "qso"), riga("Allenamento libero", "Lettere, parole, tasto, il tuo testo in Morse", "allena"), riga("Alfabeto", "Tutti i caratteri, da toccare e sentire", "alfabeto"), riga("Storie e curiosità", "Da Morse a Marte", "storie"),
      el("p", "nota", `Un quarto d'ora al giorno vale più di due ore la domenica. Versione ${VERSIONE}.`), bott("Progressi e fonti", "piccolo pieno", () => vai("progressi")));
    return ["Corso CW", "", box];
  },
  lezione(n, k = 0) {
    n = +n; const l = LEZIONI[n - 1], passi = passiDi(n), box = el("div", ""); k = Math.min(k, passi.length - 1); const p = passi[k], st = corso(n); if (p.tipo !== "fine") { st.passo = k; salva(); }
    const barra = el("div", "avanzamento"); barra.setAttribute("aria-label", `Passo ${k + 1} di ${passi.length}`); passi.forEach((_, i) => barra.append(el("i", i < k ? "fatto" : i === k ? "qui" : "")));
    const avanti = () => vai("lezione", n, k + 1, true);
    if (p.tipo === "storia") metti(box, storiaNodo(l.storia), bott("Avanti", "principale largo", avanti));
    if (p.tipo === "coppia") {
      const g = el("div", "coppia"); for (const c of p.nuove) { const b = bott("", "carta-lettera", x => { [...g.children].forEach(y => y.classList.remove("suona")); x.classList.add("suona"); suona(`${c} ${c} ${c}`); }); b.append(conSegni(c), el("small", "", RADIO[c])); g.append(b); }
      metti(box, el("p", "grande-testo", p.nuove.length > 1 ? "Due caratteri nuovi. Toccali: li senti tre volte. Ripetili a voce, come un suono solo." : "Un carattere nuovo."), g, bott("▶ Una dopo l'altra", "largo", () => suona(p.nuove.flatMap(c => [c, c]).concat(p.nuove, p.nuove).join(" "))), p.nuove === passi.find(x => x.tipo === "coppia").nuove && el("p", "consiglio", el("b", "", "Un consiglio. "), l.consiglio), bott("Adesso riconoscile", "principale largo", avanti));
    }
    if (p.tipo === "es") {
      metti(box, el("h2", "guida-titolo", p.nome), p.spiega && el("p", "nota prima", p.spiega)); const b2 = el("div", ""); metti(box, b2);
      const e = esercizio(b2, {...p, recupera: !p.parole, fine: (perc, quante) => {
        if (p.id === "ripasso" && quante) { st.meglio = Math.max(st.meglio, perc); st.ultimo = perc; salva(); }
        if (p.id === "ripasso" && quante && perc < 90) { box.replaceChildren(el("div", "scheda-sigla", el("h2", "", `${perc} %`), el("p", "grande-testo", "Ci sei quasi: serve il 90 %. Un altro giro di ripasso adesso, o domani: a mente riposata viene meglio.")), bott("Rifai il ripasso", "principale largo", () => vai("lezione", n, k, true)), bott("Vai avanti lo stesso", "largo", avanti)); return; }
        avanti(); }});
      if (k > 0 && navigator.userActivation?.hasBeenActive !== false && profondo >= 0 && k === entrato + 1) dopo(350, e.parti);
    }
    if (p.tipo === "fine") {
      const ok = superata(n), ult = st.ultimo; st.passo = 0; salva();
      metti(box, el("div", "scheda-sigla", el("h2", "", ok ? "Lezione superata" : "Lezione finita"), el("p", "grande-testo", ult == null ? "" : ok ? `Ripasso ${ult} %. Adesso conosci ${caratteri(n).length} caratteri.` : `Ripasso ${ult} %: per superarla serve il 90 %.`)), chiccaNodo(l.chicca),
        ok || n === LEZIONI.length ? n < LEZIONI.length ? bott(`Lezione ${n + 1}: ${LEZIONI[n].coppie.join(" ")}`, "principale largo", () => vai("lezione", n + 1, 0, true)) : bott("Codice Q e sigle", "principale largo", () => vai("codici", null, null, true)) : bott("Rifai il ripasso", "principale largo", () => vai("lezione", n, passi.findIndex(x => x.id === "ripasso"), true)), bott("Basta per oggi", "largo", () => vai("home", null, null, true)));
    }
    entrato = p.tipo === "storia" || p.tipo === "coppia" || p.tipo === "es" ? k : -9;
    return [`Lezione ${n}`, l.coppie.join(" "), barra, box];
  },
  allena(che) {
    const n = Math.max(1, LEZIONI.filter(l => superata(l.n)).length || prossima()), noti = caratteri(n).filter(c => LEGGIBILI.includes(c)), box = el("div", "");
    if (che === "lettere") { esercizio(box, {tutti: noti, gruppi: () => cinque(noti)}); return ["Lettere", "Tutte quelle che sai, finché vuoi", box]; }
    if (che === "sbagliate") { const d = deboli().slice(0, 6); if (!d.length) metti(box, el("p", "grande-testo", "Per ora non ci sono lettere che sbagli spesso. Torna dopo qualche lezione.")); else { metti(box, el("p", "nota prima", `Le lettere su cui inciampi: ${d.join(" ")}. Ascoltarle una contro l'altra è il modo più rapido per separarle.`)); esercizio(box, {tutti: d.length > 1 ? d : [...d, ...noti.filter(c => c !== d[0]).slice(-1)], gruppi: () => cinque(d.length > 1 ? d : [...d, ...noti.filter(c => c !== d[0]).slice(-1)])}); } return ["Quelle che sbaglio", "", box]; }
    if (che === "parole") { const w = paroleFino(n).filter(x => x.length < 9); esercizio(box, {tutti: noti, parole: true, recupera: false, gruppi: () => [...uno(w)]}); return ["Parole", "Una lettera alla volta, poi la parola intera", box]; }
    if (che === "seguito") {
      const tipo = el("select"), es = el("div", ""); for (const [v, t] of [["gruppi", "Gruppi di cinque"], ["parole", "Parole"], ["sigle", "Sigle e codice Q"], ["frasi", "Frasi da QSO"], ["nominativi", "Nominativi"], ["numeri", "Numeri e rapporti"]]) { const o = el("option", "", t); o.value = v; tipo.append(o); } tipo.value = S.imp.tipo ?? "gruppi"; if (!tipo.value) tipo.value = "gruppi";
      const parti = () => { zitto(); generazione++; S.imp.tipo = tipo.value; salva(); es.replaceChildren(); const sig = TERMINI.filter(t => t.es);
        const fai = {gruppi: () => ({cw: cinque(noti).join("")}), parole: () => ({cw: uno(paroleFino(n))}), sigle: () => ({cw: inOnda(uno(sig).sigla)}), frasi: () => { const [cw, it] = uno(FRASI); return {cw, it}; }, nominativi: () => { const c = corrispondente(); return {cw: c.call, it: `un nominativo inventato, prefisso di ${c.qthIt}`}; }, numeri: () => Math.random() < 0.5 ? {cw: `${uno(["4", "5"])}${uno([..."3456789"])}9`, it: "un rapporto RST"} : {cw: Array.from({length: 4}, () => uno([..."0123456789"])).join("")}}[tipo.value];
        esScrivi(es, {infinito: fai, noti: ["gruppi", "parole"].includes(tipo.value) ? noti : undefined}); };
      tipo.addEventListener("change", parti); metti(box, el("div", "campi uno", el("label", "", "Che cosa ascolti", tipo)), es); parti(); return ["Tutto di seguito", "Senti il gruppo intero, poi lo scrivi", box];
    }
    if (che === "batti") {
      const inp = el("input", "risposta"); Object.assign(inp, {placeholder: "Testo da battere (facoltativo)", autocomplete: "off", autocorrect: "off", autocapitalize: "characters", spellcheck: false}); inp.setAttribute("aria-label", "Testo da battere"); const esito = el("div", "esito"), sotto = el("div", ""); const t = tasto();
      metti(box, el("p", "grande-testo", "Batti quello che vuoi: l'app lo legge. Se scrivi un testo, alla fine giudica anche il ritmo."), inp, el("div", "comandi", bott("Proponi una parola", "", () => { inp.value = uno(paroleFino(n)); t.azzera(); esito.replaceChildren(); sotto.replaceChildren(); }), bott("▶ Senti", "", () => suona(inp.value || "CQ"))), t.nodo,
        bott("Controlla", "principale largo", () => { sotto.replaceChildren(); const att = inp.value || t.letto; if (!t.letto.trim()) { esito.replaceChildren(el("small", "", "Batti qualcosa, poi tocca «Controlla».")); return; } const r = valuta(att, t.letto, {spazi: false}); colora(esito, r); if (inp.value) esito.append(el("small", "", `${r.percento} % giusto.`)); const g = giudizioMano(attaccato(att), t); const li = elencoSigle(canone(t.letto)); if (g) sotto.append(g); if (li) sotto.append(el("div", "chicca", el("h3", "", "Che cosa hai detto"), li)); praticato(); salva(); }), esito, sotto);
      return ["Il tasto", "Prima impara a sentire, poi batti", box];
    }
    if (che === "eco") { esBatti(box, {voci: [...mischia(noti).slice(0, 5).map(c => ({cw: c.repeat(5), it: "sempre uguale"})), ...mischia(paroleFino(n)).slice(0, 3).map(cw => ({cw}))], fine: p => box.replaceChildren(el("div", "scheda-sigla", el("h2", "", `${p} %`), el("p", "grande-testo", "Per il ritmo vale più la calma della velocità.")), bott("Ancora", "principale largo", () => vai("allena", "eco", null, true)))}); return ["Ascolta e ribatti", "Senti com'è, poi battilo uguale", box]; }
    if (che === "scrivi") {
      const ta = el("textarea"); Object.assign(ta, {rows: 4, placeholder: "Scrivi qui: una frase, il tuo nominativo, un messaggio", spellcheck: false}); ta.setAttribute("aria-label", "Testo da trasformare in Morse"); const sotto = el("div", "");
      const agg = () => { sotto.replaceChildren(); const no = nonTrasmissibili(ta.value); if (no.length) sotto.append(el("p", "nota avviso-testo", "In Morse non si trasmettono: " + no.join(" "))); const li = elencoSigle(normalizza(ta.value)); if (li) sotto.append(el("div", "chicca", el("h3", "", "Sigle nel testo"), li)); };
      ta.addEventListener("input", agg);
      metti(box, el("p", "grande-testo", "Scrivi un testo e ascoltalo in Morse."), ta, el("div", "comandi", bott("▶ Ascolta", "principale", () => ta.value.trim() ? suona(ta.value) : avviso("Prima scrivi qualcosa.")), bott("■ Ferma", "", zitto)), el("p", "nota", "Per i segni di procedura scrivi fra < >: <AR>, <SK>, <BT>."), sotto);
      return ["Il tuo testo in Morse", "Alla velocità e al tono scelti in alto", box];
    }
    metti(box, riga("Lettere", "Cinque alla volta, con dito, voce o tasti", "allena", "lettere"), riga("Quelle che sbaglio", deboli().length ? deboli().slice(0, 6).join(" ") : "Per ora nessuna", "allena", "sbagliate"), riga("Parole", "Una lettera alla volta", "allena", "parole"), riga("Tutto di seguito", "Gruppi, parole, sigle, nominativi, frasi", "allena", "seguito"), el("h2", "titoletto", "Trasmettere"), riga("Ascolta e ribatti", "Senti com'è, poi battilo uguale", "allena", "eco"), riga("Il tasto", "Batti quello che vuoi", "allena", "batti"), riga("Il tuo testo in Morse", "Lo scrivi e lo ascolti", "allena", "scrivi"));
    return ["Allenamento libero", "Finché vuoi, senza voti", box];
  },
  alfabeto() { const box = el("div", ""); for (const [t, cc] of [["Lettere", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"], ["Cifre", "1234567890"], ["Segni", ".,?/"]]) { const g = el("div", "suoni alfabeto"); for (const c of cc) { const b = bott(conSegni(c), "", () => suona(c)); if (/[A-Z]/.test(c)) b.append(el("small", "", RADIO[c])); g.append(b); } metti(box, el("h2", "titoletto", t), g); } return ["Alfabeto", "Tocca un carattere per sentirlo", box]; },
  storie() {
    const box = el("div", ""), apri = (t, ...c) => el("details", "storia", el("summary", "", t), ...c), st = [...LEZIONI.map(l => l.storia), STORIA_Q, ...STORIE_QSO, ...ALTRE_STORIE], ch = [...LEZIONI.map(l => l.chicca), ...ALTRE_CHICCHE];
    metti(box, el("h2", "titoletto", "Storia e tecnica"), ...st.map(s => apri(s[1], ...s[2].map(t => el("p", "", t)))), el("h2", "titoletto", "Chicche"), ...ch.map(c => apri(c[0], el("p", "", c[1])))); return ["Storie e curiosità", "Tocca un titolo per leggerlo", box];
  },
  // Cinque sigle alla volta: prima quelle da ripassare, poi le nuove, nell'ordine in cui servono in un QSO.
  codici() {
    const box = el("div", ""), tutte = [...new Set([...PRIMA, ...TERMINI.filter(t => t.es).map(t => t.sigla)])].filter(k => termine(k)?.es);
    const via = () => {
      const v = daRipassare(S.cod, tutte, Date.now(), 5).map(termine); if (!v.length) { avviso("Per oggi hai ripassato tutto: torna domani."); return; } const nuove = v.filter(t => !voce(S.cod, t.sigla).viste); let i = 0; scrollTo(0, 0);
      const prova = () => { const e = el("div", ""); box.replaceChildren(e); esSignificato(e, {voci: mischia(v), verso: "senti", fine: (p, g) => box.replaceChildren(el("div", "scheda-sigla", el("h2", "", `${g} su ${v.length}`), el("p", "grande-testo", "Quelle sbagliate tornano subito, quelle giuste fra qualche giorno.")), bott("Altre cinque", "principale largo", via), bott("Basta così", "largo", () => vai("codici", null, null, true)))}); };
      const carta = () => { if (i >= nuove.length) { prova(); return; } const t = nuove[i++]; box.replaceChildren(el("p", "conta", `Sigla nuova ${i} di ${nuove.length}`), el("div", "scheda-sigla", el("h2", "", t.sigla), conSegni(inOnda(t.sigla)), descrizione(t), el("div", "comandi", ascolta(inOnda(t.sigla), "▶ La sigla"), t.es !== inOnda(t.sigla) ? ascolta(t.es, "▶ L'esempio") : "")), bott(i < nuove.length ? "Ho capito, avanti" : "Ho capito, provami", "principale largo", carta)); scrollTo(0, 0); dopo(200, () => suona(inOnda(t.sigla))); }; carta();
    };
    const gruppo = (nome, g) => { const d = el("details", "storia", el("summary", "", nome)); for (const t of TERMINI.filter(t => t.gruppo === g)) { const b = bott("", "voce-elenco", () => spiega(t)); b.append(el("span", "scritta", el("b", "", t.sigla), el("small", "", t.vuol)), el("span", "freccia", voce(S.cod, t.sigla).s >= 3 ? "✓" : "›")); d.append(b); } return d; };
    metti(box, bott(tutte.some(k => S.cod[k]?.viste) ? "Altre cinque" : "Impara le prime cinque", "principale largo", via), el("p", "nota", `Le sai ${sapute(S.cod, tutte)} su ${tutte.length}. Prima la spiegazione, poi le riconosci a orecchio.`), el("details", "storia", el("summary", "", STORIA_Q[1]), ...STORIA_Q[2].map(t => el("p", "", t))), el("h2", "titoletto", "Cerca una sigla"), gruppo("Codice Q", "q"), gruppo("Sigle", "sigle"), gruppo("Segni di procedura", "proc"));
    return ["Codice Q e sigle", "Che cosa vogliono dire e come si usano", box];
  },
  qso() {
    const box = el("div", ""), c = {ruolo: S.imp.ruolo ?? "rispondo", guida: S.imp.guida ?? "si", modo: S.imp.modo ?? "scrivi"};
    const campo = (nome, k, ph) => { const i = el("input"); Object.assign(i, {value: S.profilo[k], placeholder: ph, autocomplete: "off", autocorrect: "off", autocapitalize: "characters", spellcheck: false}); i.addEventListener("input", () => { S.profilo[k] = normalizza(i.value); salva(); }); return el("label", "", nome, i); };
    const sel = (nome, k, opz) => { const s = el("select"); for (const [v, t] of opz) { const o = el("option", "", t); o.value = v; s.append(o); } s.value = c[k]; s.addEventListener("change", () => { c[k] = S.imp[k] = s.value; salva(); }); return el("label", "", nome, s); };
    const passi = el("ol", "passi-qso"); for (const [cw, it] of [["QRL?", "Chiedi se la frequenza è libera"], ["CQ CQ DE IU1XJQ K", "Chiami: a tutti, qui IU1XJQ, passo"], ["UR RST 599 = NAME MARIO = QTH ALBA = HW? K", "Rapporto, nome, località, come mi ricevi?"], ["TNX QSO 73 <SK>", "Grazie del collegamento, saluti, fine"]]) passi.append(el("li", "", conSigle(cw), el("span", "", it), bott("▶", "piccolo", () => suona(cw))));
    metti(box, el("p", "grande-testo", "Un collegamento segue sempre lo stesso ordine. Tocca le sigle per la spiegazione."), passi, bott("Prova con un corrispondente", "principale largo", () => { const no = nonTrasmissibili(io().call + io().nome + io().qth); if (no.length) { avviso("In Morse non si trasmettono: " + no.join(" ")); return; } scrollTo(0, 0); partita(box, c); }), el("p", "nota", "È inventato e non trasmette nulla per radio. Chiama lui, tu rispondi con il copione davanti. Capisce anche QRS (più lento), AGN (ripeti), QTH?, NAME?, RST?."),
      el("details", "altro", el("summary", "", "Cambia come si fa"), el("div", "campi uno", sel("Chi comincia", "ruolo", [["rispondo", "Chiama lui: io rispondo"], ["chiamo", "Chiamo io"]]), sel("Aiuto", "guida", [["si", "Con il copione"], ["no", "Da solo"]]), sel("Come trasmetti", "modo", [["scrivi", "Scrivendo"], ["tasto", "Con il tasto"]])), el("div", "campi", campo("Nominativo", "call", "IU1XJQ"), campo("Nome", "nome", "MARIO"), campo("Località", "qth", "ALBA"))),
      ...STORIE_QSO.map(s => el("details", "storia", el("summary", "", s[1]), ...s[2].map(t => el("p", "", t)))));
    return ["Il QSO", "Il collegamento fra due stazioni", box];
  },
  progressi() {
    const giorni = Object.keys(S.giorni).sort(); let fila = 0; const d = new Date(); if (!S.giorni[oggi()]) d.setDate(d.getDate() - 1);
    for (;; d.setDate(d.getDate() - 1)) { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; if (!S.giorni[k]) break; fila++; }
    const num = (n, t) => el("div", "", el("b", "", String(n)), el("small", "", t)), let_ = el("div", "lettere-stato");
    for (const c of caratteri(LEZIONI.length)) { const v = S.car[c]; if (!v?.length) continue; const p = Math.round(100 * v.reduce((a, b) => a + b, 0) / v.length), i = el("i"); i.style.width = p + "%"; if (p < 90) i.style.background = "var(--rosso)"; let_.append(el("div", "", c, el("small", "", p + " %"), el("div", "barretta", i))); }
    const fonti = el("ol", "fonti-corso"); for (const [t, f, u] of FONTI) { const a = el("a", "", f); a.href = u; a.target = "_blank"; a.rel = "noopener"; fonti.append(el("li", "", t + ": ", a)); }
    const tutteQ = TERMINI.filter(t => t.es).map(t => t.sigla);
    return ["Progressi e fonti", "Restano solo su questo telefono", el("div", "numeri", num(`${LEZIONI.filter(l => superata(l.n)).length}/${LEZIONI.length}`, "lezioni superate"), num(fila, "giorni di fila"), num(sapute(S.cod, tutteQ) + "/" + tutteQ.length, "sigle che sai")),
      el("h2", "titoletto", "Caratteri"), let_.children.length ? let_ : el("p", "nota", "Qui vedrai quanto riconosci ogni carattere, negli ultimi venti ascolti."), el("h2", "titoletto", "Fonti del corso"), el("p", "nota prima", "Nessun testo è copiato: sono le fonti studiate per scriverlo. Per aprirle serve internet."), fonti,
      el("h2", "titoletto", "Ricominciare"), bott("Azzera i progressi", "largo", b => { if (b.dataset.si) { S.corso = {}; S.lez = {}; S.car = {}; S.cod = {}; S.giorni = {}; S.mano = {}; S.qso = 0; salva(); vai("progressi", null, null, true); } else { b.dataset.si = 1; b.textContent = "Tocca di nuovo per azzerare davvero"; setTimeout(() => { delete b.dataset.si; b.textContent = "Azzera i progressi"; }, 4000); } })];
  }
};
let entrato = -9;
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
  generazione++; zitto(); spegniTasto(); svegliaSchermo(false); if ($("foglio").open) $("foglio").close(); $("suono").hidden = true; $("apri-suono").setAttribute("aria-expanded", false);
  if (daRicaricare && st.v === "home") { location.reload(); return; }
  profondo = st.d ?? 0; ridisegna = () => disegna(st); const v = VISTE[st.v] ? st.v : "home", [t, s, ...corpo] = VISTE[v](st.a ?? undefined, st.b ?? undefined);
  $("titolo").textContent = t; $("sottotitolo").textContent = s; $("sottotitolo").hidden = !s; $("indietro").hidden = v === "home"; $("vista").replaceChildren(...corpo.filter(Boolean)); scrollTo(0, 0); rigaSuono();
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
