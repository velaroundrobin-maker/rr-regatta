// Stazione Ottobre Rosso · mattoncino LOG DI STAZIONE: elenco, modulo (anche a voce) e posizione («Dove sei?»).
import {st, cambiato, quandoCambia, elencoLocalita} from "./archivio.mjs?v=0.5.0";
import {MODI, banda, bandaKHz, modoTipico, dataUtc, oraUtc, dataItaliana, oraLocale, mancanti, distanza, registra, elimina, ordinati, filtra, numero, breveAntenna, breveApparato} from "./registro.mjs?v=0.5.0";
import {locatore, locatoreValido, normaLocatore, cercaLocalita, piuVicina, testoDistanza} from "./locatore.mjs?v=0.5.0";
import {interpreta} from "./dettato.mjs?v=0.5.0";
import {SINPO} from "./codici.mjs?v=0.5.0";
import {rapportoAscolto} from "./rapporto.mjs?v=0.5.0";

function crea(tag, classe, testo) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (testo != null) e.textContent = testo;
  return e;
}
const bottone = (testo, classe, fare) => { const b = crea("button", classe, testo); b.type = "button"; if (fare) b.addEventListener("click", fare); return b; };

// Frequenze leggibili all'italiana: «430,075 MHz», «7.055,1 kHz». Un valore approssimato («~27») resta com'è.
export function testoFreq(v, tipo) {
  const s = String(v ?? "").trim(), f = numero(s);
  if (!s) return "";
  if (!(f > 0) || /[~≈]/.test(s)) return s + (tipo === "qso" ? " MHz" : " kHz");
  return tipo === "qso"
    ? f.toLocaleString("it-IT", {minimumFractionDigits: f >= 1 ? 3 : 4, maximumFractionDigits: 6}) + " MHz"
    : f.toLocaleString("it-IT", {maximumFractionDigits: 3}) + " kHz";
}

const RAPIDI_RST = ["59", "57", "55", "599", "579"];
const CAMPI = {
  qso: [
    {k: "data", l: "Data UTC", ph: "AAAA-MM-GG"}, {k: "ora", l: "Ora UTC", ph: "HH:MM"},
    {k: "nominativo", l: "Nominativo", maiuscolo: true}, {k: "nome", l: "Nome"},
    {k: "qth", l: "QTH", tutta: true, localita: true}, {k: "locatore", l: "Locatore", maiuscolo: true, tutta: true},
    {k: "freq", l: "Frequenza MHz", decimale: true}, {k: "banda", l: "Banda"},
    {k: "modo", l: "Modo", lista: () => MODI}, {k: "pot", l: "Potenza W", decimale: true},
    {k: "via", l: "Via: ponte oppure Simplex", tutta: true, lista: () => ["Simplex", ...valoriUsati("qso", "via")]},
    {k: "rstInv", l: "RST inviato (come ricevi lui)", rapidi: RAPIDI_RST, tutta: true}, {k: "rstRic", l: "RST ricevuto (come ti riceve)", rapidi: RAPIDI_RST, tutta: true},
    {k: "apparato", l: "Apparato", tutta: true, lista: () => [...(st().stazione.ricetrasmettitori || []).map(breveApparato), ...valoriUsati("qso", "apparato")]},
    {k: "antenna", l: "Antenna", tutta: true, lista: () => [...(st().stazione.antenne || []).map(breveAntenna), ...valoriUsati("qso", "antenna")]},
    {k: "note", l: "Note", tutta: true, area: true},
    {k: "mioLoc", l: "Mio locatore", maiuscolo: true}, {k: "mioQth", l: "Mia posizione"}
  ],
  ascolti: [
    {k: "data", l: "Data UTC", ph: "AAAA-MM-GG"}, {k: "ora", l: "Ora UTC", ph: "HH:MM"},
    {k: "stazione", l: "Stazione / nominativo", tutta: true},
    {k: "qth", l: "Paese o QTH", tutta: true, localita: true}, {k: "locatore", l: "Locatore", maiuscolo: true, tutta: true},
    {k: "freq", l: "Frequenza kHz", decimale: true}, {k: "banda", l: "Banda"},
    {k: "modo", l: "Modo", lista: () => MODI}, {k: "rilevamento", l: "Rilevamento"},
    {k: "sinpo", l: "SINPO", tutta: true, sinpo: true},
    {k: "ricevitore", l: "Ricevitore", tutta: true, lista: () => [...[...(st().stazione.ricevitori || []), ...(st().stazione.ricetrasmettitori || [])].map(breveApparato), ...valoriUsati("ascolti", "ricevitore")]},
    {k: "antenna", l: "Antenna", tutta: true, lista: () => [...(st().stazione.antenne || []).map(breveAntenna), ...valoriUsati("ascolti", "antenna")]},
    {k: "note", l: "Note", tutta: true, area: true},
    {k: "mioLoc", l: "Mio locatore", maiuscolo: true}, {k: "mioQth", l: "Mia posizione"}
  ]
};
function valoriUsati(tipo, k) {
  const conta = new Map();
  for (const v of st()[tipo]) { const x = String(v[k] || "").trim(); if (x) conta.set(x, (conta.get(x) || 0) + 1); }
  return [...conta.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]);
}

