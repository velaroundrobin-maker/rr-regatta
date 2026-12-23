// Stazione Ottobre Rosso · GUIDE: come si fa un QSO, un rapporto d'ascolto, un QSO in CW.
// Testi scritti da Round Robin Labs a partire dalle fonti elencate in fondo a ogni guida
// (materiale della Biblioteca Radio del Radio Lab, IARU, ITU, norme italiane), controllate il 23/12/2026.
// Tre piani tenuti distinti: tecnica (il testo), regole (riquadro «Regole»), sicurezza (riquadro «Sicurezza»).
//
// Segnaposto, riempiti con i dati di Stazione quando la guida si apre:
//   {MIO} nominativo · {MIO_F} nominativo con l'alfabeto fonetico · {NOME} nome dell'operatore
//   {QTH} località · {NOME_CW} e {QTH_CW} gli stessi, in maiuscolo per il Morse
// Il corrispondente degli esempi (IK1YYY, Paolo, Savona) è inventato.
//
// Blocchi: ["p", testo] · ["passi", [..]] · ["punti", [..]] · ["regole", [..]] · ["sicurezza", [..]]
//   ["app", testo, {vai, etichetta}] · ["dialogo", [[chi, frase, nota?]..]] · ["cw", [[testo, significato, chi?]..]]
//   ["tabella", {testa: [..], righe: [[..]..]}] · ["modello", {titolo, testo}]
// Nel testo **così** è grassetto.

import {ALFABETO, NUMERI} from "./codici.mjs?v=0.5.2";

export const VERIFICATE = "23/12/2026";

const FONTE_EOP = {t: "IARU Regione 1, «Ethics and Operating Procedures for the Radio Amateur», 4ª edizione, rev. 4.2.0 (2026)", u: "https://www.iaru-r1.org/on-the-air/eop/"};
const FONTE_CODICE = {t: "Codice delle comunicazioni elettroniche (D.Lgs. 259/2003), Capo VII «Radioamatori», artt. 134-145", u: "https://www.mimit.gov.it/images/stories/documenti/allegati/artt_da_134_a_145_del_CdC.pdf"};
const FONTE_ALL26 = {t: "Allegato 26 al Codice (D.M. 1° marzo 2021, G.U. n. 70 del 22/03/2021): art. 8 «Ascolto», art. 12 «Norme d'esercizio»; copia della Gazzetta Ufficiale", u: "https://www.ari-rivarolo.org/docs/Allegato-26-CdC.pdf"};
const FONTE_MANUALE = {t: "«Manuale d'autodisciplina e di tecniche operative radioamatoriali», IW1AXR e altri, versione 1.0b (Biblioteca Radio del Radio Lab: Manuale Operativo Radioamatore.pdf)"};
const FONTE_RRLAB = {t: "RR Radio Lab, «Operare in radio. Manuale pratico di fonia radioamatoriale», 18/10/2026"};

