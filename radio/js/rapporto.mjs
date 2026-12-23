// Stazione Ottobre Rosso · la lettera del rapporto d'ascolto, scritta dai dati di una voce di ASCOLTI.
// Due destinatari (emittente di radiodiffusione, radioamatore) e due lingue (italiano, inglese).
// Quello che manca resta fra parentesi quadre, da completare a mano prima di spedire.

const MESI = {
  it: ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
};
const NOMI_SINPO = {
  it: ["segnale", "interferenza", "rumore", "propagazione", "giudizio complessivo"],
  en: ["signal", "interference", "noise", "propagation", "overall"]
};

// «2026-12-21» → «21 dicembre 2026» / «21 December 2026»: il mese in lettere non si può leggere al contrario.
export function dataLunga(data, lingua = "it") {
  const m = String(data ?? "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m || !MESI[lingua][+m[2] - 1]) return "";
  return `${+m[3]} ${MESI[lingua][+m[2] - 1]} ${m[1]}`;
}

// «3 4 3 3 3», «34333», «3-4-3-3-3» → {cifre: "34333", spiegazione}; se non sono cinque cifre da 1 a 5, il testo com'è.
export function sinpoPerLettera(sinpo, lingua = "it") {
  const grezzo = String(sinpo ?? "").trim();
  const c = grezzo.replace(/[^1-5]/g, "");
  if (c.length !== 5 || /[^1-5\s\-./]/.test(grezzo)) return {cifre: grezzo, spiegazione: ""};
  return {cifre: c, spiegazione: NOMI_SINPO[lingua].map((n, i) => `${n} ${c[i]}`).join(", ")};
}

// Luogo d'ascolto: quello della voce; «casa» diventa la località della stazione.
function luogo(voce, staz) {
  const paese = String(staz.qth || "").split("—")[0].trim();
  const q = String(voce.mioQth || "").trim();
  if (!q || /^casa\b/i.test(q)) return paese;
  return q;
}
const frequenza = f => { const t = String(f ?? "").trim(); return t ? t.replace(".", ",") : ""; };

// voce: una voce di Ascolti; staz: i dati di Stazione. Restituisce {oggetto, testo, mancano}.
export function rapportoAscolto(voce = {}, staz = {}, {lingua = "it", tipo = "emittente"} = {}) {
  const it = lingua === "it";
  const mancano = [];
  // Un dato che c'è si scrive; uno che manca resta fra quadre e finisce nell'elenco «mancano».
  const dato = (valore, segnaposto, nome) => {
    const v = String(valore ?? "").trim();
    if (v) return v;
    if (nome) mancano.push(nome);
    return `[${segnaposto}]`;
  };

  const stazione = dato(voce.stazione, it ? "nome della stazione" : "station name", it ? "stazione" : "station");
  const data = dataLunga(voce.data, lingua) || dato("", it ? "data" : "date", it ? "data" : "date");
  const ora = dato(voce.ora, it ? "ora di inizio" : "start time", it ? "ora UTC" : "UTC time");
  const freq = dato(frequenza(voce.freq), "kHz", it ? "frequenza" : "frequency");
  const modo = dato(voce.modo, it ? "modo" : "mode", it ? "modo" : "mode");
  const s = sinpoPerLettera(voce.sinpo, lingua);
  const ricevitore = dato(voce.ricevitore, it ? "ricevitore" : "receiver", it ? "ricevitore" : "receiver");
  const antenna = dato(voce.antenna, it ? "antenna" : "antenna", "antenna");
  const dove = dato(luogo(voce, staz), it ? "paese, provincia" : "town, province", it ? "luogo d'ascolto" : "location");
  const loc = String(voce.mioLoc || "").trim().slice(0, 6);
  const note = String(voce.note || "").trim();
  const nome = dato(staz.operatore, it ? "nome e cognome" : "name and surname", it ? "il tuo nome (Stazione › Operatore)" : "your name");
  const mio = String(staz.nominativo || "").trim();
  const indirizzo = String(staz.qth || "").replace(/\s*—\s*/g, ", ").trim();
  const banda = String(voce.banda || "").trim();
  const firma = [nome + (mio ? " - " + mio : ""), indirizzo ? indirizzo + (it ? ", Italia" : ", Italy") : ""].filter(Boolean);

  const righe = [];
  let oggetto;
  if (tipo === "radioamatore") {
    oggetto = it ? `Rapporto d'ascolto (SWL) per ${stazione} - ${data}` : `SWL report for ${stazione} - ${data}`;
    mancano.push(it ? "nominativo del corrispondente" : "call sign of the station worked", it ? "rapporto RS o RST" : "RS or RST report");
    righe.push(
      it ? "Caro OM," : "Dear OM,",
      it ? "ho ascoltato la tua stazione e ti mando il mio rapporto." : "I heard your station and I am sending you my report.",
      "",
      (it ? "Stazione ascoltata: " : "Station heard: ") + stazione,
      (it ? "In QSO con: [nominativo del corrispondente]" : "In QSO with: [call sign of the station worked]"),
      (it ? "Data: " : "Date: ") + data,
      (it ? "Ora: " : "Time: ") + ora + " UTC",
      (it ? "Frequenza: " : "Frequency: ") + freq + " kHz" + (banda ? ` (${banda})` : ""),
      (it ? "Modo: " : "Mode: ") + modo,
      (it ? "Rapporto: [RS in fonia, RST in CW; per esempio 57]" : "Report: [RS on phone, RST on CW; for example 57]"));
    if (s.cifre) righe.push("SINPO: " + s.cifre);
    righe.push("",
      (it ? "Ricevitore: " : "Receiver: ") + ricevitore,
      "Antenna: " + antenna,
      (it ? "Luogo d'ascolto: " : "Location: ") + dove + (it ? ", Italia" : ", Italy") + (loc ? (it ? " - locatore " : " - locator ") + loc : ""));
    if (note) righe.push("", (it ? "Note: " : "Notes: ") + note);
    righe.push("",
      it ? "Se i dati coincidono con il tuo registro, gradirei la tua QSL." : "If these details agree with your log, I would appreciate your QSL.",
      it ? "Grazie e 73," : "Thank you and 73,",
      ...firma);
  } else {
    oggetto = (it ? "Rapporto d'ascolto" : "Reception report") + ` - ${stazione} - ${freq} kHz - ${data}`;
    mancano.push(it ? "ora di fine" : "end time");
    if (!s.cifre) mancano.push("SINPO");
    if (!note) mancano.push(it ? "che cosa hai ascoltato (Note)" : "programme details");
    righe.push(
      it ? `Spett. ${stazione},` : "Dear Sir or Madam,",
      it ? "ho il piacere di inviarvi il mio rapporto d'ascolto della vostra trasmissione." : `I am pleased to send you a reception report on the transmission of ${stazione}.`,
      "",
      (it ? "Data: " : "Date: ") + data,
      it ? `Ora: dalle ${ora} alle [ora di fine] UTC` : `Time: ${ora} to [end time] UTC`,
      (it ? "Frequenza: " : "Frequency: ") + freq + " kHz" + (banda ? ` (${banda})` : ""),
      (it ? "Modo: " : "Mode: ") + modo,
      "SINPO: " + (s.cifre ? s.cifre + (s.spiegazione ? ` (${s.spiegazione})` : "") : (it ? "[cinque cifre]" : "[five digits]")));
    if (String(voce.rilevamento || "").trim()) righe.push((it ? "Rilevamento: " : "Bearing: ") + String(voce.rilevamento).trim());
    righe.push("",
      it ? "Che cosa ho ascoltato:" : "Programme details:",
      note || (it ? "[ora - titolo del programma, nomi, notizie, brani: è la prova dell'ascolto]" : "[time - programme title, names, news, music: this is the proof of reception]"),
      "",
      (it ? "Ricevitore: " : "Receiver: ") + ricevitore,
      "Antenna: " + antenna,
      (it ? "Luogo d'ascolto: " : "Location: ") + dove + (it ? ", Italia" : ", Italy") + (loc ? (it ? " - locatore " : " - locator ") + loc : ""),
      "",
      it ? "Se questi dati coincidono con i vostri registri, vi sarei grato di una conferma (cartolina QSL o e-mail)."
         : "If this report agrees with your station log, I would be grateful for a QSL card or an e-mail confirming it.",
      it ? "Grazie e cordiali saluti," : "Thank you and best regards,",
      ...firma);
  }
  return {oggetto, testo: righe.join("\n"), mancano: [...new Set(mancano)]};
}
