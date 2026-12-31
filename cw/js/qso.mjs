// Corso CW · simulatore di QSO: un corrispondente inventato che capisce quello che batti e risponde.
// Solo logica, nessuna pagina: così si prova da sola.
import {canone, attaccato, trova} from "./testo.mjs";
export const PAESI = [
  ["IK1", "Savona", "SAVONA"], ["IZ1", "Imperia", "IMPERIA"], ["IK2", "Milano", "MILANO"], ["IZ2", "Como", "COMO"], ["IK3", "Venezia", "VENEZIA"], ["IK4", "Bologna", "BOLOGNA"],
  ["IK5", "Livorno", "LIVORNO"], ["IZ5", "Viareggio", "VIAREGGIO"], ["IK6", "Ancona", "ANCONA"], ["IK7", "Bari", "BARI"], ["IK8", "Napoli", "NAPOLI"], ["IT9", "Palermo", "PALERMO"],
  ["IK0", "Roma", "ROMA"], ["IS0", "Cagliari", "CAGLIARI"], ["F5", "Marsiglia, Francia", "MARSEILLE"], ["EA3", "Barcellona, Spagna", "BARCELONA"], ["DL2", "Berlino, Germania", "BERLIN"], ["SV1", "Atene, Grecia", "ATHENS"]];
