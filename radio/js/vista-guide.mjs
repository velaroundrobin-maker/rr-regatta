// Stazione Ottobre Rosso · mattoncino Guide: elenco delle guide e lettura di una guida, senza internet.
import {GUIDE, VERIFICATE, guida as trova, valori, riempi} from "./guide.mjs?v=0.5.2";
import {nonTrasmissibili} from "./morse.mjs?v=0.5.2";
import {icona} from "./icone.mjs?v=0.5.2";

function crea(tag, classe, testo) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (testo != null) e.textContent = testo;
  return e;
}
// Testo con **grassetto**.
function ricco(el, testo) {
  String(testo).split("**").forEach((pezzo, i) => { if (pezzo) el.append(i % 2 ? crea("b", null, pezzo) : document.createTextNode(pezzo)); });
  return el;
}

// stazione(): i dati di Stazione; inMorse(testo): porta una riga in CW › Esercizi; vai(sezione): apre un mattoncino;
// mostra(): fa vedere la vista Guide (la cronologia la tiene l'app).
export function montaGuide({radice, stazione, inMorse, vai, mostra, avviso}) {
  radice.replaceChildren();
  const elenco = crea("div", "guide-elenco"), lettura = crea("article", "guida"); lettura.hidden = true;
  radice.append(elenco, lettura);
  let aperta = null;

  // ---------- elenco ----------
  elenco.append(crea("p", "nota prima", "Guide brevi, da leggere anche senza internet. Gli esempi usano il tuo nominativo e i dati di Stazione."));
  for (const g of GUIDE) {
    const b = crea("button", "guida-carta"); b.type = "button"; b.dataset.guida = g.id;
    const testo = crea("span", "scritta");
    testo.append(crea("b", null, g.titolo), crea("small", null, g.breve));
    const ico = crea("span", "ico"); ico.append(icona(g.icona));
    const freccia = crea("span", "freccia"); freccia.append(icona("avanti"));
    b.append(ico, testo, freccia);
    b.addEventListener("click", () => apri(g.id));
    elenco.append(b);
  }
  elenco.append(crea("p", "nota", `Scritte da Round Robin Labs sulle fonti elencate in fondo a ogni guida, controllate il ${VERIFICATE}. Le regole cambiano: per le norme vale sempre il testo ufficiale.`));

  // ---------- una guida ----------
  function richiamo(tipo, etichetta, contenuto, v) {
    const box = crea("div", "richiamo " + tipo);
    box.append(crea("b", "etichetta", etichetta));
    if (Array.isArray(contenuto)) { const ul = crea("ul"); for (const r of contenuto) ul.append(ricco(crea("li"), riempi(r, v))); box.append(ul); }
    else box.append(ricco(crea("p"), riempi(contenuto, v)));
    return box;
  }

  function blocco([tipo, dati, extra], v) {
    if (tipo === "p") return ricco(crea("p"), riempi(dati, v));
    if (tipo === "passi" || tipo === "punti") {
      const l = crea(tipo === "passi" ? "ol" : "ul", tipo);
      for (const r of dati) l.append(ricco(crea("li"), riempi(r, v)));
      return l;
    }
    if (tipo === "regole") return richiamo("regole", "Regole", dati, v);
    if (tipo === "sicurezza") return richiamo("sicurezza", "Sicurezza", dati, v);
    if (tipo === "app") {
      const box = richiamo("nell-app", "Nell'app", dati, v);
      if (extra?.vai) { const b = crea("button", "piccolo", extra.etichetta || "Apri"); b.type = "button"; b.addEventListener("click", () => vai(extra.vai)); box.append(b); }
      return box;
    }
    if (tipo === "dialogo") {
      const box = crea("div", "dialogo");
      for (const [chi, frase, nota] of dati) {
        const r = crea("div", "battuta " + (chi === "TU" ? "tu" : "lui"));
        r.append(crea("span", "chi", chi === "TU" ? v.MIO : chi === "LUI" ? "IK1YYY" : chi), crea("p", "frase", "«" + riempi(frase, v) + "»"));
        if (nota) r.append(crea("small", "nota-battuta", riempi(nota, v)));
        box.append(r);
      }
      return box;
    }
    if (tipo === "cw") {
      const box = crea("div", "righe-cw");
      for (const [testo, vuol, chi] of dati) {
        const t = riempi(testo, v);
        const r = crea("div", "riga-cw" + (chi === "TU" ? " tu" : chi === "LUI" ? " lui" : ""));
        if (chi) r.append(crea("span", "chi", chi === "TU" ? v.MIO : "IK1YYY"));
        r.append(crea("code", "morse-testo", t.replace(/<(\w+)>/g, "$1")), crea("p", "vuol-dire", riempi(vuol, v)));
        const b = crea("button", "piccolo", "in Morse"); b.type = "button";
        b.addEventListener("click", () => inMorse(t));
        r.append(b);
        box.append(r);
      }
      return box;
    }
    if (tipo === "tabella") {
      const scorri = crea("div", "tabella-scorri"), tab = crea("table", "tabella tabella-guida");
      const testa = crea("tr"); for (const c of dati.testa) testa.append(crea("th", null, c)); tab.append(testa);
      for (const riga of dati.righe) { const tr = crea("tr"); riga.forEach((c, i) => tr.append(crea("td", i === 0 ? "sigla" : null, riempi(c, v)))); tab.append(tr); }
      scorri.append(tab);
      return scorri;
    }
    if (tipo === "modello") {
      const box = crea("div", "modello");
      const pre = crea("pre", null, dati.testo);
      const b = crea("button", "piccolo", "Copia"); b.type = "button";
      b.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(dati.testo); avviso(`«${dati.titolo}» copiato.`, 3000); }
        catch { avviso("Copia non riuscita: tieni premuto sul testo e scegli Copia.", 5000); }
      });
      const testa = crea("div", "modello-testa"); testa.append(crea("b", null, dati.titolo), b);
      box.append(testa, pre);
      return box;
    }
    return crea("p", null, "");
  }

  function disegna(g) {
    const v = valori(stazione() || {});
    lettura.replaceChildren();
    lettura.append(crea("h1", "guida-titolo", g.titolo), crea("p", "guida-breve", g.breve));
    // Indice: salta alla sezione.
    const indice = crea("nav", "guida-indice");
    g.sezioni.forEach((s, i) => {
      const b = crea("button", "filtro", s.t); b.type = "button";
      b.addEventListener("click", () => lettura.querySelector(`#sez-${i}`)?.scrollIntoView({block: "start", behavior: "smooth"}));
      indice.append(b);
    });
    lettura.append(indice);
    g.sezioni.forEach((s, i) => {
      const sez = crea("section", "guida-sezione"); sez.id = `sez-${i}`;
      sez.append(crea("h2", "titoletto", s.t));
      for (const b of s.b) sez.append(blocco(b, v));
      lettura.append(sez);
    });
    const fonti = crea("section", "guida-fonti");
    fonti.append(crea("h2", "titoletto", "Fonti"));
    const ol = crea("ol");
    for (const f of g.fonti) {
      const li = crea("li", null, f.t);
      if (f.u) { const a = crea("a", null, " ↗"); a.href = f.u; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", "Apri la fonte (serve internet)"); li.append(a); }
      ol.append(li);
    }
    fonti.append(ol, crea("p", "nota", `Fonti controllate il ${VERIFICATE}. I collegamenti ↗ hanno bisogno di internet.`));
    lettura.append(fonti);
    const su = crea("button", "largo", "‹ Tutte le guide"); su.type = "button";
    su.addEventListener("click", () => history.back());
    lettura.append(su);
  }

  function mostraElenco() { aperta = null; lettura.hidden = true; elenco.hidden = false; }
  function mostraGuida(id) {
    const g = trova(id);
    if (!g) { mostraElenco(); return false; }
    aperta = id; disegna(g);
    elenco.hidden = true; lettura.hidden = false;
    scrollTo(0, 0);
    return true;
  }

  // Dall'elenco: un passo in più nella cronologia, così Indietro torna all'elenco.
  function apri(id) {
    if (!trova(id)) return;
    history.pushState({v: "guide", guida: id, d: (history.state?.d || 0) + 1}, "");
    mostraGuida(id);
  }
  // Da un'altra schermata («Come si fa?»): apre Guide direttamente sulla guida; Indietro torna da dove si era.
  function apriDaFuori(id) {
    if (!trova(id)) return;
    mostra();
    history.replaceState({...history.state, v: "guide", guida: id}, "");
    mostraGuida(id);
  }
  addEventListener("popstate", e => {
    if (e.state?.v !== "guide") return;
    if (e.state.guida) { if (aperta !== e.state.guida) mostraGuida(e.state.guida); }
    else mostraElenco();
  });

  return {apri: apriDaFuori, elenco: mostraElenco, aperta: () => aperta};
}

// Per le prove: le righe in Morse di tutte le guide, con i segnaposto riempiti.
export function righeMorse(stazione) {
  const v = valori(stazione);
  const out = [];
  for (const g of GUIDE) for (const s of g.sezioni) for (const b of s.b) if (b[0] === "cw") for (const [t] of b[1]) out.push({guida: g.id, testo: riempi(t, v), manca: nonTrasmissibili(riempi(t, v))});
  return out;
}