export function montaRegistro({radice, avviso, vaiAStazione, apriGuida}) {
  const u = {tipo: "qso", cerca: "", solo: false, modulo: null};
  radice.replaceChildren();

  // ---------- testata del registro ----------
  const schede = crea("div", "sotto due");
  const bQso = bottone("QSO", "sottoscheda", () => { u.tipo = "qso"; disegna(); });
  const bAsc = bottone("ASCOLTI", "sottoscheda", () => { u.tipo = "ascolti"; disegna(); });
  schede.append(bQso, bAsc);
  const copia = crea("div", "avviso-copia"); copia.hidden = true;
  // Registro vuoto (prima apertura): come riprendere il log del Radio Lab.
  const vuoto = crea("div", "riquadro primo-avvio"); vuoto.hidden = true;
  vuoto.append(crea("p", null, "Il registro è vuoto."),
    crea("p", "nota", "Se hai già il log in Excel (per esempio «Log_di_Stazione_Ottobre_Rosso_IU1XJQ.xlsx» sul Drive), riprendilo una volta sola: STAZIONE › Riprendi da un Excel. Arrivano i QSO, gli ascolti e i dati di stazione (apparati, antenne, casa)."),
    bottone("RIPRENDI IL LOG DA UN EXCEL", "principale", () => vaiAStazione?.()));
  const nuovi = crea("div", "comandi grandi");
  const bVoce = bottone("🎤 QSO A VOCE", "principale", () => apriNuovo("qso", {}, {dettaSubito: true}));
  const bNuovo = bottone("+ NUOVO", "", () => apriNuovo(u.tipo));
  nuovi.append(bVoce, bNuovo);
  const riga = crea("div", "riga-cerca");
  const cerca = crea("input"); cerca.type = "search"; cerca.placeholder = "Cerca: nominativo, ponte, QTH, nota…"; cerca.autocomplete = "off";
  cerca.addEventListener("input", () => { u.cerca = cerca.value; disegnaElenco(); });
  const solo = crea("label", "interruttore"); const cb = crea("input"); cb.type = "checkbox";
  cb.addEventListener("change", () => { u.solo = cb.checked; disegnaElenco(); });
  solo.append(cb, document.createTextNode(" da completare"));
  riga.append(cerca, solo);
  const elenco = crea("div", "elenco-log");
  const nota = crea("p", "nota", "Data e ora sono in UTC. Tocca una voce per vederla o correggerla. Le voci con ⚠ hanno campi da completare. Tutto resta nel telefono: la copia in Excel si fa da STAZIONE.");
  const vistaElenco = crea("div"); vistaElenco.append(schede, vuoto, copia, nuovi, riga, elenco, nota);
  const vistaModulo = crea("div", "modulo-log"); vistaModulo.hidden = true;
  radice.append(vistaElenco, vistaModulo);

  function disegna() {
    bQso.classList.toggle("attiva", u.tipo === "qso"); bAsc.classList.toggle("attiva", u.tipo === "ascolti");
    bQso.textContent = `QSO · ${st().qso.length}`; bAsc.textContent = `ASCOLTI · ${st().ascolti.length}`;
    bNuovo.textContent = u.tipo === "qso" ? "+ NUOVO QSO" : "+ NUOVO ASCOLTO";
    const n = st().modificheDaCopia || 0;
    copia.hidden = n < 5;
    copia.textContent = `${n} modifiche non ancora copiate fuori dal telefono. Fai la copia da STAZIONE › Copia di sicurezza.`;
    vuoto.hidden = !!(st().qso.length || st().ascolti.length);
    disegnaElenco();
  }

  function disegnaElenco() {
    elenco.replaceChildren();
    const lista = ordinati(filtra(st()[u.tipo], u.cerca, u.solo, u.tipo));
    if (!lista.length) elenco.append(crea("p", "nota", u.cerca || u.solo ? "Nessuna voce trovata." : "Nessuna voce."));
    for (const v of lista) elenco.append(scheda(v, u.tipo));
  }

  function scheda(v, tipo) {
    const c = crea("button", "voce-log"); c.type = "button";
    const r1 = crea("div", "r1");
    r1.append(crea("b", null, `${v.n}. ${tipo === "qso" ? v.nominativo || "(senza nominativo)" : v.stazione || "(stazione?)"}`));
    if (tipo === "qso" && v.nome) r1.append(crea("span", null, " · " + v.nome));
    r1.append(crea("span", "quando", `${dataItaliana(v.data)} ${v.ora || ""}`));
    const det = [testoFreq(v.freq, tipo), v.banda, v.modo].filter(Boolean).join(" · ");
    const r2 = crea("div", "r2", det + (v.via ? " · " + v.via : ""));
    const d = distanza(v);
    const r3 = crea("div", "r2", [
      tipo === "qso" ? `RST ${v.rstInv || "–"} / ${v.rstRic || "–"}` : v.sinpo ? `SINPO ${v.sinpo}` : "",
      v.qth, d ? testoDistanza(d) : ""].filter(Boolean).join(" · "));
    c.append(r1, r2, r3);
    const m = mancanti(v, tipo);
    if (m.length) c.append(crea("div", "manca", "⚠ manca: " + m.join(", ")));
    c.addEventListener("click", () => apriModulo(tipo, v));
    return c;
  }

  // ---------- modulo ----------
  function apriNuovo(tipo, campi = {}, opzioni = {}) {
    const pos = st().posizione || {};
    const ora = new Date();
    const voce = {...(st().predefiniti?.[tipo] || {}), data: dataUtc(ora), ora: oraUtc(ora), mioLoc: pos.loc || "", mioQth: pos.nome || "", ...campi};
    if (voce.freq && !campi.banda) voce.banda = tipo === "qso" ? banda(voce.freq) : bandaKHz(voce.freq);
    u.tipo = tipo;
    apriModulo(tipo, voce, {nuovo: true, ...opzioni});
  }

  function apriModulo(tipo, voce, opzioni = {}) {
    const m = u.modulo = {tipo, voce: {...voce}, nuovo: !!opzioni.nuovo, ritorno: opzioni.ritorno, input: {}, dettatoAggiunto: ""};
    vistaElenco.hidden = true; vistaModulo.hidden = false; vistaModulo.replaceChildren();
    history.pushState({v: "log", modulo: true, d: (history.state?.d || 0) + 1}, "");
    const titolo = crea("h2", "titoletto", m.nuovo ? (tipo === "qso" ? "Nuovo QSO" : "Nuovo ascolto") : `${tipo === "qso" ? "QSO" : "Ascolto"} n. ${voce.n}`);
    const testa = crea("div", "testa-modulo");
    testa.append(titolo, bottone(tipo === "qso" ? "❓ Come si fa un QSO" : "❓ Come si fa un rapporto", "come-si-fa", () => apriGuida?.(tipo === "qso" ? "qso-fonia" : "rapporto-ascolto")));
    vistaModulo.append(testa);
    vistaModulo.append(bloccoVoce(m));
    const griglia = crea("div", "griglia-log");
    for (const f of CAMPI[tipo]) griglia.append(campo(m, f));
    vistaModulo.append(griglia);
    const manca = crea("p", "manca"); m.manca = manca;
    vistaModulo.append(manca);
    const comandi = crea("div", "comandi grandi");
    comandi.append(bottone("SALVA", "principale", () => salvaModulo(m)), bottone("Annulla", "", () => history.back()));
    vistaModulo.append(comandi);
    if (tipo === "ascolti") vistaModulo.append(bloccoRapporto(m));
    if (!m.nuovo) {
      const el = bottone("Elimina questa voce", "ferma largo", () => {
        if (!el.dataset.sicuro) { el.dataset.sicuro = "1"; el.textContent = "Tocca di nuovo per eliminarla davvero"; setTimeout(() => { delete el.dataset.sicuro; el.textContent = "Elimina questa voce"; }, 4000); return; }
        elimina(st(), tipo, voce.id); cambiato(); avviso(`${tipo === "qso" ? "QSO" : "Ascolto"} n. ${voce.n} eliminato.`, 4000); chiudi();
      });
      vistaModulo.append(el);
    }
    aggiornaManca(m);
    scrollTo(0, 0);
    if (opzioni.dettaSubito) setTimeout(() => m.detta?.(), 50);
  }

  // ---------- ASCOLTI: la lettera del rapporto d'ascolto, dai dati scritti nel modulo ----------
  function bloccoRapporto(m) {
    const box = crea("div", "rapporto");
    const scelta = {tipo: "emittente", lingua: "it"};
    const pannello = crea("div", "riquadro"); pannello.hidden = true;
    const apriB = bottone("✉ PREPARA IL RAPPORTO D'ASCOLTO", "largo", () => { pannello.hidden = !pannello.hidden; if (!pannello.hidden) { scrivi(); pannello.scrollIntoView({block: "nearest"}); } });
    const tipi = crea("div", "sotto due"), lingue = crea("div", "sotto due");
    const bTipo = {emittente: bottone("A UN'EMITTENTE", "sottoscheda", () => { scelta.tipo = "emittente"; scrivi(); }),
      radioamatore: bottone("A UN RADIOAMATORE", "sottoscheda", () => { scelta.tipo = "radioamatore"; scrivi(); })};
    const bLingua = {it: bottone("ITALIANO", "sottoscheda", () => { scelta.lingua = "it"; scrivi(); }),
      en: bottone("INGLESE", "sottoscheda", () => { scelta.lingua = "en"; scrivi(); })};
    tipi.append(bTipo.emittente, bTipo.radioamatore); lingue.append(bLingua.it, bLingua.en);
    const oggetto = crea("input"); oggetto.autocomplete = "off";
    const testo = crea("textarea", "testo-rapporto"); testo.rows = 16; testo.spellcheck = false;
    const manca = crea("p", "manca");
    function scrivi() {
      for (const [k, b] of Object.entries(bTipo)) b.classList.toggle("attiva", k === scelta.tipo);
      for (const [k, b] of Object.entries(bLingua)) b.classList.toggle("attiva", k === scelta.lingua);
      const r = rapportoAscolto(leggiVoce(m), st().stazione || {}, scelta);
      oggetto.value = r.oggetto; testo.value = r.testo;
      manca.textContent = r.mancano.length ? "⚠ Da completare nella lettera, fra parentesi quadre: " + r.mancano.join(", ") + "." : "";
    }
    const intero = () => (scelta.lingua === "it" ? "Oggetto: " : "Subject: ") + oggetto.value + "\n\n" + testo.value;
    const comandi = crea("div", "comandi");
    comandi.append(bottone("Copia", "principale", async () => {
      try { await navigator.clipboard.writeText(intero()); avviso("Lettera copiata: incollala nella mail.", 4000); }
      catch { testo.select(); avviso("Copia non riuscita: il testo è selezionato, tieni premuto e scegli Copia.", 6000); }
    }));
    if (navigator.share) comandi.append(bottone("Condividi (mail…)", "", async () => {
      try { await navigator.share({title: oggetto.value, text: testo.value}); }
      catch (e) { if (e.name !== "AbortError") avviso("Condivisione non riuscita: usa Copia.", 5000); }
    }));
    comandi.append(bottone("Riscrivi dai dati", "", scrivi));
    const eOggetto = crea("label", "campo-log tutta"); eOggetto.append(crea("span", null, "Oggetto"), oggetto);
    pannello.append(crea("h2", "titoletto", "Rapporto d'ascolto"), tipi, lingue, eOggetto, testo, manca, comandi,
      crea("p", "nota", "La lettera usa i dati scritti qui sopra e quelli di STAZIONE. Controllala e completa le parti fra parentesi quadre: senza quello che hai sentito, con gli orari, la stazione non può confermare. A un radioamatore serve anche il nominativo del suo corrispondente. «Riscrivi dai dati» rifà la lettera e cancella le tue correzioni."));
    box.append(apriB, pannello);
    return box;
  }

  function chiudi() {
    if (!u.modulo) return;
    u.modulo.ferma?.();
    const r = u.modulo.ritorno;
    u.modulo = null;
    vistaModulo.hidden = true; vistaElenco.hidden = false; vistaModulo.replaceChildren();
    disegna();
    if (r) r();
  }
  // Il tasto Indietro del telefono (o «Annulla») chiude il modulo senza salvare.
  addEventListener("popstate", () => { if (u.modulo && !history.state?.modulo) chiudi(); });

  function leggiVoce(m) {
    const v = {...m.voce};
    for (const [k, el] of Object.entries(m.input)) v[k] = el.value.trim();
    for (const k of ["nominativo", "locatore", "mioLoc"]) if (v[k] !== undefined) v[k] = v[k].toUpperCase().replace(/\s+/g, k === "nominativo" ? "" : "");
    if (!v.banda && v.freq) v.banda = m.tipo === "qso" ? banda(v.freq) : bandaKHz(v.freq);
    return v;
  }
  function aggiornaManca(m) {
    const v = leggiVoce(m), mm = mancanti(v, m.tipo);
    m.manca.textContent = mm.length ? "⚠ Da completare (si può salvare lo stesso): " + mm.join(", ") + "." : "Completo.";
    m.manca.classList.toggle("ok", !mm.length);
    const d = distanza(v);
    if (m.distanza) m.distanza.textContent = d ? "Da te: " + testoDistanza(d) : locatoreValido(v.locatore) ? "Manca il tuo locatore (in fondo al modulo)." : "";
    if (m.locale) m.locale.textContent = oraLocale(v.data, v.ora) ? "ora italiana " + oraLocale(v.data, v.ora) : "";
  }

  function salvaModulo(m) {
    const v = leggiVoce(m);
    const chiave = m.tipo === "qso" ? v.nominativo || v.qth || v.note : v.stazione || v.freq || v.note;
    if (!chiave) { avviso(m.tipo === "qso" ? "Scrivi almeno il nominativo (o il QTH, o una nota)." : "Scrivi almeno la stazione o la frequenza."); return; }
    for (const k of ["locatore", "mioLoc"]) if (v[k] && !locatoreValido(v[k])) { avviso(`Il ${k === "mioLoc" ? "tuo locatore" : "locatore"} «${v[k]}» non ha la forma giusta (per esempio JN34VS).`); return; }
    m.ferma?.();
    const salvata = registra(st(), m.tipo, v);
    cambiato();
    avviso(`${m.tipo === "qso" ? "QSO" : "Ascolto"} n. ${salvata.n} salvato.`, 3000);
    history.back();
  }

  function campo(m, f) {
    const box = crea("label", "campo-log" + (f.tutta ? " tutta" : ""));
    box.append(crea("span", null, f.l));
    let el;
    if (f.area) { el = crea("textarea"); el.rows = 4; }
    else { el = crea("input"); el.autocomplete = "off"; if (f.ph) el.placeholder = f.ph; }
    if (f.decimale) el.inputMode = "decimal";
    if (f.maiuscolo) { el.autocapitalize = "characters"; el.spellcheck = false; el.classList.add("maiuscolo"); }
    el.value = m.voce[f.k] ?? "";
    m.input[f.k] = el;
    box.append(el);
    if (f.lista) {
      const id = "dl-" + m.tipo + "-" + f.k;
      const dl = crea("datalist"); dl.id = id;
      for (const x of [...new Set(f.lista())]) { const o = crea("option"); o.value = x; dl.append(o); }
      el.setAttribute("list", id); box.append(dl);
    }
    el.addEventListener("input", () => {
      el.classList.remove("dettato");
      if (f.k === "freq") { const b = m.tipo === "qso" ? banda(el.value) : bandaKHz(el.value); if (b) { m.input.banda.value = b; const mt = modoTipico(b); if (mt && !m.input.modo.value) m.input.modo.value = mt; } }
      aggiornaManca(m);
    });
    if (f.k === "ora") {
      const r = crea("div", "riga-piccola");
      m.locale = crea("span", "nota-campo");
      r.append(bottone("Adesso", "piccolo", () => { const d = new Date(); m.input.data.value = dataUtc(d); m.input.ora.value = oraUtc(d); aggiornaManca(m); }), m.locale);
      box.append(r);
    }
    if (f.rapidi) {
      const r = crea("div", "rapidi");
      for (const x of f.rapidi) r.append(bottone(x, "piccolo", () => { el.value = x; aggiornaManca(m); }));
      box.append(r);
    }
    if (f.sinpo) box.append(sceltaSinpo(el, m));
    if (f.localita) box.append(suggerimenti(el, m));
    if (f.k === "locatore") { m.distanza = crea("span", "nota-campo"); box.append(m.distanza); }
    if (f.k === "mioLoc") {
      const r = crea("div", "riga-piccola");
      r.append(bottone("📍 Dove sono adesso", "piccolo", () => {
        const p = st().posizione; if (!p) { avviso("Posizione non impostata: tocca 📍 in alto."); return; }
        m.input.mioLoc.value = p.loc; m.input.mioQth.value = p.nome || ""; aggiornaManca(m);
      }));
      box.append(r);
    }
    return box;
  }

  // QTH → proposte dall'elenco delle località; toccandone una si mette anche il locatore (approssimato al paese).
  function suggerimenti(el, m) {
    const box = crea("div", "proposte");
    let t = 0;
    el.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(async () => {
        box.replaceChildren();
        const q = el.value.trim();
        if (q.length < 3) return;
        let elenco; try { elenco = await elencoLocalita(); } catch { return; }
        for (const l of cercaLocalita(elenco, q, 5)) {
          box.append(bottone(`${l.nome} · ${l.zona} · ${locatore(l.lat, l.lon, 6)}`, "piccolo proposta", () => {
            el.value = l.nome;
            m.input.locatore.value = locatore(l.lat, l.lon, 6);
            m.input.locatore.classList.add("dettato");
            box.replaceChildren(crea("span", "nota-campo", "Locatore preso dal centro del paese: se il corrispondente te lo dice, metti il suo."));
            aggiornaManca(m);
          }));
        }
      }, 250);
    });
    return box;
  }

  // SINPO: cinque righe di cifre da toccare; scrivono «3 4 3 3 3» nel campo (che resta modificabile).
  function sceltaSinpo(el, m) {
    const box = crea("div", "sinpo");
    const cifre = () => { const t = el.value.replace(/\s/g, ""); return /^[1-5–-]{5}$/.test(t) ? [...t].map(c => /[1-5]/.test(c) ? +c : 0) : [0, 0, 0, 0, 0]; };
    const righe = SINPO.colonne.map((col, i) => {
      const r = crea("div", "sinpo-riga");
      r.append(crea("b", null, col.lettera));
      col.valori.forEach((testo, j) => {
        const b = bottone(String(j + 1), "piccolo"); b.title = testo;
        b.addEventListener("click", () => {
          const c = cifre(); c[i] = j + 1;
          el.value = c.map(x => x || "–").join(" ");
          segna(); aggiornaManca(m);
        });
        r.append(b);
      });
      r.append(crea("span", "nota-campo", ""));
      return r;
    });
    const segna = () => {
      const c = cifre();
      righe.forEach((r, i) => {
        r.querySelectorAll("button").forEach((b, j) => b.classList.toggle("scelto", c[i] === j + 1));
        r.lastChild.textContent = c[i] ? SINPO.colonne[i].valori[c[i] - 1] : SINPO.colonne[i].nome;
      });
    };
    el.addEventListener("input", segna);
    box.append(...righe);
    segna();
    return box;
  }

  // ---------- a voce ----------
  function bloccoVoce(m) {
    const box = crea("div", "voce-dettato");
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const riga = crea("div", "comandi");
    const bDetta = bottone("🎤 DETTA", "principale");
    const stato = crea("p", "nota-campo", SR ? "Tocca 🎤 DETTA e parla: nominativo (anche con l'alfabeto fonetico), nome, QTH, rapporti, frequenza, ponte, potenza. Poi ■ FINE." : "Questo browser non ha il riconoscimento della voce: detta con il microfono della tastiera qui sotto e tocca «Compila i campi dal testo».");
    const testo = crea("textarea", "testo-dettato"); testo.rows = 3;
    testo.placeholder = "Qui il testo dettato. Va bene anche il microfono della tastiera del telefono (funziona senza internet se hai scaricato l'italiano).";
    const provv = crea("p", "nota-campo provvisorio");
    const bCompila = bottone("Compila i campi dal testo", "", () => compila(m, testo.value));
    riga.append(bDetta, bCompila);
    box.append(riga, stato, provv, testo);
    if (!SR) { bDetta.hidden = true; return box; }
    let rec = null, vuole = false, finale = "";
    const ferma = () => { vuole = false; try { rec?.stop(); } catch { /* già fermo */ } bDetta.textContent = "🎤 DETTA"; bDetta.classList.add("principale"); };
    m.ferma = ferma;
    const avvia = () => {
      rec = new SR(); rec.lang = "it-IT"; rec.continuous = true; rec.interimResults = true;
      rec.onresult = e => {
        let provvisorio = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) finale += (finale ? " " : "") + r[0].transcript.trim();
          else provvisorio += r[0].transcript;
        }
        testo.value = (m.testoPrima ? m.testoPrima + " " : "") + finale;
        provv.textContent = provvisorio;
      };
      rec.onerror = e => {
        const msg = {"network": "Il riconoscimento della voce del browser ha bisogno di internet. Senza rete detta con il microfono della tastiera qui sotto, poi tocca «Compila i campi dal testo».",
          "not-allowed": "Microfono non consentito per questa pagina: abilitalo dal lucchetto accanto all'indirizzo.", "service-not-allowed": "Riconoscimento della voce non disponibile su questo telefono: usa il microfono della tastiera.",
          "audio-capture": "Microfono non disponibile: forse lo sta usando un'altra app, o il CW in ascolto (fermalo con ■ FERMA). Puoi dettare con il microfono della tastiera qui sotto.",
          "language-not-supported": "L'italiano non è disponibile per il riconoscimento della voce del browser: usa il microfono della tastiera.",
          "no-speech": "", "aborted": ""}[e.error] ?? "Errore del riconoscimento: " + e.error;
        if (msg) { stato.textContent = msg; ferma(); }
      };
      rec.onend = () => {
        provv.textContent = "";
        if (vuole) { try { rec.start(); } catch { ferma(); } return; } // Android si ferma dopo un silenzio: si riparte finché non tocchi FINE
        if (finale) compila(m, testo.value);
      };
      try { rec.start(); } catch (e) { stato.textContent = "Riconoscimento non avviato: " + e.message; return; }
      vuole = true; bDetta.textContent = "■ FINE"; bDetta.classList.remove("principale");
      stato.textContent = "Parla pure. Quando hai finito tocca ■ FINE: i campi si riempiono e li controlli prima di salvare.";
    };
    bDetta.addEventListener("click", () => {
      if (vuole) { ferma(); return; }
      m.testoPrima = testo.value.trim(); finale = "";
      avvia();
    });
    m.detta = () => bDetta.click();
    return box;
  }

  function compila(m, testo) {
    if (!testo.trim()) return;
    const {campi, trovati} = interpreta(testo, {stazione: st().stazione, mio: st().stazione.nominativo || ""});
    if (m.tipo === "ascolti") {
      if (campi.nominativo) campi.stazione = campi.nominativo;
      if (campi.freq) campi.freq = String(Math.round(+campi.freq * 1e6) / 1e3);
      for (const k of ["nominativo", "nome", "rstInv", "rstRic", "via", "pot", "apparato"]) delete campi[k];
    }
    const nota = campi.notaRapporto; delete campi.notaRapporto;
    for (const [k, v] of Object.entries(campi)) {
      const el = m.input[k]; if (!el) continue;
      el.value = v; el.classList.add("dettato");
    }
    if (campi.freq) { const b = m.tipo === "qso" ? banda(campi.freq) : bandaKHz(campi.freq); if (b) { m.input.banda.value = b; m.input.banda.classList.add("dettato"); if (!campi.modo && !m.input.modo.value) m.input.modo.value = modoTipico(b); } }
    // Il testo dettato va anche nelle note, così non si perde niente.
    const aggiunta = (nota ? `S-meter ${nota}. ` : "") + `Dettato: «${testo.trim()}»`;
    if (m.dettatoAggiunto !== aggiunta) {
      const n = m.input.note;
      n.value = (m.dettatoAggiunto && n.value.includes(m.dettatoAggiunto) ? n.value.replace(m.dettatoAggiunto, aggiunta) : (n.value ? n.value + "\n" : "") + aggiunta);
      m.dettatoAggiunto = aggiunta;
    }
    aggiornaManca(m);
    avviso(trovati.length ? "Dal dettato: " + trovati.join(", ") + ". Controlla i campi in giallo, poi SALVA." : "Nel dettato non ho trovato campi da riempire: il testo è nelle note.", 6000);
  }

  quandoCambia(() => { if (!u.modulo) disegna(); });
  disegna();
  return {apriNuovo, disegna, chiudi, aperto: () => !!u.modulo};
}

