// Stazione Ottobre Rosso · codici e sigle del traffico radioamatoriale, consultabili senza internet.
// Ogni voce: {tipo, sigla, domanda?, risposta?, significato?, parole (parole chiave in italiano), nota?}.

export const GRUPPI = [
  {id: "q", nome: "Codice Q"},
  {id: "sigle", nome: "Sigle"},
  {id: "prosegni", nome: "Prosegni"},
  {id: "rst", nome: "RST"},
  {id: "sinpo", nome: "SINPO"},
  {id: "alfabeto", nome: "Alfabeto"}
];

// Codice Q: i più usati fra radioamatori. Con «?» è una domanda, senza è la risposta o l'affermazione.
export const CODICE_Q = [
  {sigla: "QRZ", domanda: "Chi mi chiama?", risposta: "Ti chiama … (su … kHz).", parole: "chi chiama chiamata nominativo", uso: "In fonia e in CW: «QRZ?» dopo una chiamata che non hai capito."},
  {sigla: "QTH", domanda: "Dove ti trovi?", risposta: "La mia posizione (località) è …", parole: "dove posizione località luogo citta paese qth"},
  {sigla: "QSL", domanda: "Mi dai conferma di ricezione?", risposta: "Ricevuto, confermo.", parole: "conferma ricevuto capito cartolina qsl", uso: "Anche la cartolina (o la conferma elettronica) che si scambia dopo un collegamento."},
  {sigla: "QSO", domanda: "Puoi comunicare con … direttamente?", risposta: "Posso comunicare con … direttamente.", parole: "collegamento contatto comunicare", uso: "Fra radioamatori è il collegamento stesso: «grazie del QSO»."},
  {sigla: "QSY", domanda: "Devo cambiare frequenza?", risposta: "Cambia frequenza (passa su … kHz).", parole: "cambia frequenza spostati sposta passa"},
  {sigla: "QRG", domanda: "Qual è la mia frequenza esatta?", risposta: "La tua frequenza esatta è … kHz.", parole: "frequenza esatta"},
  {sigla: "QRL", domanda: "La frequenza è occupata? / Sei occupato?", risposta: "Sono occupato (la frequenza è in uso): non disturbare.", parole: "occupato occupata libera frequenza in uso", uso: "Prima di chiamare CQ si chiede «QRL?» per sapere se la frequenza è libera."},
  {sigla: "QRM", domanda: "Ti disturbano altre stazioni?", risposta: "Sono disturbato da altre stazioni (1 niente … 5 moltissimo).", parole: "interferenza disturbo altre stazioni qrm"},
  {sigla: "QRN", domanda: "Hai disturbi atmosferici?", risposta: "Sono disturbato da scariche e rumore (1 niente … 5 moltissimo).", parole: "rumore scariche temporale disturbi atmosferici fruscio"},
  {sigla: "QSB", domanda: "I miei segnali vanno e vengono?", risposta: "I tuoi segnali hanno evanescenza.", parole: "evanescenza fading va e viene segnale cala affievolimento"},
  {sigla: "QRK", domanda: "Quanto sono comprensibili i miei segnali?", risposta: "La comprensibilità dei tuoi segnali è … (1 … 5).", parole: "comprensibilità comprensibile capisci leggibilità"},
  {sigla: "QSA", domanda: "Quanto sono forti i miei segnali?", risposta: "La forza dei tuoi segnali è … (1 appena percettibili … 5 ottimi).", parole: "forza intensità segnale forte"},
  {sigla: "QRO", domanda: "Devo aumentare la potenza?", risposta: "Aumenta la potenza.", parole: "aumenta potenza alta potenza più forte", uso: "Fra radioamatori anche «stazione ad alta potenza»."},
  {sigla: "QRP", domanda: "Devo diminuire la potenza?", risposta: "Diminuisci la potenza.", parole: "diminuisci potenza bassa potenza", uso: "Fra radioamatori: si trasmette a bassa potenza (di solito 5 W o meno in CW, 10 W in fonia)."},
  {sigla: "QRS", domanda: "Devo trasmettere più lentamente?", risposta: "Trasmetti più lentamente (… parole al minuto).", parole: "lento lentamente piano velocità rallenta"},
  {sigla: "QRQ", domanda: "Devo trasmettere più velocemente?", risposta: "Trasmetti più velocemente (… parole al minuto).", parole: "veloce velocemente velocità accelera"},
  {sigla: "QRT", domanda: "Devo smettere di trasmettere?", risposta: "Smetti di trasmettere. / Chiudo la stazione.", parole: "smetti chiudo chiusura fine spengo"},
  {sigla: "QRX", domanda: "Quando mi richiami?", risposta: "Attendi: ti richiamo alle … (su … kHz).", parole: "attendi aspetta richiamo dopo"},
  {sigla: "QRV", domanda: "Sei pronto?", risposta: "Sono pronto.", parole: "pronto pronti attivo"},
  {sigla: "QRU", domanda: "Hai qualcosa per me?", risposta: "Non ho niente per te.", parole: "niente nulla messaggi per me"},
  {sigla: "QTC", domanda: "Quanti messaggi hai da passare?", risposta: "Ho … messaggi per te (per …).", parole: "messaggi telegramma traffico"},
  {sigla: "QSP", domanda: "Puoi ritrasmettere a …?", risposta: "Ritrasmetto (passo il messaggio) a …", parole: "ritrasmetti passa il messaggio inoltra ponte"},
  {sigla: "QRA", domanda: "Come si chiama la tua stazione?", risposta: "La mia stazione si chiama …", parole: "nome stazione nominativo locatore", uso: "In Europa si dice anche «QRA locator» per il locatore."},
  {sigla: "QRB", domanda: "A che distanza sei dalla mia stazione?", risposta: "La distanza fra noi è circa … km.", parole: "distanza lontano quanti chilometri km"},
  {sigla: "QTR", domanda: "Che ora è esattamente?", risposta: "L'ora esatta è … (UTC).", parole: "ora orario tempo utc"},
  {sigla: "QSK", domanda: "Mi senti fra i miei segni? Posso interromperti?", risposta: "Ti sento fra i miei segni: interrompimi pure.", parole: "interrompere ascolto fra i segni break in"},
  {sigla: "QSX", domanda: "Ascolti su … kHz?", risposta: "Ascolto su … kHz.", parole: "ascolto ascolti frequenza diversa split"},
  {sigla: "QSM", domanda: "Devo ripetere l'ultimo messaggio?", risposta: "Ripeti l'ultimo messaggio.", parole: "ripeti ripetere di nuovo ancora messaggio"},
  {sigla: "QSZ", domanda: "Devo trasmettere ogni parola due volte?", risposta: "Trasmetti ogni parola (o gruppo) due volte.", parole: "due volte ripeti parola"},
  {sigla: "QSD", domanda: "La mia manipolazione è difettosa?", risposta: "La tua manipolazione è difettosa.", parole: "manipolazione tasto difettosa"},
  {sigla: "QRH", domanda: "La mia frequenza varia?", risposta: "La tua frequenza varia.", parole: "frequenza varia deriva instabile"},
  {sigla: "QST", significato: "Chiamata generale a tutti i radioamatori: segue un avviso.", parole: "tutti avviso comunicato chiamata generale"}
];

