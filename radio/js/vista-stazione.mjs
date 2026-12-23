// Stazione Ottobre Rosso · mattoncino Stazione: dati di stazione, apparati e antenne, copia di sicurezza, informazioni.
import {st, cambiato, quandoCambia} from "./archivio.mjs?v=0.5.2";
import {fogliExcel, daFogliExcel, unisci, adif, nomeCopia} from "./registro.mjs?v=0.5.2";
import {scriviXlsx, leggiXlsx} from "./xlsx.mjs?v=0.5.2";
import {etichetta} from "./icone.mjs?v=0.5.2";

function crea(tag, classe, testo) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (testo != null) e.textContent = testo;
  return e;
}
const bottone = (testo, classe, fare, ico) => { const b = crea("button", classe); b.type = "button"; etichetta(b, ico, testo); if (fare) b.addEventListener("click", fare); return b; };

const CAMPI = [["nominativo", "Nominativo"], ["nome", "Nome stazione"], ["operatore", "Operatore"], ["qth", "QTH"], ["locatore", "Locatore di casa"], ["associazione", "Associazione"], ["aperto", "Aperto il"]];
const LISTE = [["ricetrasmettitori", "Ricetrasmettitori"], ["ricevitori", "Ricevitori"], ["antenne", "Antenne montate"], ["antenneDaMontare", "Antenne da montare"], ["accessori", "Accessori"], ["ceduti", "Apparati ceduti"]];