export const PERSONE = {it: ["ANNA", "LUCA", "PAOLO", "SARA", "MARCO", "ELENA", "BRUNO", "CARLA"], F5: ["PIERRE", "MARIE"], EA3: ["JORDI", "NURIA"], DL2: ["HANS", "PETRA"], SV1: ["NIKOS", "MARIA"]};
// Che cosa si racconta dopo rapporto, nome e località: [antenna in Morse, in italiano], [tempo in Morse, in italiano].
const ANTENNE = [["DIPOLE", "un dipolo"], ["VERTICAL", "una verticale"], ["LOOP", "un'antenna ad anello"], ["WIRE", "un filo"]];
const TEMPI = [["SUNNY", "sole"], ["CLOUDY", "nuvoloso"], ["RAIN", "piove"], ["WINDY", "c'è vento"]];
const LETTERE = "ABCDEFGHJKLMNOPRSTUVWXYZ"; // senza I e Q: suffissi facili e mai simili a un codice Q
const uno = (a, rnd) => a[Math.floor(rnd() * a.length)];
export function corrispondente(rnd = Math.random, mio = "") {
  const [pref, qthIt, qth] = uno(PAESI, rnd);
  let call; do call = pref + uno(LETTERE, rnd) + uno(LETTERE, rnd) + uno(LETTERE, rnd); while (call === mio);
  return {call, qth, qthIt, nome: uno(PERSONE[pref] ?? PERSONE.it, rnd), rst: uno(["559", "569", "579", "589", "599"], rnd),
    pwr: uno(["5W", "10W", "50W", "100W"], rnd), ant: uno(ANTENNE, rnd), wx: uno(TEMPI, rnd), temp: String(8 + Math.floor(rnd() * 20))};
}
export const saluto = ora => ora < 12 ? ["GM", "buongiorno"] : ora < 18 ? ["GA", "buon pomeriggio"] : ["GE", "buonasera"];
export function leggiRst(testo, nominativi = []) {
  let t = canone(testo);
  for (const n of nominativi) t = t.replaceAll(canone(n), " ");
  const m = t.match(/(?:^|[^0-9])([1-5][1-9N][1-9N])(?![0-9])/) ?? t.replace(/\s+/g, "").match(/(?:RST|UR|ES|IS)([1-5][1-9N][1-9N])/);
  return m ? m[1].replace(/N/g, "9") : null;
}
// ruolo: "chiamo" (faccio io CQ) oppure "rispondo" (rispondo al suo CQ). tipo: "breve" oppure "lungo" (con due chiacchiere).
export const DA_CAPIRE = {breve: ["call", "rst", "nome", "qth"], lungo: ["call", "rst", "nome", "qth", "pwr"]};
export function nuovoQso({ruolo = "rispondo", tipo = "breve", io, lui, ora = new Date().getHours(), ppm = 15}) {
  const M = canone(io.call), L = lui.call, [s, sIt] = saluto(ora);
  let fase = ruolo === "chiamo" ? "cq" : "chiamata", velocita = ppm, ultimo = null, mioNome = canone(io.nome), errori = 0;
  const rapporto = `UR RST ${lui.rst} ${lui.rst}`;
  const D = {
    cq: {cw: `CQ CQ DE ${L} ${L} K`, it: `Chiamata generale: qui è ${L}. Passo.`},
    risponde: {cw: `${M} DE ${L} ${L} K`, it: `Per ${M}, qui è ${L}. Passo.`},
    dati: {cw: `${M} DE ${L} <BT> ${s} TNX FER CALL <BT> ${rapporto} <BT> NAME ${lui.nome} ${lui.nome} <BT> QTH ${lui.qth} <BT> HW? <KN>`,
      it: `Per ${M}, qui è ${L}: ${sIt}, grazie della chiamata. Il tuo rapporto è ${lui.rst}, il mio nome è ${lui.nome}, sono a ${lui.qthIt}. Come mi ricevi? Passo solo a te.`},
    dati2: () => ({cw: `${M} DE ${L} <BT> R TNX ${mioNome} <BT> ${rapporto} <BT> NAME ${lui.nome} ${lui.nome} <BT> QTH ${lui.qth} <BT> HW? <KN>`,
      it: `Per ${M}, qui è ${L}: ricevuto, grazie ${mioNome}. Il tuo rapporto è ${lui.rst}, il mio nome è ${lui.nome}, sono a ${lui.qthIt}. Come mi ricevi? Passo solo a te.`}),
    saluti: () => ({cw: `R FB ${mioNome} <BT> TNX FER QSO <BT> HPE CUL 73 <AR> ${M} DE ${L} <KN>`, it: `Ricevuto, ottimo ${mioNome}: grazie del collegamento, spero di risentirti, cordiali saluti. Passo solo a te.`}),
    notizie: () => ({cw: `R FB ${mioNome} <BT> HR PWR ${lui.pwr} <BT> ANT ${lui.ant[0]} <BT> WX ${lui.wx[0]} TEMP ${lui.temp} <BT> UR WX? <KN>`,
      it: `Ricevuto, ottimo ${mioNome}. Qui la potenza è ${lui.pwr.replace("W", " watt")}, l'antenna è ${lui.ant[1]}, il tempo: ${lui.wx[1]}, ${lui.temp} gradi. E da te che tempo fa? Passo solo a te.`}),
    chiude: {cw: `73 TU <SK> DE ${L}`, it: "Cordiali saluti, grazie. Fine del collegamento."}
  };
  // Se ho chiamato io, le sue notizie arrivano dopo le mie, insieme ai saluti.
  const chiacchiereEsaluti = () => ({cw: `R FB ${mioNome} <BT> HR PWR ${lui.pwr} <BT> ANT ${lui.ant[0]} <BT> TNX FER QSO 73 <AR> ${M} DE ${L} <KN>`, it: `Ricevuto, ottimo ${mioNome}. Qui la potenza è ${lui.pwr.replace("W", " watt")} e l'antenna è ${lui.ant[1]}. Grazie del collegamento, cordiali saluti. Passo solo a te.`});
  const dice = m => { ultimo = m; return m; };
  const esito = (messaggio, consigli = [], altro = {}) => ({messaggio, ppm: velocita, consigli, fine: fase === "fine", ...altro});
  const suggerimenti = {
    cq: {cw: `CQ CQ DE ${M} ${M} K`, it: "Chiamata generale con il tuo nominativo ripetuto, poi passo."},
    chiamata: {cw: `${L} DE ${M} ${M} K`, it: "Il suo nominativo, DE, il tuo due volte, passo."},
    rapporto: {cw: `${L} DE ${M} <BT> ${s} TNX FER CALL <BT> UR RST 579 579 <BT> NAME ${mioNome} <BT> QTH ${canone(io.qth)} <BT> HW? <KN>`, it: "Saluto, grazie, rapporto, nome, località, come mi ricevi?"},
    notizie: {cw: `${L} DE ${M} <BT> R TNX ${lui.nome} <BT> HR PWR 5W <BT> ANT WIRE <BT> WX SUNNY TEMP 15 <KN>`, it: "Ricevuto, grazie. Poi le tue notizie, una per volta: potenza, antenna, tempo."},
    saluti: {cw: `R TNX ${lui.nome} FER QSO <BT> 73 <SK> ${L} DE ${M}`, it: "Ricevuto, grazie, saluti, fine."}
  };
  return {
    lui, get fase() { return fase; }, get ppm() { return velocita; }, get finito() { return fase === "fine"; },
    inizio: () => ruolo === "rispondo" ? esito(dice(D.cq)) : esito(null),
    suggerimento: () => suggerimenti[fase] ?? null,
    rispondi(testo) {
      const t = canone(testo), a = attaccato(testo);
      if (!a) return esito(null, ["Nessun messaggio ricevuto: riprova."]);
      // Richieste che valgono in ogni momento.
      if (/QRS/.test(a)) { velocita = Math.max(6, velocita - 3); return ultimo ? esito(ultimo, [`Hai chiesto QRS: rallenta a ${velocita} parole al minuto e ripete.`], {richiesta: "QRS"}) : esito(null, ["Non c'è ancora nessuno che trasmette."]); }
      if (/QRQ/.test(a)) { velocita = Math.min(35, velocita + 3); return ultimo ? esito(ultimo, [`Hai chiesto QRQ: accelera a ${velocita} parole al minuto e ripete.`], {richiesta: "QRQ"}) : esito(null, ["Non c'è ancora nessuno che trasmette."]); }
      const conosceDati = fase === "rapporto" && ruolo === "rispondo" || fase === "notizie" || fase === "saluti";
      if (conosceDati && a.length < 14) {
        const v = /QTH\?/.test(a) ? ["QTH", lui.qth, `Sono a ${lui.qthIt}.`] : /(NAME|OP)\?/.test(a) ? ["NAME", lui.nome, `Il mio nome è ${lui.nome}.`] : /(RST|RPT)\?/.test(a) ? ["RST", lui.rst, `Il tuo rapporto è ${lui.rst}.`] : lui.pwr && /PWR\?/.test(a) ? ["PWR", lui.pwr, `La potenza è ${lui.pwr.replace("W", " watt")}.`] : null;
        if (v) return esito({cw: `${v[0]} ${v[1]} ${v[1]} <KN>`, it: v[2]}, [], {richiesta: v[0]});
      }
      if (/AGN|RPT\??$|^\?+K?$|QSM/.test(a) && a.length < 22) return ultimo ? esito(ultimo, ["Hai chiesto di ripetere: ripete tutto."], {richiesta: "AGN"}) : esito(null, ["Non c'è ancora nulla da ripetere."]);
      const mio = trova(a, M), suo = trova(a, L), consigli = [];
      const nonCapisce = (cw, it, perche) => { errori++; return esito({cw, it}, [perche], {ripeti: true}); };
      if (fase === "cq") {
        if (!/CQ/.test(a)) return esito(null, ["Nessuna risposta: una chiamata generale comincia con CQ."], {ripeti: true});
        if (!mio) return nonCapisce(`QRZ? DE ${L} K`, "Chi mi chiama? Qui è " + L + ".", "Ha sentito la chiamata ma non il tuo nominativo: ripetilo dopo DE.");
        if (!/DE/.test(a)) consigli.push("Metti DE prima del tuo nominativo.");
        if (!/K$|KN$|AR$/.test(a)) consigli.push("Chiudi con K: dice che adesso ascolti.");
        fase = "rapporto"; return esito(dice(D.risponde), consigli);
      }
      if (fase === "chiamata") {
        if (!mio) return nonCapisce("QRZ? K", "Chi mi chiama?", "Non ha capito il tuo nominativo: trasmettilo due volte, con calma.");
        if (mio === 1) consigli.push(`Il tuo nominativo è arrivato con un errore: doveva essere ${M}.`);
        if (!suo) consigli.push(`Comincia con il suo nominativo, ${L}: così sa che chiami proprio lui.`);
        fase = "rapporto"; return esito(dice(D.dati), consigli);
      }
      if (fase === "rapporto") {
        const r = leggiRst(t, [M, L]);
        if (!r) return nonCapisce("RST? <KN>", "Qual è il mio rapporto?", "Manca il rapporto: UR RST e tre cifre, per esempio 579.");
        const n = t.match(/(?:NAME|OP)\s+([A-Z]{2,})/)?.[1];
        if (n) mioNome = n; else consigli.push("Aggiungi il tuo nome: NAME e poi il nome.");
        if (!/QTH/.test(a)) consigli.push("Aggiungi la tua località: QTH e poi il paese.");
        if (!mio) consigli.push("Ricorda di dire chi sei: suo nominativo, DE, il tuo.");
        const dopo = ruolo === "chiamo" ? D.dati2 : tipo === "lungo" ? D.notizie : D.saluti;
        fase = tipo === "lungo" ? "notizie" : "saluti"; return esito(dice(dopo()), consigli, {rst: r});
      }
      if (fase === "notizie") {
        if (!/PWR|RIG|ANT|WX|TEMP|QRP|QRO|SUNNY|RAIN|CLOUDY|WIND/.test(a)) return nonCapisce("UR WX? <KN>", "Che tempo fa da te?", "Racconta almeno una cosa: WX per il tempo, ANT per l'antenna, PWR per la potenza.");
        fase = "saluti"; return esito(dice(ruolo === "chiamo" ? chiacchiereEsaluti() : D.saluti()), consigli);
      }
      if (fase === "saluti") {
        if (!/73|TU|TNX|TKS|88|SK/.test(a)) return nonCapisce("? <KN>", "Non ho capito.", "È il momento dei saluti: TNX FER QSO 73 e poi SK.");
        if (!/73|88/.test(a)) consigli.push("Di solito si saluta con 73.");
        if (!/SK/.test(a)) consigli.push("Chiudi con il segno SK: fine del collegamento.");
        fase = "fine"; return esito(dice(D.chiude), consigli);
      }
      return esito(null, ["Il collegamento è finito."]);
    },
    get errori() { return errori; }
  };
}