// Sigle e abbreviazioni di un QSO (CW e fonia).
export const SIGLE = [
  {sigla: "CQ", significato: "Chiamata generale: chiunque può rispondere.", parole: "chiamata generale chiamo"},
  {sigla: "DE", significato: "Da, qui è (fra i due nominativi: «IK0ABC DE IU1XJQ»).", parole: "da qui è"},
  {sigla: "K", significato: "Passo, avanti: tocca a te (chiunque può rispondere).", parole: "passo avanti tocca a te"},
  {sigla: "KN", significato: "Passo solo alla stazione chiamata: gli altri non entrino.", parole: "passo solo a te"},
  {sigla: "BK", significato: "Interruzione, passo e ascolto subito (scambio veloce).", parole: "interruzione break passo"},
  {sigla: "AR", significato: "Fine del messaggio.", parole: "fine messaggio"},
  {sigla: "SK", significato: "Fine del collegamento.", parole: "fine collegamento chiusura saluti"},
  {sigla: "R", significato: "Ricevuto (tutto bene).", parole: "ricevuto ok"},
  {sigla: "RR", significato: "Ricevuto tutto.", parole: "ricevuto tutto"},
  {sigla: "73", significato: "Cordiali saluti (mai «73s»: è già plurale).", parole: "saluti cordiali"},
  {sigla: "88", significato: "Baci e abbracci (di solito a una YL).", parole: "baci abbracci"},
  {sigla: "TNX", significato: "Grazie. Anche TKS.", parole: "grazie"},
  {sigla: "TU", significato: "Grazie (breve, usato anche nei contest).", parole: "grazie"},
  {sigla: "FB", significato: "Ottimo, molto bene (fine business).", parole: "ottimo bene benissimo"},
  {sigla: "UFB", significato: "Eccellente.", parole: "eccellente benissimo"},
  {sigla: "OM", significato: "Radioamatore (uomo); anche «caro amico».", parole: "radioamatore amico uomo"},
  {sigla: "YL", significato: "Radioamatrice, signorina.", parole: "radioamatrice donna signorina"},
  {sigla: "XYL", significato: "Moglie.", parole: "moglie"},
  {sigla: "OP", significato: "Operatore. Anche OPR. «OP MARCO» = l'operatore è Marco.", parole: "operatore nome"},
  {sigla: "NAME", significato: "Nome: «NAME MARCO». In fonia «il mio nome è».", parole: "nome"},
  {sigla: "UR", significato: "Tuo, il tuo (your); anche «sei» (you are).", parole: "tuo tua sei"},
  {sigla: "ES", significato: "E (congiunzione).", parole: "e"},
  {sigla: "EST", significato: "È (uso italiano in CW, perché la E accentata non c'è): «QTH EST CUNEO».", parole: "è verbo"},
  {sigla: "HW", significato: "Come? «HW?» = come mi ricevi?", parole: "come ricevi"},
  {sigla: "HR", significato: "Qui (here): «WX HR» = il tempo qui.", parole: "qui"},
  {sigla: "RST", significato: "Rapporto di ricezione: comprensibilità, forza, nota (vedi RST).", parole: "rapporto segnale"},
  {sigla: "5NN", significato: "599 abbreviato in CW: N sta per 9 (si usa nei contest).", parole: "599 rapporto contest"},
  {sigla: "WX", significato: "Tempo meteorologico.", parole: "meteo tempo"},
  {sigla: "TEMP", significato: "Temperatura.", parole: "temperatura gradi"},
  {sigla: "RIG", significato: "Apparato (ricetrasmettitore).", parole: "apparato radio ricetrasmettitore"},
  {sigla: "ANT", significato: "Antenna.", parole: "antenna"},
  {sigla: "PWR", significato: "Potenza: «PWR 5W».", parole: "potenza watt"},
  {sigla: "RX", significato: "Ricevitore; ricezione.", parole: "ricevitore ricezione"},
  {sigla: "TX", significato: "Trasmettitore; trasmissione.", parole: "trasmettitore trasmissione"},
  {sigla: "TRX", significato: "Ricetrasmettitore.", parole: "ricetrasmettitore"},
  {sigla: "SWL", significato: "Radioascoltatore (ascolta senza trasmettere).", parole: "radioascoltatore ascolto"},
  {sigla: "LOC", significato: "Locatore (QTH locator): «LOC JN34VS».", parole: "locatore posizione quadrato"},
  {sigla: "AGN", significato: "Ancora, di nuovo: «PSE AGN» = ripeti per favore.", parole: "ancora di nuovo ripeti"},
  {sigla: "PSE", significato: "Per favore.", parole: "per favore prego"},
  {sigla: "RPT", significato: "Ripeti; anche «rapporto».", parole: "ripeti rapporto"},
  {sigla: "SRI", significato: "Mi dispiace, scusa.", parole: "scusa dispiace"},
  {sigla: "CFM", significato: "Confermo.", parole: "confermo conferma"},
  {sigla: "CPY", significato: "Copia, ricevo: «SOLID CPY» = ricevo benissimo.", parole: "copia ricevo"},
  {sigla: "NIL", significato: "Niente, nulla ricevuto.", parole: "niente nulla"},
  {sigla: "NR", significato: "Numero.", parole: "numero"},
  {sigla: "SIG", significato: "Segnale.", parole: "segnale"},
  {sigla: "CONDX", significato: "Condizioni di propagazione.", parole: "propagazione condizioni"},
  {sigla: "DX", significato: "Collegamento a grande distanza; stazione lontana.", parole: "lontano distanza estero"},
  {sigla: "ABT", significato: "Circa (about).", parole: "circa"},
  {sigla: "FER", significato: "Per (for): «TNX FER QSO».", parole: "per"},
  {sigla: "VY", significato: "Molto: «VY 73».", parole: "molto"},
  {sigla: "MNI", significato: "Molti: «MNI TNX».", parole: "molti tanti"},
  {sigla: "GM", significato: "Buongiorno.", parole: "buongiorno mattina saluto"},
  {sigla: "GA", significato: "Buon pomeriggio.", parole: "pomeriggio saluto"},
  {sigla: "GE", significato: "Buonasera.", parole: "buonasera sera saluto"},
  {sigla: "GN", significato: "Buonanotte.", parole: "buonanotte notte saluto"},
  {sigla: "GL", significato: "Buona fortuna.", parole: "fortuna auguri"},
  {sigla: "CUL", significato: "A risentirci (see you later). Anche CU.", parole: "risentirci arrivederci"},
  {sigla: "HPE", significato: "Spero: «HPE CUAGN» = spero di risentirti.", parole: "spero"},
  {sigla: "HI", significato: "Risata (in CW «HI HI»).", parole: "risata ridere"},
  {sigla: "WKD", significato: "Collegato (worked).", parole: "collegato lavorato"},
  {sigla: "WPM", significato: "Parole al minuto (in italiano ppm).", parole: "velocità parole al minuto"},
  {sigla: "TEST", significato: "Contest (gara): «CQ TEST».", parole: "contest gara"},
  {sigla: "QRP", significato: "Bassa potenza (vedi codice Q).", parole: "bassa potenza"},
  {sigla: "SOS", significato: "Soccorso: pericolo grave e imminente. Si trasmette solo in vero pericolo.", parole: "soccorso aiuto pericolo emergenza"}
];