export function montaStazione({radice, avviso, scarica, info}) {
  radice.replaceChildren();

  // ---------- copia di sicurezza ----------
  const copia = crea("section", "riquadro");
  const statoCopia = crea("p", "nota-campo");
  const comandi = crea("div", "comandi grandi");
  const xlsx = () => new Blob([scriviXlsx(fogliExcel(st()))], {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
  const fatta = () => { st().ultimaCopia = new Date().toISOString(); st().modificheDaCopia = 0; cambiato(); };
  comandi.append(bottone("Scarica l'Excel", "principale", () => { scarica(nomeCopia(st(), "xlsx"), xlsx()); fatta(); }, "scarica"));
  const bCondividi = bottone("Condividi", "", async () => {
    const f = new File([xlsx()], nomeCopia(st(), "xlsx"), {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    try { await navigator.share({files: [f], title: f.name}); fatta(); }
    catch (e) { if (e.name !== "AbortError") avviso("Condivisione non riuscita: usa «Scarica l'Excel». (" + e.message + ")"); }
  }, "condividi");
  bCondividi.hidden = !(navigator.canShare && navigator.canShare({files: [new File(["x"], "x.xlsx", {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})]}));
  comandi.append(bCondividi);
  const altri = crea("div", "comandi");
  altri.append(bottone("Esporta ADIF", "", () => {
    const r = adif(st());
    scarica(nomeCopia(st(), "adi"), new Blob([r.testo], {type: "text/plain"}));
    avviso(`ADIF: ${r.scritti} QSO${r.saltati ? `; ${r.saltati} senza nominativo o senza data e ora non entrano (ADIF li vuole)` : ""}.`, 6000);
  }));
  const apri = crea("label", "bottone"); apri.textContent = "Riprendi da Excel";
  const file = crea("input"); file.type = "file"; file.accept = ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"; file.hidden = true;
  apri.append(file); altri.append(apri);
  const esitoImport = crea("div", "esito-import"); esitoImport.hidden = true;
  file.addEventListener("change", async () => {
    const f = file.files[0]; file.value = "";
    if (!f) return;
    try {
      const letto = daFogliExcel(await leggiXlsx(await f.arrayBuffer()));
      esitoImport.hidden = false; esitoImport.replaceChildren();
      esitoImport.append(crea("p", null, `Nel file «${f.name}»: ${letto.qso.length} QSO e ${letto.ascolti.length} ascolti${letto.stazione ? ", con i dati di stazione" : ""}. Si aggiungono solo le voci che nel telefono non ci sono (stessa data, ora e corrispondente).`));
      const conStazione = crea("label", "interruttore"); const cb = crea("input"); cb.type = "checkbox";
      // Telefono senza dati di stazione (prima volta): si prendono dal file.
      cb.checked = !!letto.stazione && !st().stazione.qth && !(st().stazione.antenne || []).length;
      conStazione.append(cb, document.createTextNode(" Prendi anche i dati di stazione del file"));
      if (letto.stazione) esitoImport.append(conStazione);
      const riga = crea("div", "comandi");
      riga.append(bottone("Aggiungi", "principale", () => {
        const e = unisci(st(), letto, {stazione: cb.checked});
        cambiato(); disegna();
        esitoImport.replaceChildren(crea("p", null, `Aggiunti ${e.qso} QSO e ${e.ascolti} ascolti; ${e.gia} c'erano già.${cb.checked ? " Dati di stazione presi dal file." : ""}`));
      }), bottone("Annulla", "", () => { esitoImport.hidden = true; }));
      esitoImport.append(riga);
    } catch (e) { avviso("File non letto: " + e.message, 0); }
  });
  copia.append(crea("h2", "titoletto", "Copia di sicurezza"), statoCopia, comandi, altri, esitoImport,
    crea("p", "nota", "Il registro vive nel telefono, anche senza internet. Ogni tanto fai la copia: un file Excel con gli stessi fogli del log del Radio Lab (Stazione, Log QSO, Log Ascolti) da mettere sul Drive e su E:. «Condividi» lo manda al Drive o per mail. «Esporta ADIF» fa il file per QRZ, eQSL e LoTW. «Riprendi da Excel» rimette nel telefono le voci di una copia (per esempio su un telefono nuovo) senza doppioni."));

  // ---------- dati di stazione ----------
  const dati = crea("section", "riquadro");
  const griglia = crea("div", "griglia-log");
  const input = {};
  for (const [k, l] of CAMPI) {
    const box = crea("label", "campo-log" + (k === "qth" || k === "locatore" ? " tutta" : ""));
    const el = crea("input"); el.autocomplete = "off";
    box.append(crea("span", null, l), el); input[k] = el; griglia.append(box);
  }
  for (const [k, l] of LISTE) {
    const box = crea("label", "campo-log tutta");
    const el = crea("textarea"); el.rows = 3;
    box.append(crea("span", null, l + " (uno per riga)"), el); input[k] = el; griglia.append(box);
  }
  const salva = bottone("Salva i dati di stazione", "principale largo", () => {
    const s = st().stazione;
    for (const [k] of CAMPI) s[k] = input[k].value.trim();
    for (const [k] of LISTE) s[k] = input[k].value.split("\n").map(x => x.trim()).filter(Boolean);
    cambiato(); avviso("Dati di stazione salvati.", 3000);
  });
  dati.append(crea("h2", "titoletto", "Dati di stazione, apparati e antenne"), griglia, salva,
    crea("p", "nota", "Apparati e antenne compaiono come scelte rapide nel registro (si usa la parte prima della lineetta «—»). Le note dopo la lineetta restano qui e nella copia in Excel."));

  // ---------- informazioni ----------
  const inf = crea("section", "riquadro");
  inf.append(crea("h2", "titoletto", "Informazioni"), info);

  radice.append(copia, dati, inf);

  function disegna() {
    const s = st(), n = s.modificheDaCopia || 0;
    statoCopia.textContent = (s.ultimaCopia ? "Ultima copia: " + new Date(s.ultimaCopia).toLocaleString("it-IT", {day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"}) + "." : "Copia mai fatta da questo telefono.") +
      ` Nel registro: ${s.qso.length} QSO e ${s.ascolti.length} ascolti.` + (n ? ` Modifiche dopo l'ultima copia: ${n}.` : "");
    for (const [k] of CAMPI) if (document.activeElement !== input[k]) input[k].value = s.stazione[k] || "";
    for (const [k] of LISTE) if (document.activeElement !== input[k]) input[k].value = (s.stazione[k] || []).join("\n");
  }
  quandoCambia(disegna);
  disegna();
  // Dal LOG vuoto: porta alla copia di sicurezza e apre la scelta del file (stesso tocco, quindi permesso).
  const riprendi = () => { copia.scrollIntoView({block: "start"}); file.click(); };
  return {disegna, riprendi};
}