// ---------- posizione: «Dove sei?» ----------
export function montaPosizione({bottonePos, pannello, avviso}) {
  const mostra = () => {
    const p = st().posizione;
    bottonePos.textContent = p ? `📍 ${p.loc.slice(0, 6)} · ${p.nome || ""}` : "📍 Dove sei?";
  };
  pannello.replaceChildren();
  const stato = crea("p", "nota-campo");
  const riga = crea("div", "comandi");
  const bGps = bottone("📍 PRENDI DAL GPS", "principale", gps);
  const bCasa = bottone("🏠 CASA", "", () => {
    const s = st().stazione, loc = (String(s.locatore || "").toUpperCase().match(/[A-R]{2}\d{2}[A-X]{2}\d{2}|[A-R]{2}\d{2}[A-X]{2}/) || [""])[0];
    if (!loc) { avviso("Nei dati di stazione manca il locatore di casa."); return; }
    imposta({loc, nome: "casa (" + String(s.qth || "").split("—")[0].trim() + ")", fonte: "casa"});
  });
  riga.append(bGps, bCasa);
  const cerca = crea("input"); cerca.type = "search"; cerca.placeholder = "oppure scrivi dove sei (paese, porto)…"; cerca.autocomplete = "off";
  const proposte = crea("div", "proposte");
  const chiudi = bottone("Chiudi", "piccolo", () => { pannello.hidden = true; });
  pannello.append(crea("h2", "titoletto", "Dove sei?"), stato, riga, cerca, proposte, chiudi);
  let t = 0;
  cerca.addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(async () => {
      proposte.replaceChildren();
      if (cerca.value.trim().length < 2) return;
      let elenco; try { elenco = await elencoLocalita(); } catch { proposte.append(crea("span", "nota-campo", "Elenco delle località non disponibile.")); return; }
      for (const l of cercaLocalita(elenco, cerca.value, 6)) {
        proposte.append(bottone(`${l.nome} · ${l.zona} · ${locatore(l.lat, l.lon, 6)}`, "piccolo proposta", () => {
          imposta({lat: l.lat, lon: l.lon, loc: locatore(l.lat, l.lon, 6), nome: l.nome, fonte: "elenco"});
          cerca.value = ""; proposte.replaceChildren();
        }));
      }
    }, 200);
  });
  function imposta(p) {
    st().posizione = {...p, quando: new Date().toISOString()};
    cambiato(); mostra(); descrivi();
    avviso(`Posizione: ${p.loc} · ${p.nome}. Le prossime voci del registro useranno questo locatore.`, 4000);
  }
  function descrivi() {
    const p = st().posizione;
    stato.textContent = p ? `Adesso: ${normaLocatore(p.loc)} · ${p.nome || ""}${p.fonte === "gps" && p.precisione ? ` (GPS, ±${Math.round(p.precisione)} m)` : ""}${p.quando ? " · impostata " + new Date(p.quando).toLocaleString("it-IT", {day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"}) : ""}.` : "Posizione non impostata.";
  }
  function gps() {
    if (!navigator.geolocation) { avviso("Questo browser non dà la posizione."); return; }
    bGps.textContent = "… cerco il GPS"; bGps.disabled = true;
    navigator.geolocation.getCurrentPosition(async p => {
      bGps.textContent = "📍 PRENDI DAL GPS"; bGps.disabled = false;
      const {latitude: lat, longitude: lon, accuracy} = p.coords;
      let nome = `${lat.toFixed(4)} N, ${lon.toFixed(4)} E`;
      try { const v = piuVicina(await elencoLocalita(), {lat, lon}); if (v && v.km < 15) nome = (v.km < 1.5 ? "" : "vicino a ") + v.nome; } catch { /* elenco non disponibile: resta la posizione in gradi */ }
      imposta({lat, lon, loc: locatore(lat, lon, 8), nome, fonte: "gps", precisione: accuracy});
    }, e => {
      bGps.textContent = "📍 PRENDI DAL GPS"; bGps.disabled = false;
      avviso(e.code === 1 ? "Posizione non consentita: dai il permesso a Chrome (Impostazioni del telefono › App › Chrome › Autorizzazioni › Posizione), oppure scrivi il paese." : "GPS senza risposta: riprova all'aperto, oppure scrivi il paese.", 6000);
    }, {enableHighAccuracy: true, timeout: 30000, maximumAge: 60000});
  }
  bottonePos.addEventListener("click", () => { pannello.hidden = !pannello.hidden; descrivi(); });
  quandoCambia(mostra);
  mostra(); descrivi();
}