// Prosegni: segni di procedura battuti senza pausa fra le lettere.
export const PROSEGNI_SPIEGATI = [
  {sigla: "<AR>", significato: "Fine del messaggio (come A e R attaccate).", parole: "fine messaggio"},
  {sigla: "<KN>", significato: "Passo solo alla stazione chiamata.", parole: "passo solo"},
  {sigla: "<SK>", significato: "Fine del collegamento.", parole: "fine collegamento"},
  {sigla: "<BT>", significato: "Separatore, pausa: stacca le parti del messaggio (si scrive «=»).", parole: "separatore pausa uguale"},
  {sigla: "<BK>", significato: "Interruzione: passo e ascolto subito.", parole: "interruzione break"},
  {sigla: "<AS>", significato: "Attendi.", parole: "attendi aspetta"},
  {sigla: "<KA>", significato: "Inizio della trasmissione.", parole: "inizio"},
  {sigla: "<SN>", significato: "Capito (anche VE).", parole: "capito"},
  {sigla: "<HH>", significato: "Errore: otto punti, poi si riprende dall'ultima parola giusta.", parole: "errore sbagliato"},
  {sigla: "<SOS>", significato: "Soccorso: pericolo grave e imminente.", parole: "soccorso aiuto pericolo"}
];

export const RST = {
  nota: "Tre cifre in CW (599), due in fonia (59). Via ponte la S misura il segnale del ponte, non quello del corrispondente: del corrispondente parla solo la R.",
  colonne: [
    {lettera: "R", nome: "comprensibilità (readability)", valori: [
      "incomprensibile", "appena comprensibile", "comprensibile con molta difficoltà", "comprensibile quasi senza difficoltà", "perfettamente comprensibile"]},
    {lettera: "S", nome: "forza del segnale (strength)", valori: [
      "debolissimo, appena percettibile", "molto debole", "debole", "discreto", "abbastanza buono", "buono", "moderatamente forte", "forte", "fortissimo"]},
    {lettera: "T", nome: "nota, solo in CW (tone)", valori: [
      "ronzio molto aspro", "nota alternata molto aspra", "nota alternata bassa, appena musicale", "nota aspra, un po' musicale", "nota musicale con modulazione", "nota modulata con un leggero fischio", "nota quasi pura con un po' di ronzio", "nota quasi pura, appena modulata", "nota perfettamente pura"]}
  ]
};