export const GUIDE = [
  // =====================================================================================
  {
    id: "qso-fonia",
    icona: "microfono",
    titolo: "Come si fa un QSO in fonia",
    breve: "Dalla prima chiamata ai saluti: in diretta e sul ponte.",
    sezioni: [
      {t: "Che cos'è", b: [
        ["p", "Un QSO è un collegamento fra due stazioni di radioamatore. Vale quando le due stazioni **si sono identificate** con il nominativo, **si sono scambiate un rapporto** su come si ricevono e hanno confermato di avere capito. Tutto il resto è cortesia e buon uso della frequenza."],
        ["p", "Si fa sempre in quattro tempi:"],
        ["passi", [
          "**Ascolta.** Scegli banda, modo e frequenza, e senti se c'è già qualcuno.",
          "**Verifica.** Chiedi se la frequenza è occupata.",
          "**Chiama o rispondi.** Chiamata generale, chiamata a una stazione precisa, oppure risposta a chi chiama.",
          "**Conduci e chiudi.** Nominativi, rapporto, nome e QTH; passaggi brevi, pause, saluti."
        ]]
      ]},
      {t: "Prima di trasmettere", b: [
        ["regole", [
          "Per trasmettere servono la **patente**, l'**autorizzazione generale** e il **nominativo** assegnato dal Ministero (Codice, artt. 135-139). Chi non li ha ascolta soltanto: l'ascolto sulle bande dei radioamatori è libero (art. 134, comma 4).",
          "Si collegano solo altre stazioni di radioamatore autorizzate (Allegato 26, art. 12, comma 3).",
          "Si parla in **linguaggio chiaro**; il codice Q e le abbreviazioni internazionali sono ammessi (art. 12, comma 5).",
          "Il **nominativo** si dice all'inizio e alla fine di ogni trasmissione e almeno **ogni dieci minuti** (art. 12, comma 6). Sempre intero: mai solo le ultime lettere.",
          "La stazione la usa il titolare. Un'altra persona può usarla solo se ha la patente e sotto la responsabilità del titolare (art. 12, comma 2)."
        ]],
        ["p", "**Di che cosa si parla.** Di radio, antenne, propagazione, prove tecniche, del tempo che fa, più i saluti personali. Si lasciano fuori politica, religione, affari e pubblicità, e le battute che non diresti davanti a tutti. La radio non è un telefono: non si passano messaggi per conto di altri, salvo emergenza."]
      ]},
      {t: "1. Ascolta", b: [
        ["punti", [
          "Scegli la banda e il modo guardando il **piano di banda** (band plan) della IARU e quello italiano: ogni tratto ha il suo uso (fonia, CW, modi digitali, ingressi dei ponti, satelliti).",
          "Ascolta qualche minuto. Di un QSO in corso puoi sentire **una sola** delle due stazioni: una frequenza che sembra vuota può essere occupata.",
          "In SSB, per consuetudine, si usa la **LSB sotto i 10 MHz** e la **USB sopra**. In FM (2 m e 70 cm) si lavora sui canali."
        ]]
      ]},
      {t: "2. Verifica che la frequenza sia libera", b: [
        ["dialogo", [["TU", "La frequenza è occupata? Qui {MIO}."]]],
        ["punti", [
          "Aspetta qualche secondo e chiedilo **una seconda volta**.",
          "Se qualcuno risponde che è occupata, ringrazia e cambia frequenza.",
          "In inglese: «Is this frequency in use? This is {MIO}.»"
        ]]
      ]},
      {t: "3. Chiama, oppure rispondi", b: [
        ["p", "**Chiamata generale (CQ)**: per chiunque voglia rispondere."],
        ["dialogo", [["TU", "CQ, CQ, CQ da {MIO}, {MIO_F}, {MIO}. In ascolto."]]],
        ["punti", [
          "Breve: il nominativo **due o tre volte**, non di più. Meglio tante chiamate corte che una lunga.",
          "Finita la chiamata lascia il PTT e ascolta una decina di secondi; poi richiama.",
          "Il CQ non si chiude con «passo» o «cambio»: non hai ancora nessuno a cui passare. E nemmeno con «QRZ?».",
          "In inglese: «CQ, CQ, CQ from {MIO}, {MIO}, standing by.»",
          "**In FM**, sui canali e sui ponti, non si fa un CQ lungo: basta «Qui {MIO}, in ascolto.»"
        ]],
        ["p", "**Chiamata a una stazione precisa**: prima il suo nominativo, poi il tuo. Niente CQ."],
        ["dialogo", [["TU", "IK1YYY, IK1YYY, qui {MIO}. In ascolto."]]],
        ["p", "**Risposta a un CQ.** Aspetta che la chiamata sia finita. Devi avere capito bene il nominativo e la chiamata deve riguardarti: a un «CQ DX», che cerca stazioni lontane, da vicino non si risponde."],
        ["dialogo", [["TU", "IK1YYY da {MIO}, {MIO_F}. Passo."]]],
        ["punti", [
          "Una volta sola e con calma: non vince chi parte per primo.",
          "Se ha capito male il tuo nominativo, correggilo al passaggio dopo."
        ]]
      ]},
      {t: "4. Il collegamento, passaggio per passaggio", b: [
        ["passi", [
          "**Primo passaggio:** saluto, **rapporto**, **nome**, **QTH** (e il locatore, se serve).",
          "**Secondo passaggio:** la stazione (apparato, potenza, antenna), il tempo che fa, due parole.",
          "**Chiusura:** grazie, come vi scambiate la QSL, **73**, i due nominativi."
        ]],
        ["punti", [
          "A ogni passaggio di' **prima il suo nominativo, poi il tuo** («IK1YYY da {MIO}») e chiudi con **«passo»**.",
          "Passaggi brevi. Prima di riprendere lascia un paio di secondi: qualcuno può voler entrare, o avere un'urgenza.",
          "Nome e QTH: dilli una volta normali e, se servono, una volta lettera per lettera, sempre con lo stesso alfabeto (quello internazionale con gli stranieri).",
          "In fonia una frase chiara vale più di tante sigle: il codice Q si usa quando serve davvero."
        ]],
        ["app", "L'alfabeto fonetico e il codice Q sono nel mattoncino Codici.", {vai: "codici", etichetta: "Apri Codici"}]
      ]},
      {t: "Il rapporto", b: [
        ["p", "In fonia il rapporto ha due cifre, **R** e **S**."],
        ["tabella", {testa: ["", "Che cosa misura", "Scala"], righe: [
          ["R", "Comprensibilità: quanto capisci di quello che dice", "da 1 a 5 (5 = capisco tutto)"],
          ["S", "Forza del segnale, letta sullo S-meter", "da 1 a 9 (9 = fortissimo)"]
        ]}],
        ["punti", [
          "Si dice «ti ricevo 5 e 7», oppure «5 7». Oltre S9 si aggiungono i decibel: «5 9 più 10».",
          "Dai un **rapporto vero**: all'altro serve per capire come va la sua stazione. Un «5 9» di cortesia non serve a nessuno.",
          "**Sul ponte** lo S-meter misura il ponte, non il corrispondente: di' come lo senti («arrivi bene, senza fruscio»)."
        ]],
        ["app", "Il significato di ogni cifra è in Codici › RST.", {vai: "codici", etichetta: "Apri Codici"}]
      ]},
      {t: "Esempio: un QSO in diretta", b: [
        ["p", "Un modello, non un copione. Tu sei {MIO}; IK1YYY è un nominativo di esempio."],
        ["dialogo", [
          ["TU", "La frequenza è occupata? Qui {MIO}.", "Ascolti, poi lo chiedi una seconda volta."],
          ["TU", "CQ, CQ, CQ da {MIO}, {MIO_F}, {MIO}. In ascolto."],
          ["LUI", "{MIO} da IK1YYY, India Kilo Uno Yankee Yankee Yankee. Passo."],
          ["TU", "IK1YYY da {MIO}. Buongiorno e grazie della risposta. Ti ricevo 5 e 7. Il mio nome è {NOME}, il QTH è {QTH}. Come mi ricevi? IK1YYY da {MIO}, passo."],
          ["LUI", "{MIO} da IK1YYY. Buongiorno {NOME}, ricevuto tutto. Anche tu arrivi 5 e 7 qui a Savona; il mio nome è Paolo. Con che cosa trasmetti? {MIO} da IK1YYY, passo."],
          ["TU", "IK1YYY da {MIO}. Grazie Paolo. Qui un portatile da 5 watt con un'antenna verticale; oggi tempo sereno. Ti ringrazio del collegamento e lo confermo volentieri con la QSL. 73 e a risentirci. IK1YYY da {MIO}, a te per i saluti."],
          ["LUI", "Grazie a te {NOME}, la QSL arriva anche da parte mia. 73! {MIO} da IK1YYY, chiudo."],
          ["TU", "73 Paolo. Qui {MIO}, chiudo e resto in ascolto."]
        ]],
        ["punti", [
          "**CQ** apre la chiamata. **5 e 7** è il rapporto. **QTH** è la località. **QSL** è la conferma. **73** è il saluto.",
          "Per consuetudine la frequenza resta a chi ha fatto il CQ: chi ha risposto, finito il QSO, si sposta."
        ]]
      ]},
      {t: "Esempio: sul ponte ripetitore", b: [
        ["punti", [
          "Il ponte serve a chi **non si sente in diretta**: portatili, auto, stazioni coperte da una montagna. Se vi sentite anche senza ponte, passate in diretta (simplex) e lasciatelo libero.",
          "Prima imposta sul tuo apparato lo **scostamento** (shift) e il **tono** del ponte, come dall'elenco dei ponti, e ascolta che sia libero.",
          "Fra un passaggio e l'altro **aspetta che il ponte cada** (o che suoni il bip): così si azzera il suo temporizzatore e chi vuole entrare trova lo spazio.",
          "Passaggi brevi: il ponte è di tutti.",
          "Per entrare in un QSO, in una pausa di' **solo il tuo nominativo** e aspetta che ti diano la parola."
        ]],
        ["dialogo", [
          ["TU", "Qui {MIO}, in ascolto sul ripetitore."],
          ["LUI", "{MIO} da IK1YYY. Buonasera, ti ricevo bene. Passo."],
          ["TU", "IK1YYY da {MIO}. Buonasera, anche tu arrivi bene, senza fruscio. Il mio nome è {NOME}, sono a {QTH}. Passo.", "Aspetti che il ponte cada prima di riprendere."],
          ["LUI", "{MIO} da IK1YYY. Piacere {NOME}, qui Paolo da Savona, in auto. Grazie della prova, 73 e a risentirci. {MIO} da IK1YYY, chiudo."],
          ["TU", "73 Paolo, buon viaggio. Qui {MIO}, chiudo."]
        ]]
      ]},
      {t: "Se qualcosa non va", b: [
        ["punti", [
          "**Non hai capito il nominativo:** «Ho capito solo India Kilo Uno… Puoi ripetere il nominativo? Passo.»",
          "**«QRZ?»** vuol dire «chi mi chiama?»: si usa solo quando qualcuno ti ha chiamato e non hai capito chi. Non sostituisce il CQ.",
          "**Arriva un disturbo:** proponi di cambiare frequenza (QSY), di' quale, e ritrovatevi lì.",
          "**Ti rispondono in due:** rispondi a uno, e chiedi all'altro di restare in ascolto."
        ]]
      ]},
      {t: "Errori da evitare", b: [
        ["punti", [
          "Chiamare senza avere ascoltato.",
          "Il nominativo detto a pezzi, o non detto.",
          "CQ interminabili; CQ chiusi con «QRZ» o con «passo».",
          "Rapporti di cortesia invece di quelli veri.",
          "Passaggi di cinque minuti, senza pause per chi vuole entrare.",
          "«Break» per interrompere una chiacchierata: basta il nominativo, in una pausa.",
          "Fare l'accordo dell'antenna sopra un QSO in corso."
        ]]
      ]},
      {t: "Sicurezza", b: [
        ["sicurezza", [
          "**Emergenza vera:** «Break, break, break: traffico d'emergenza. Qui {MIO}.» Poi subito i dati essenziali: che cosa è successo, dove, quante persone.",
          "Se **ricevi** una richiesta di soccorso: ascolta, scrivi i dati e chiama il **112**.",
          "È vietato usare il segnale di soccorso, o segnali che possano far scattare un falso allarme (Allegato 26, art. 12, comma 7).",
          "**In barca** la radio dei radioamatori non sostituisce il VHF nautico né le dotazioni di sicurezza: il soccorso in mare passa da lì.",
          "**Alla guida** si usa il vivavoce, oppure ci si ferma."
        ]]
      ]},
      {t: "Dopo il QSO: il registro", b: [
        ["app", "Scrivi subito il collegamento: data e ora UTC, nominativo, frequenza, modo, rapporto dato e ricevuto. Lo fai a mano con «Nuovo QSO», oppure parlando con «QSO a voce».", {vai: "log", etichetta: "Apri il Log di stazione"}],
        ["regole", [
          "Saper tenere il registro di stazione è materia d'esame (Allegato 26, sub allegato D).",
          "Sull'**obbligo** di tenerlo le fonti non dicono la stessa cosa: la rubrica legale dell'ARI ritiene che ci sia ancora (cita l'art. 215, comma 2, del Codice, che punisce chi non lo tiene), mentre l'Allegato 26 del 2021 non lo ripete. Nel dubbio il registro si tiene sempre, e se ne fa la copia."
        ]]
      ]}
    ],
    fonti: [
      {...FONTE_EOP, t: FONTE_EOP.t + ", capitoli 9-13 e 19.3"},
      FONTE_RRLAB,
      FONTE_MANUALE,
      FONTE_CODICE,
      FONTE_ALL26,
      {t: "ARI, rubrica Radiogiurisprudenza, «Il log di stazione… obbligo o verità?»", u: "https://www.ari.it/radiogiurisprudenza/8074-il-log-di-stazione-obbligo-o-verita.html"}
    ]
  },

  // =====================================================================================
  {
    id: "rapporto-ascolto",
    icona: "busta",
    titolo: "Come si fa un rapporto d'ascolto",
    breve: "Che cosa annotare, il SINPO, la lettera per chiedere la QSL.",
    sezioni: [
      {t: "Che cos'è", b: [
        ["p", "Un rapporto d'ascolto dice a una stazione **quando, dove e come** l'hai ricevuta, e prova che l'hai ascoltata davvero. Se i dati tornano con i suoi registri, la stazione può confermare con una **QSL**: una cartolina, una lettera o una e-mail."],
        ["p", "I casi sono due, e il rapporto cambia:"],
        ["punti", [
          "a un'**emittente di radiodiffusione** (onde corte, onde medie): vuole sapere come arriva il segnale e che cosa hai sentito;",
          "a un **radioamatore**: gli basta ritrovare nel suo registro il collegamento che hai ascoltato."
        ]]
      ]},
      {t: "Prima: che cosa si può riferire", b: [
        ["regole", [
          "L'ascolto sulle bande dei radioamatori è **libero** (Codice, art. 134, comma 4). Le emittenti di radiodiffusione trasmettono per il pubblico.",
          "Le comunicazioni che **non sono per te né per il pubblico** (navi, aerei, servizi, telefonate, forze dell'ordine) non si riferiscono a nessuno: né che cosa dicevano, né di averle sentite. Per i radioamatori lo dice l'Allegato 26, art. 12, comma 8. Niente rapporti, niente fotografie sui social.",
          "Segnali orari, bollettini meteo per i naviganti e radiofari sono emissioni per tutti, e alcune stazioni gradiscono i rapporti: guarda sul loro sito prima di scrivere.",
          "Chi ascolta soltanto può chiedere di essere iscritto nell'**elenco degli SWL** e ricevere una sigla (lettera I, numero, provincia) con una domanda in bollo al Ministero (Allegato 26, art. 8 e sub allegato H). Non è obbligatorio per ascoltare. Chi ha già il nominativo firma con quello."
        ]]
      ]},
      {t: "1. Mentre ascolti: che cosa annotare", b: [
        ["passi", [
          "**Data e ora UTC** di inizio e di fine. Ascolta almeno 15-20 minuti.",
          "**Frequenza in kHz**, letta sul ricevitore; il **modo** (AM, USB…); la lingua.",
          "**Chi è:** l'annuncio di identificazione così come l'hai sentito, il segnale d'intervallo.",
          "**Che cosa hai sentito, con l'ora:** titolo del programma, nomi di chi parla, notizie, brani musicali, annunci. È la prova dell'ascolto.",
          "**Come arrivava:** le cinque cifre del SINPO; se c'era un'altra stazione che disturbava, quale e su che frequenza.",
          "**Con che cosa:** ricevitore, antenna, luogo d'ascolto."
        ]],
        ["app", "Nel registro: Log di stazione › Ascolti › «Nuovo ascolto». Quello che hai sentito va nelle Note, con gli orari.", {vai: "log", etichetta: "Apri il Log di stazione"}]
      ]},
      {t: "2. Il codice SINPO", b: [
        ["p", "Cinque cifre da 1 a 5, una per lettera. È il codice della Raccomandazione ITU-R SM.1135."],
        ["tabella", {testa: ["", "S segnale", "I · N · P disturbo", "O giudizio"], righe: [
          ["5", "eccellente", "nessuno", "eccellente"],
          ["4", "buono", "lieve", "buono"],
          ["3", "discreto", "moderato", "discreto"],
          ["2", "scarso", "forte", "scarso"],
          ["1", "appena udibile", "estremo", "inutilizzabile"]
        ]}],
        ["punti", [
          "**I** è l'interferenza di altre stazioni. **N** è il rumore (scariche, disturbi elettrici). **P** sono i disturbi di propagazione, cioè l'evanescenza.",
          "Attenzione al verso: per I, N e P il **5 vuol dire «nessun disturbo»**.",
          "**O** è il giudizio su quanto era comodo l'ascolto. **Non conviene fare la media** delle altre cifre: un segnale debole ma pulito può valere 4; un segnale fortissimo con una forte interferenza non più di 3.",
          "Sii sincero: un rapporto di soli 5 non è credibile, e la stazione lo confronta con gli altri che riceve.",
          "Si scrive con le cifre attaccate: «SINPO 34333».",
          "Alcune emittenti, e il modulo dell'AIR, usano il **SINFO**: al posto di P c'è F, la frequenza dell'evanescenza. Il **SIO** è la versione breve, con tre cifre."
        ]],
        ["app", "Nel modulo dell'ascolto il SINPO si compone toccando le cifre; la tabella completa è in Codici › SINPO.", {vai: "codici", etichetta: "Apri Codici"}]
      ]},
      {t: "3. Rapporto a un'emittente", b: [
        ["punti", [
          "**A chi:** alla redazione della lingua che hai ascoltato (redazione italiana, English Section), non al direttore. L'indirizzo o la e-mail per i rapporti sono sul sito dell'emittente.",
          "**In che lingua:** quella della trasmissione, oppure inglese. Un inglese incerto va benissimo: il SINPO non ha bisogno di traduzione.",
          "**La data con il mese in lettere** («21 December 2026»): negli Stati Uniti 03/04 si legge 4 marzo, da noi 3 aprile.",
          "**L'ora sempre in UTC**, la frequenza in kHz.",
          "**I dettagli del programma** precisi ma brevi. «Notiziario» o «musica» non provano niente; un titolo, un nome e un orario sì.",
          "Un **commento sincero** sul programma è gradito. Niente elogi esagerati, e niente consigli tecnici del tipo «aumentate la potenza».",
          "**I tuoi dati** (nome, indirizzo, e-mail) nella lettera, non solo sulla busta.",
          "**La QSL si chiede con garbo:** «se i dati coincidono con i vostri registri, gradirei una vostra conferma».",
          "Se alleghi una breve registrazione, dillo. Alle stazioni piccole, per posta, unisci l'affrancatura per la risposta."
        ]],
        ["modello", {titolo: "Modello in italiano", testo:
`Spett. [nome dell'emittente], redazione italiana,
ho il piacere di inviarvi il mio rapporto d'ascolto.

Data: [giorno, mese in lettere, anno]
Ora: dalle [inizio] alle [fine] UTC
Frequenza: [kHz] kHz
Modo: [AM, USB…]
SINPO: [cinque cifre]

Che cosa ho ascoltato:
[ora] - [titolo, nomi, notizie, brani]
[ora] - […]

Ricevitore: [modello]
Antenna: [tipo]
Luogo d'ascolto: [paese, provincia, Italia]

Se questi dati coincidono con i vostri registri, vi sarei grato di una conferma (cartolina QSL o e-mail).
Grazie e cordiali saluti,
[nome e cognome]
[indirizzo, e-mail]`}],
        ["modello", {titolo: "Modello in inglese", testo:
`Dear Sir or Madam,
I am pleased to send you a reception report on your transmission.

Date: [day, month in letters, year]
Time: [start] to [end] UTC
Frequency: [kHz] kHz
Mode: [AM, USB…]
SINPO: [five digits]

Programme details:
[time] - [title, names, news, music]
[time] - […]

Receiver: [model]
Antenna: [type]
Location: [town, province, Italy]

If this report agrees with your station log, I would be grateful for a QSL card or an e-mail confirming it.
Thank you and best regards,
[name and surname]
[address, e-mail]`}],
        ["app", "L'app scrive la lettera da sola con i dati dell'ascolto: apri un ascolto del registro e tocca «Prepara il rapporto d'ascolto». Poi la controlli, la copi o la condividi.", {vai: "log", etichetta: "Apri il Log di stazione"}]
      ]},
      {t: "4. Rapporto a un radioamatore", b: [
        ["p", "Non serve trascrivere che cosa si dicevano. Servono i dati con cui il radioamatore ritrova quel collegamento nel suo registro:"],
        ["tabella", {testa: ["Dato", "Esempio"], righe: [
          ["Data e ora UTC", "21 dicembre 2026, 20:55"],
          ["Frequenza o banda", "7120 kHz (40 m)"],
          ["Modo", "LSB"],
          ["Stazione ascoltata", "IK1YYY"],
          ["In QSO con", "il nominativo del suo corrispondente"],
          ["Rapporto", "RS 5 7 (in CW: RST 579)"]
        ]}],
        ["punti", [
          "**Il nominativo del corrispondente è indispensabile:** senza, chi riceve il rapporto non può verificarlo.",
          "Aggiungi ricevitore, antenna, località e locatore, e firma con la tua sigla SWL o con il tuo nominativo.",
          "Si manda per posta, o tramite il servizio QSL di un'associazione. Come preferisce riceverle lo dice di solito il radioamatore stesso, per esempio sulla sua pagina di QRZ.com."
        ]]
      ]},
      {t: "Errori da evitare", b: [
        ["punti", [
          "L'ora locale al posto dell'UTC; la data scritta in modo ambiguo.",
          "Frequenza, ora o data sbagliate: il rapporto non si può confermare.",
          "Tutti 5 nel SINPO.",
          "Dettagli generici («programma musicale»).",
          "La lettera senza nome e indirizzo del mittente.",
          "Riferire comunicazioni che non erano per il pubblico."
        ]]
      ]}
    ],
    fonti: [
      {t: "AIR - Associazione Italiana Radioascolto, modulo «Rapporto d'ascolto» e guida «Cos'è una QSL?» (Radio Lab, cartella RR 2.0 Radioascolto: rapporto AIR italiano.pdf, Rapporto Ascolto AIR Italiano.docx)", u: "http://www.air-radio.it"},
      {t: "ITU-R, Raccomandazione SM.1135 «SINPO and SINPFEMO codes»", u: "https://www.itu.int/dms_pubrec/itu-r/rec/sm/R-REC-SM.1135-0-199510-I!!PDF-E.pdf"},
      FONTE_CODICE,
      FONTE_ALL26,
      {t: "ARI, «Contest e SWL»: i dati di un ascolto devono comprendere il nominativo della stazione corrispondente", u: "https://www.qsl.net/contest_ari/SWL.html"},
      {t: "Radio Society of Sri Lanka, «How to send an SWL report to a radio amateur station»", u: "https://rssl.lk/?p=5820"},
      {t: "Medium Wave Circle, «Reception Reports»", u: "https://mwcircle.org/8-reception-reports/"},
      {t: "VK5PAS, «Reception report tips»", u: "https://vk5pas.com/reception-report-tips.html"}
    ]
  },

  // =====================================================================================
  {
    id: "qso-cw",
    icona: "cw",
    titolo: "Il QSO in CW",
    breve: "Lo schema fisso del collegamento in telegrafia, con le sigle da battere.",
    sezioni: [
      {t: "Che cos'è", b: [
        ["p", "In telegrafia il QSO segue uno **schema fisso fatto di sigle**: per questo due operatori che non hanno una lingua in comune si capiscono. Qui c'è il QSO «tipo»: si impara a memoria, poi si allunga."],
        ["app", "Ogni riga in Morse di questa guida ha il bottone «in Morse»: la porta in CW › Esercizi › Dal testo al Morse, dove la ascolti e la batti.", {vai: "cw", etichetta: "Apri CW"}],
        ["regole", [
          "Valgono le regole della fonia: per trasmettere servono patente, autorizzazione e nominativo; il nominativo va all'inizio, alla fine e ogni dieci minuti (Allegato 26, art. 12, comma 6).",
          "In telegrafia sono ammessi il codice Morse, il codice Q e le abbreviazioni internazionali (art. 12, comma 5).",
          "Con l'app ci si allena **senza trasmettere**: il telefono suona dal suo altoparlante."
        ]]
      ]},
      {t: "Prima di cominciare", b: [
        ["punti", [
          "**Impara a ricevere prima che a trasmettere**, e ascolta molti QSO veri.",
          "**Non trasmettere più veloce di quanto sai ricevere:** chi ti risponde si regola sulla tua velocità. E tu rispondi alla velocità di chi chiama, o più piano.",
          "**Stacca bene** le lettere e le parole: è la prima cosa che rende leggibile una mano.",
          "Trasmetti **sulla stessa frequenza** di chi chiami."
        ]]
      ]},
      {t: "I segni di procedura", b: [
        ["tabella", {testa: ["Segno", "Vuol dire"], righe: [
          ["K", "Passo: invito a trasmettere. Può rispondere chiunque."],
          ["KN", "Passo solo alla stazione con cui sto parlando."],
          ["AR", "Fine del messaggio."],
          ["SK", "Fine del collegamento."],
          ["BT  (=)", "Stacco fra un argomento e l'altro."],
          ["BK", "Interruzione: passo e ascolto subito."],
          ["AS", "Aspetta un momento."],
          ["8 punti", "Errore: ripeto la parola."],
          ["CL", "Chiudo la stazione."]
        ]}],
        ["p", "KN, AR, SK, BT, AS si battono **senza pausa** fra le due lettere, come un segno solo. Nell'app si scrivono fra < e >: <KN>, <AR>, <SK>."]
      ]},
      {t: "1. La frequenza è libera?", b: [
        ["cw", [["QRL? DE {MIO}", "La frequenza è occupata? Da {MIO}."]]],
        ["punti", [
          "Ascolta, e chiedilo **una seconda volta**.",
          "Se senti rispondere **QRL** (occupata), o qualunque segnale, cambia frequenza."
        ]]
      ]},
      {t: "2. Chiamata generale", b: [
        ["cw", [["CQ CQ CQ DE {MIO} {MIO} {MIO} K", "Chiamata generale da {MIO}. Passo."]]],
        ["punti", [
          "Tre CQ, DE, il nominativo due o tre volte, K. Poi ascolta; se nessuno risponde, richiama.",
          "L'edizione attuale della guida IARU chiude il CQ con **K**; chi ha imparato prima lo chiude con **AR**. In aria le sentirai tutte e due."
        ]]
      ]},
      {t: "3. Rispondere a una chiamata", b: [
        ["cw", [["IK1YYY DE {MIO} <KN>", "IK1YYY da {MIO}. Passo solo a te."]]],
        ["punti", [
          "Il tuo nominativo una volta, due se il segnale è debole. Alla velocità di chi chiama, o più piano.",
          "Se ha copiato male il tuo nominativo, correggilo al passaggio dopo."
        ]]
      ]},
      {t: "4. Il QSO tipo", b: [
        ["p", "IK1YYY ha fatto CQ, tu gli hai risposto. Il segno = stacca un argomento dall'altro."],
        ["cw", [
          ["{MIO} DE IK1YYY = GM TNX FER CALL = UR RST 579 579 = NAME PAOLO PAOLO = QTH SAVONA SAVONA = HW? {MIO} DE IK1YYY <KN>",
            "Buongiorno, grazie della chiamata. Il tuo rapporto è 579. Il mio nome è Paolo, il QTH è Savona. Come mi ricevi? Passo a te.", "LUI"],
          ["IK1YYY DE {MIO} = GM DR PAOLO TNX FER RPRT = UR RST 569 569 = NAME {NOME_CW} {NOME_CW} = QTH {QTH_CW} {QTH_CW} = HW? IK1YYY DE {MIO} <KN>",
            "Buongiorno caro Paolo, grazie del rapporto. Il tuo è 569. Il mio nome è {NOME}, il QTH è {QTH}. Come mi ricevi? Passo a te.", "TU"],
          ["{MIO} DE IK1YYY = R TNX {NOME_CW} = RIG 50W ANT DIPOLE = WX SUNNY 12C = {MIO} DE IK1YYY <KN>",
            "Ricevuto, grazie {NOME}. Apparato da 50 watt, antenna a dipolo. Qui c'è il sole, 12 gradi. Passo a te.", "LUI"],
          ["IK1YYY DE {MIO} = R FB PAOLO = RIG 5W ANT VERTICAL = WX CLOUDY 8C = TNX FER QSO = 73 ES HPE CUAGN = IK1YYY DE {MIO} <SK>",
            "Ricevuto, ottimo Paolo. Qui 5 watt e antenna verticale; nuvoloso, 8 gradi. Grazie del QSO, 73 e spero di risentirti. Fine del collegamento.", "TU"],
          ["{MIO} DE IK1YYY = TNX FER QSO {NOME_CW} = 73 CUL = {MIO} DE IK1YYY <SK>",
            "Grazie del QSO {NOME}, 73 e a risentirci. Fine del collegamento.", "LUI"]
        ]],
        ["punti", [
          "Nome e QTH si battono **due volte**; il rapporto anche.",
          "**RPRT** è il rapporto, **DR** «caro», **R** «ricevuto», **FB** «ottimo», **ES** «e», **HW?** «come mi ricevi?».",
          "Il secondo scambio (apparato, antenna, tempo) si può saltare: un QSO con rapporto, nome e QTH è già completo."
        ]],
        ["app", "Tutte le sigle, con il significato, sono in Codici › Sigle.", {vai: "codici", etichetta: "Apri Codici"}]
      ]},
      {t: "5. Il rapporto RST", b: [
        ["tabella", {testa: ["", "Che cosa misura", "Scala"], righe: [
          ["R", "Comprensibilità", "da 1 a 5"],
          ["S", "Forza del segnale", "da 1 a 9"],
          ["T", "Nota: quanto è pulito il tono", "da 1 a 9 (9 = nota pura)"]
        ]}],
        ["punti", [
          "Un segnale normale ha T 9: una T più bassa avvisa l'altro che il suo trasmettitore ha un difetto.",
          "Dai un rapporto vero: 599 a tutti non aiuta nessuno.",
          "Nelle gare sentirai **5NN**: la N sta per 9, per fare prima. È uno scambio di gara, non un rapporto."
        ]]
      ]},
      {t: "6. Se non capisci", b: [
        ["cw", [
          ["AGN", "Ripeti. Va bene anche il solo punto interrogativo."],
          ["PSE RPT NAME", "Per favore ripeti il nome."],
          ["PSE QRS", "Per favore trasmetti più piano."],
          ["QRZ? DE {MIO}", "Chi mi chiama? Solo se qualcuno ti ha chiamato e non hai capito chi."]
        ]],
        ["p", "**Se sbagli a battere:** otto punti di fila, poi ripeti la parola giusta. Nell'app gli otto punti si scrivono <HH>."]
      ]},
      {t: "7. Chiudere", b: [
        ["cw", [
          ["QRU?", "Hai altro per me? È il modo gentile per avviarsi ai saluti."],
          ["TNX FER QSO = 73 = IK1YYY DE {MIO} <SK>", "Grazie del QSO, 73. Fine del collegamento."],
          ["IK1YYY DE {MIO} <SK> CL", "Come sopra, e chiudo la stazione."]
        ]],
        ["p", "Per consuetudine la frequenza resta a chi ha fatto il CQ: chi ha risposto si sposta."]
      ]},
      {t: "Errori da evitare", b: [
        ["punti", [
          "Trasmettere più veloce di quanto sai ricevere.",
          "Chiamare senza avere chiesto QRL?.",
          "CQ interminabili, con il nominativo ripetuto dieci volte.",
          "QRZ? al posto del CQ.",
          "Lettere attaccate una all'altra.",
          "Rispondere a 20 parole al minuto a chi chiama a 10."
        ]]
      ]},
      {t: "Sicurezza", b: [
        ["sicurezza", [
          "**SOS** è un segnale di soccorso: non si trasmette mai per prova (Allegato 26, art. 12, comma 7). Se lo provi nell'app, tieni il telefono lontano da un trasmettitore acceso.",
          "In barca il soccorso passa dal VHF nautico e dalle dotazioni di sicurezza, non dalla telegrafia dei radioamatori."
        ]]
      ]},
      {t: "Come allenarsi nell'app", b: [
        ["passi", [
          "Tocca «in Morse» su una riga del QSO tipo: si apre «Dal testo al Morse» con la frase pronta.",
          "Con «Suona» la ascolti alla velocità che scegli; poi la batti sul tasto della radio, o in «Batti il tasto».",
          "Con CW › Esercizi › Ascolto alleni la ricezione, lettera dopo lettera.",
          "Con CW › Decodifica, la radio accesa su un QSO vero, confronti quello che capisci con quello che legge l'app."
        ]]
      ]}
    ],
    fonti: [
      {...FONTE_EOP, t: FONTE_EOP.t + ", capitoli 10, 12 e 13"},
      {t: "Giacomo I4CQO, «Manuale operativo per il servizio dei radioamatori. Procedure di trasmissione», 2ª edizione (2015), capitolo «Procedure del traffico amatoriale» (in attesa di collocazione nella Biblioteca Radio)"},
      {t: "ARI, «Etica e procedure operative per il radioamatore» (traduzione italiana della 3ª edizione), capitolo II.9", u: "https://www.arigenova.it/mix/manuale%20operativo.pdf"},
      FONTE_ALL26
    ]
  }
];

