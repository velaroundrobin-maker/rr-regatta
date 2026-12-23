// Stazione Ottobre Rosso · scheda CODICI: codice Q, sigle, prosegni, RST, SINPO e alfabeto fonetico.
import {GRUPPI, VOCI, RST, SINPO, ALFABETO, NUMERI, cerca, tabellaCercata} from "./codici.mjs?v=0.5.3";
import {inMorse} from "./morse.mjs?v=0.5.3";

const CHIAVE = "rr-radio-codici";
const segni = codice => [...codice].map(e => e === "." ? "●" : "▬").join(" ");

function crea(tag, classe, testo) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (testo != null) e.textContent = testo;
  return e;
}

export function montaCodici({radice, usaInTrasmetti}) {
  const st = Object.assign({preferiti: [], gruppo: "tutti", scelta: {}}, (() => { try { return JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch { return {}; } })());
  const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(st)); } catch { /* memoria non disponibile */ } };
  const $ = id => radice.querySelector("#" + id);
  const campo = $("cod-cerca"), gruppi = $("cod-gruppi"), elenco = $("cod-elenco");

  for (const g of [{id: "tutti", nome: "Tutti"}, ...GRUPPI]) {
    const b = crea("button", "filtro", g.nome); b.type = "button"; b.dataset.gruppo = g.id;
    b.addEventListener("click", () => { st.gruppo = g.id; salva(); campo.value = ""; disegna(); });
    gruppi.append(b);
  }
  campo.addEventListener("input", disegna);

  function morseDi(testo) {
    const box = crea("span", "morse");
    for (const s of inMorse(testo)) {
      if (s.spazio) continue;
      const l = crea("span", "lettera-morse");
      if (s.testo.length === 1) l.append(crea("small", null, s.testo));
      l.append(crea("b", null, segni(s.codice)));
      box.append(l);
    }
    return box;
  }

  function voce(v) {
    const c = crea("article", "voce");
    const testa = crea("div", "voce-testa");
    testa.append(crea("b", "sigla", v.sigla.replace(/[<>]/g, "")), morseDi(v.sigla));
    const stella = crea("button", "stella", st.preferiti.includes(v.sigla) ? "★" : "☆");
    stella.type = "button"; stella.title = "Preferito"; stella.setAttribute("aria-label", "Preferito");
    stella.addEventListener("click", () => {
      const i = st.preferiti.indexOf(v.sigla);
      if (i >= 0) st.preferiti.splice(i, 1); else st.preferiti.unshift(v.sigla);
      salva(); disegna();
    });
    testa.append(stella);
    c.append(testa);
    if (v.domanda) { const p = crea("p", "cod-domanda"); p.append(crea("b", null, v.sigla + "? "), v.domanda); c.append(p); }
    if (v.risposta) { const p = crea("p", "cod-risposta"); p.append(crea("b", null, v.sigla + " "), v.risposta); c.append(p); }
    if (v.significato) c.append(crea("p", "cod-risposta", v.significato));
    if (v.uso) c.append(crea("p", "nota", v.uso));
    const comandi = crea("div", "voce-comandi");
    const invii = v.domanda ? [v.sigla + "?", v.sigla] : [v.sigla];
    for (const t of invii) {
      const b = crea("button", "piccolo", "▶ " + t.replace(/[<>]/g, "") + " in Morse"); b.type = "button";
      b.addEventListener("click", () => usaInTrasmetti(t));
      comandi.append(b);
    }
    c.append(comandi);
    return c;
  }

  // Tabella a colonne (RST, SINPO): si tocca un valore per colonna e si compone il rapporto.
  function tabella(nome, t, sigla) {
    const box = crea("section", "tabella-codici");
    box.append(crea("h2", "titoletto", nome), crea("p", "nota", t.nota));
    const scelta = st.scelta[nome] ||= {};
    const rapporto = crea("div", "rapporto");
    const aggiorna = () => {
      const cifre = t.colonne.map(col => scelta[col.lettera] || "–");
      rapporto.textContent = "Rapporto: " + cifre.join(" ");
      box.querySelectorAll("[data-valore]").forEach(b => b.classList.toggle("scelto", scelta[b.dataset.col] === +b.dataset.valore));
      invia.hidden = !sigla || cifre.includes("–") && !(nome === "RST" && scelta.R && scelta.S);
    };
    for (const col of t.colonne) {
      const s = crea("div", "colonna");
      s.append(crea("h3", null, col.lettera + " · " + col.nome));
      col.valori.forEach((testo, i) => {
        const b = crea("button", "valore"); b.type = "button"; b.dataset.col = col.lettera; b.dataset.valore = i + 1;
        b.append(crea("b", null, String(i + 1)), crea("span", null, testo));
        b.addEventListener("click", () => { scelta[col.lettera] = scelta[col.lettera] === i + 1 ? undefined : i + 1; salva(); aggiorna(); });
        s.append(b);
      });
      box.append(s);
    }
    const invia = crea("button", "piccolo pieno", "▶ Rapporto in Morse"); invia.type = "button";
    invia.addEventListener("click", () => usaInTrasmetti(t.colonne.map(col => scelta[col.lettera] || "").join("")));
    const piede = crea("div", "voce-comandi"); piede.append(rapporto, invia);
    box.insertBefore(piede, box.children[2]);
    aggiorna();
    return box;
  }

  function alfabeto() {
    const box = crea("section", "tabella-codici");
    box.append(crea("h2", "titoletto", "Alfabeto fonetico"),
      crea("p", "nota", "Fra radioamatori si usa l'alfabeto internazionale (ICAO), anche con gli italiani; quello italiano serve a compitare parole italiane."));
    const tab = crea("table", "tabella");
    const th = crea("tr"); for (const h of ["", "Internazionale", "Italiano", "Morse"]) th.append(crea("th", null, h));
    tab.append(th);
    for (const [l, int, ita] of ALFABETO) {
      const tr = crea("tr");
      tr.append(crea("td", "sigla", l), crea("td", null, int), crea("td", null, ita), crea("td", "morse-cella", segni(inMorse(l)[0].codice)));
      tab.append(tr);
    }
    for (const [n, int] of NUMERI) {
      const tr = crea("tr");
      tr.append(crea("td", "sigla", n), crea("td", null, int), crea("td", null, ""), crea("td", "morse-cella", segni(inMorse(n)[0].codice)));
      tab.append(tr);
    }
    box.append(tab);
    return box;
  }

  function disegna() {
    gruppi.querySelectorAll("[data-gruppo]").forEach(b => b.classList.toggle("attivo", !campo.value.trim() && b.dataset.gruppo === st.gruppo));
    elenco.replaceChildren();
    const q = campo.value.trim();
    const tab = q ? tabellaCercata(q) : st.gruppo;
    if (tab === "rst") elenco.append(tabella("RST", RST, true));
    if (tab === "sinpo") elenco.append(tabella("SINPO", SINPO, false));
    if (tab === "alfabeto") elenco.append(alfabeto());
    if (!q && ["rst", "sinpo", "alfabeto"].includes(st.gruppo)) return;
    if (q) {
      const trovate = cerca(q);
      if (!trovate.length && !tab) elenco.append(crea("p", "nota", "Nessun codice trovato. Prova con un'altra parola, per esempio «frequenza», «ripeti», «potenza»."));
      for (const v of trovate) elenco.append(voce(v));
      return;
    }
    const pref = st.preferiti.map(s => VOCI.find(v => v.sigla === s)).filter(Boolean);
    if (st.gruppo === "tutti" && pref.length) {
      elenco.append(crea("h2", "titoletto", "★ Preferiti"));
      for (const v of pref) elenco.append(voce(v));
    }
    for (const g of GRUPPI.slice(0, 3)) {
      if (st.gruppo !== "tutti" && st.gruppo !== g.id) continue;
      elenco.append(crea("h2", "titoletto", g.nome));
      for (const v of VOCI.filter(v => v.tipo === g.id)) elenco.append(voce(v));
    }
  }
  disegna();
  return {disegna};
}
