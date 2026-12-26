// Corso CW · rispondere a voce, quando non si può scrivere. Il riconoscimento è quello del telefono (Web Speech API);
// la parte che capisce quale lettera è stata detta è qui, e si prova senza microfono.
export const RADIO = {A: "Alfa", B: "Bravo", C: "Charlie", D: "Delta", E: "Echo", F: "Foxtrot", G: "Golf", H: "Hotel", I: "India", J: "Juliett", K: "Kilo", L: "Lima", M: "Mike", N: "November", O: "Oscar", P: "Papa", Q: "Quebec", R: "Romeo", S: "Sierra", T: "Tango", U: "Uniform", V: "Victor", W: "Whiskey", X: "X-ray", Y: "Yankee", Z: "Zulu",
  0: "zero", 1: "uno", 2: "due", 3: "tre", 4: "quattro", 5: "cinque", 6: "sei", 7: "sette", 8: "otto", 9: "nove", "?": "punto interrogativo", "/": "barra"};
// Come si chiama in italiano: serve a leggerla ad alta voce.
export const NOME = {A: "a", B: "bi", C: "ci", D: "di", E: "e", F: "effe", G: "gi", H: "acca", I: "i", J: "i lunga", K: "cappa", L: "elle", M: "emme", N: "enne", O: "o", P: "pi", Q: "cu", R: "erre", S: "esse", T: "ti", U: "u", V: "vu", W: "doppia vu", X: "ics", Y: "ipsilon", Z: "zeta"};
// Tutti i modi in cui il telefono può scrivere quello che ha sentito: nome della lettera, alfabeto radio, città italiane.
const MODI = {
  A: "a ah alfa alpha ancona", B: "b bi bravo brava bologna bari", C: "c ci charlie charly ciarli sciarli como", D: "d di delta domodossola", E: "e eh eco echo empoli", F: "f effe foxtrot fox firenze", G: "g gi golf genova", H: "h acca hotel otel", I: "i india imola", J: "j gei jay juliet juliett giuliet giulietta jolly i_lunga ilunga i_lungo", K: "k cappa kappa kilo chilo chilogrammo kg",
  L: "l elle lima livorno", M: "m emme mike maik milano", N: "n enne november novembre napoli", O: "o oh oscar otranto", P: "p pi papa padova palermo", Q: "q cu qu quebec quebeck", R: "r erre romeo roma", S: "s esse sierra savona", T: "t ti te tango torino", U: "u uh uniform udine", V: "v vu vi victor viktor vittorio venezia",
  W: "w whisky whiskey uischi washington doppia_vu doppio_vu vu_doppia vu_doppio doppia_v doppia_w", X: "x ics x-ray xray ics_ray x_ray", Y: "y ipsilon ypsilon yankee ianchi york i_greca i_greco", Z: "z zeta zulu zara",
  0: "0 zero", 1: "1 uno", 2: "2 due", 3: "3 tre", 4: "4 quattro", 5: "5 cinque", 6: "6 sei", 7: "7 sette", 8: "8 otto", 9: "9 nove", "?": "? punto_interrogativo punto_di_domanda interrogativo domanda", "/": "/ barra sbarra slash"
};
const COMANDI = {ripeti: "ripeti ripetila ancora riascolta di_nuovo", passo: "non_lo_so non_so boh salta avanti", basta: "basta stop fermati ferma pausa"};
const INDICE = new Map(), ORDINI = new Map();
for (const [c, m] of Object.entries(MODI)) for (const x of m.split(" ")) INDICE.set(x.replace(/_/g, " "), c);
for (const [c, m] of Object.entries(COMANDI)) for (const x of m.split(" ")) ORDINI.set(x.replace(/_/g, " "), c);
const pulito = t => String(t ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[.,;:!«»"“”'’]/g, " ").replace(/\s+/g, " ").trim();
// Cerca nella frase il pezzo più lungo che vuol dire qualcosa; se ce n'è più d'uno vale l'ultimo («no, bravo» = B).
function leggiFrase(t) {
  const p = pulito(t).split(" ").filter(Boolean); let r = null;
  for (let i = 0; i < p.length;) { let preso = 0; for (let k = Math.min(3, p.length - i); k > 0; k--) { const x = p.slice(i, i + k).join(" "); if (ORDINI.has(x)) { r = {comando: ORDINI.get(x)}; preso = k; break; } if (INDICE.has(x)) { r = {car: INDICE.get(x), parola: x}; preso = k; break; } } i += preso || 1; }
  return r;
}
// ipotesi: quello che il telefono crede di avere sentito, dalla più probabile. ammessi: i caratteri in gioco.
// → {car} | {comando} | {altro: car} se ha detto una lettera che non è in gioco | null se non si è capito.
export function interpreta(ipotesi, ammessi) {
  let altro = null;
  for (const t of ipotesi) { const r = leggiFrase(t); if (!r) continue; if (r.comando) return r; if (ammessi.includes(r.car)) return {car: r.car}; altro ??= r.car; }
  return altro ? {altro} : null;
}
// Una parola lunga («tango») è sicura anche a metà ascolto; «ti» può diventare altro, quindi si aspetta la fine.
export const sicura = (t, ammessi) => { const r = leggiFrase(t); return !!r && (r.comando === "ripeti" || (!!r.car && r.parola.length > 3 && ammessi.includes(r.car))); };

const Ric = () => globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
export const capisce = () => !!Ric() && globalThis.navigator?.onLine !== false;
let attivo = null;
export function smetti() { const r = attivo; attivo = null; if (r) { r.onresult = r.onerror = r.onend = null; try { r.abort(); } catch { /* già fermo */ } } }
// Ascolta una risposta sola. esito({car}|{comando}|{altro}|{niente: true}|{errore: "permesso"|"rete"|"altro"}), chiamato una volta.
export function ascolta(ammessi, esito) {
  smetti(); const R = Ric(); if (!R) { esito({errore: "altro"}); return; }
  const r = attivo = new R(); let detto = null, chiuso = false; const chiudi = x => { if (chiuso || attivo !== r) return; chiuso = true; smetti(); esito(x); };
  r.lang = "it-IT"; r.continuous = false; r.interimResults = true; r.maxAlternatives = 5;
  r.onresult = e => { const u = e.results[e.results.length - 1], ip = Array.from(u, a => a.transcript); if (u.isFinal) { detto = interpreta(ip, ammessi); chiudi(detto ?? {niente: true, sentito: ip[0]}); } else if (sicura(ip[0], ammessi)) chiudi(interpreta(ip, ammessi)); };
  r.onerror = e => { if (e.error === "no-speech" || e.error === "aborted") chiudi({niente: true}); else chiudi({errore: /not-allowed|service-not-allowed|audio-capture/.test(e.error) ? "permesso" : e.error === "network" ? "rete" : "altro"}); };
  r.onend = () => chiudi({niente: true});
  try { r.start(); } catch { chiudi({errore: "altro"}); }
}
// Il telefono parla. poi() arriva sempre, anche se la voce non c'è.
export function parla(testo, poi) {
  const s = globalThis.speechSynthesis; let fatto = false; const fine = () => { if (fatto) return; fatto = true; clearTimeout(t); poi?.(); }, t = setTimeout(fine, s ? 3500 : 50); if (!s) return;
  try { s.cancel(); const u = new SpeechSynthesisUtterance(testo); u.lang = "it-IT"; const v = s.getVoices?.().find(x => x.lang?.replace("_", "-").startsWith("it")); if (v) u.voice = v; u.onend = u.onerror = fine; s.speak(u); } catch { fine(); }
}
export const zittisci = () => { try { globalThis.speechSynthesis?.cancel(); } catch { /* non c'è */ } };