// ---------- segnaposto ----------
const SENZA_ACCENTI = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const NOMI_NUMERI = ["Zero", "Uno", "Due", "Tre", "Quattro", "Cinque", "Sei", "Sette", "Otto", "Nove"];

// Nominativo con l'alfabeto fonetico internazionale; le cifre in italiano, come si dicono fra stazioni italiane.
export function fonetico(nominativo) {
  const tavola = Object.fromEntries(ALFABETO.map(([l, parola]) => [l, parola]));
  return [...String(nominativo ?? "").toUpperCase()].map(c => tavola[c] || (NUMERI.some(([n]) => n === c) ? NOMI_NUMERI[+c] : c === "/" ? "barra" : c)).join(" ");
}

// I valori dei segnaposto, dai dati di Stazione (con ripieghi se la stazione non è ancora compilata).
export function valori(stazione = {}) {
  const mio = String(stazione.nominativo || "IU1XJQ").toUpperCase().trim();
  const nome = String(stazione.operatore || "").trim().split(/\s+/)[0] || "Mario";
  const qth = String(stazione.qth || "").split("—")[0].replace(/\(.*?\)/g, "").trim() || "Alba";
  const perMorse = s => SENZA_ACCENTI(s).toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  return {MIO: mio, MIO_F: fonetico(mio), NOME: nome, QTH: qth, NOME_CW: perMorse(nome), QTH_CW: perMorse(qth)};
}
export const riempi = (testo, v) => String(testo).replace(/\{(\w+)\}/g, (tutto, k) => v[k] ?? tutto);

export const guida = id => GUIDE.find(g => g.id === id);