export const SINPO = {
  nota: "Cinque cifre da 1 a 5 per il rapporto d'ascolto (radioascolto, stazioni di radiodiffusione e di servizio). Esempio: 4 4 3 4 4. L'ultima cifra è un giudizio a sé sulla comodità d'ascolto, non la media delle altre.",
  colonne: [
    {lettera: "S", nome: "segnale", valori: ["appena udibile", "scarso", "discreto", "buono", "eccellente"]},
    {lettera: "I", nome: "interferenza da altre stazioni", valori: ["estrema", "forte", "moderata", "lieve", "nessuna"]},
    {lettera: "N", nome: "rumore (scariche, disturbi)", valori: ["estremo", "forte", "moderato", "lieve", "nessuno"]},
    {lettera: "P", nome: "disturbi di propagazione (evanescenza)", valori: ["estremi", "forti", "moderati", "lievi", "nessuno"]},
    {lettera: "O", nome: "giudizio complessivo (overall)", valori: ["inutilizzabile", "scarso", "discreto", "buono", "eccellente"]}
  ]
};

// Alfabeto fonetico internazionale (ICAO/ITU) e alfabeto telefonico italiano.
export const ALFABETO = [
  ["A", "Alfa", "Ancona"], ["B", "Bravo", "Bologna"], ["C", "Charlie", "Como"], ["D", "Delta", "Domodossola"],
  ["E", "Echo", "Empoli"], ["F", "Foxtrot", "Firenze"], ["G", "Golf", "Genova"], ["H", "Hotel", "Hotel"],
  ["I", "India", "Imola"], ["J", "Juliett", "i lunga (Jolly)"], ["K", "Kilo", "Kappa"], ["L", "Lima", "Livorno"],
  ["M", "Mike", "Milano"], ["N", "November", "Napoli"], ["O", "Oscar", "Otranto"], ["P", "Papa", "Palermo"],
  ["Q", "Quebec", "Quarto"], ["R", "Romeo", "Roma"], ["S", "Sierra", "Savona"], ["T", "Tango", "Torino"],
  ["U", "Uniform", "Udine"], ["V", "Victor", "Venezia"], ["W", "Whiskey", "Washington (doppia V)"], ["X", "X-ray", "Xeres (ics)"],
  ["Y", "Yankee", "York (ipsilon)"], ["Z", "Zulu", "Zara"]
];
// Cifre come le pronuncia l'ICAO (fra parentesi la pronuncia).
export const NUMERI = [["0", "Zero (siro)"], ["1", "One (uan)"], ["2", "Two (tu)"], ["3", "Tree (tri)"], ["4", "Fower (fauer)"],
  ["5", "Fife (faif)"], ["6", "Six (siks)"], ["7", "Seven (seven)"], ["8", "Eight (eit)"], ["9", "Niner (nainer)"]];

// Tutte le voci cercabili, con il loro gruppo.
export const VOCI = [
  ...CODICE_Q.map(v => ({...v, tipo: "q"})),
  ...SIGLE.map(v => ({...v, tipo: "sigle"})),
  ...PROSEGNI_SPIEGATI.map(v => ({...v, tipo: "prosegni"}))
];

const piano = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9<>? ]+/g, " ").trim();

// Ricerca per sigla o per parola italiana. Ordine: sigla uguale, sigla che comincia così, parola chiave, testo.
export function cerca(testo, voci = VOCI) {
  const q = piano(testo).replace(/[<>?]/g, "").trim();
  if (!q) return voci.slice();
  const parole = q.split(/\s+/);
  const punti = [];
  for (const v of voci) {
    const s = piano(v.sigla).replace(/[<>]/g, "");
    const chiavi = piano(v.parole);
    const tutto = piano([v.domanda, v.risposta, v.significato, v.uso].join(" "));
    let p = 0;
    if (s === q) p = 100;
    else if (parole.length === 1 && s.startsWith(q)) p = 60;
    else if (parole.every(w => (" " + chiavi + " ").includes(" " + w) )) p = 40;
    else if (parole.every(w => chiavi.includes(w) || tutto.includes(w))) p = 20;
    if (p) punti.push([p, v]);
  }
  return punti.sort((a, b) => b[0] - a[0]).map(x => x[1]);
}

// Riconosce una richiesta sulle tabelle (rst, sinpo, alfabeto) scritta nella ricerca.
export function tabellaCercata(testo) {
  const q = piano(testo);
  if (!q) return null;
  if (/^(rst|rapport|readab|compren|forza|nota)/.test(q)) return "rst";
  if (/^(sinpo|sinfo|simpo|ascolt)/.test(q)) return "sinpo";
  if (/^(alfab|fonetic|spell|compita|nato|icao)/.test(q)) return "alfabeto";
  return null;
}
