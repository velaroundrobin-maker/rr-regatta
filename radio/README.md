# RR Radio · Round Robin Labs

Decodifica dei segnali radio a bordo, senza internet, per Round Robin A.S.D.
Il telefono ascolta l'audio della radio (microfono appoggiato all'altoparlante o cavo dalla cuffia); nessun dato esce dal telefono.

Indirizzo: https://velaroundrobin-maker.github.io/rr-regatta/radio/

## Versione 0.5.1, 0.5.2 e 0.5.3 (23/12/2026) — revisione di forma: scritte, icone, moduli

Nessuna funzione nuova: tutta l'app riletta schermata per schermata, guardando come fanno i migliori.

**Scritte e icone (regola per tutto quello che si aggiunge d'ora in poi).**
- Maiuscola solo all'inizio (titoli, mattoncini, schede, bottoni, etichette, caselle): «Log di stazione», «Dal testo al Morse», «Prepara il rapporto d'ascolto». Tutto maiuscolo soltanto le sigle della radio (QSO, CW, RST, SINPO, UTC, ADIF, GPS), i nominativi e il testo in Morse. È la regola di Android/Material 3 e delle linee guida GOV.UK: le frasi tutte maiuscole si leggono peggio.
- I bottoni si chiamano con quello che fanno, in poche parole («Scarica l'Excel», «Esporta ADIF», «Riprendi da Excel», «Usa il GPS», «Nel log»). Nei testi di aiuto e nelle guide i nomi dei bottoni stanno fra «» scritti come nell'app, i percorsi con › (CW › Esercizi › Dal testo al Morse).
- Un solo disegno di icone a tratto (`js/icone.mjs`, SVG, stesso spessore, colore del testo) al posto delle faccine del sistema, che cambiano da telefono a telefono. Restano solo i simboli dei comandi (▶ ■ ● ◀ ⌫ ↻ ⚠).
- `test/stile.test.mjs` fa rispettare la regola: nessuna scritta tutta maiuscola fuori dalle sigle, ogni bottone/titolo/etichetta comincia con la maiuscola, le guide citano i bottoni col nome vero, le icone esistono.

**Più semplice da usare.**
- Testata: nella prima pagina «IU1XJQ · Round Robin Labs™ · versione»; nelle altre il titolo della pagina e sotto «Stazione Ottobre Rosso · IU1XJQ» su una riga sola.
- Moduli del log: prima il nominativo (come nei log migliori, Ham2K PoLo e HAMRS), poi nome, data e ora. Il riquadro della dettatura si apre solo con «QSO a voce»; con «Nuovo QSO» resta un bottone piccolo, «Detta il QSO invece di scriverlo».
- Etichette che spiegano da sole: «RST inviato (come lo ricevi tu)», «RST ricevuto (come ti riceve lui)», «Via (ponte, oppure Simplex)», «⚠ Manca: …», «Ora italiana …».
- Bottoni della stessa riga alti uguali, nessuna scritta che va a capo a metà (anche a 320 px), nessuno scorrimento orizzontale.

**0.5.2.** Tolto l'ultimo «SALVA» gridato (nell'avviso dopo il dettato) e aggiunta la prova che controlla anche avvisi e testi di aiuto.

**0.5.3.** I simboli dei comandi rimasti (▶ ◀ ⚠) si chiedono al telefono in forma di testo (`font-variant-emoji: text`), così non diventano faccine colorate accanto alle icone a tratto. Da controllare sul telefono vero.

**Prove.** 75 prove automatiche (5 nuove sullo stile); in Chrome a 360, 384 e 800 px tutto il giro (registro, dettato, GPS, SINPO, Excel/ADIF, CW, guide, lettera del rapporto) senza errori; ogni schermata fotografata e riguardata.

## Versione 0.5.0 (23/12/2026) — mattoncino GUIDE

- Richiesta del Presidente (23/12): guide dentro l'app, «di modo che uno se non sa può informarsi», scritte solo dopo avere cercato il materiale nel nostro archivio e sulle fonti ufficiali.
- Quinto mattoncino GUIDE, senza internet. Prime tre guide: «Come si fa un QSO in fonia» (in diretta e sul ponte), «Come si fa un rapporto d'ascolto» (che cosa annotare, SINPO, lettera a un'emittente e a un radioamatore, modelli in italiano e in inglese), «Il QSO in CW» (segni di procedura, QSO tipo, RST). In ogni guida tre piani distinti: il testo (tecnica), i riquadri «Regole» (con l'articolo di legge) e «Sicurezza»; in fondo le fonti.
- Gli esempi usano il nominativo, il nome dell'operatore e il QTH presi da STAZIONE (nel repository restano i segnaposto). Il corrispondente IK1YYY è inventato.
- Ogni riga in Morse della guida CW ha «in Morse»: si apre in CW › ESERCIZI › DAL TESTO AL MORSE.
- «❓ Come si fa…» nel modulo del QSO, in quello dell'ascolto e in CW: apre la guida giusta; Indietro riporta dove si era, senza perdere quello che si stava scrivendo.
- ASCOLTI: «✉ PREPARA IL RAPPORTO D'ASCOLTO» scrive la lettera dai dati della voce e di STAZIONE (a un'emittente o a un radioamatore, in italiano o in inglese), con le parti mancanti fra parentesi quadre; Copia e Condividi.
- CODICI › SINPO: le parole di I, N e P allineate alla Raccomandazione ITU-R SM.1135 (disturbo nessuno, lieve, moderato, forte, estremo).
- Fonti: IARU Regione 1, Ethics and Operating Procedures 4ª ed. (2026); Codice delle comunicazioni elettroniche e Allegato 26 (D.M. 1/3/2021); ITU-R SM.1135; dalla Biblioteca Radio del Radio Lab il Manuale d'autodisciplina e di tecniche operative (IW1AXR e altri), il modulo e la guida AIR del rapporto d'ascolto, «Operare in radio» del Radio Lab, «Procedure di trasmissione» di I4CQO.
- 70 prove automatiche (nuove: struttura delle guide, segnaposto, righe in Morse trasmissibili, tabella SINPO coerente con CODICI, lettere del rapporto); prova in Chrome a 360x640, 384x750 e 800x1280.

## Versione 0.4.1 e 0.4.2 (23/12/2026)

- Testi del dettato: i suggerimenti nominano il bottone come appare («Compila i campi dal testo»).
- Posizione non consentita: il messaggio dice dove dare il permesso anche con l'app installata (senza barra dell'indirizzo).
- Guida: «RR 2.0 Guida Stazione Ottobre Rosso 23-12-2026» (Word e PDF) sul Drive in RR 2.0 App Radio e su E:.

## Versione 0.4.0 (23/12/2026) — mattoncini e registro di stazione

- Decisioni del Presidente (23/12): un'unica app per la Stazione Ottobre Rosso, che fa anche da registro di stazione (sostituisce l'app «Registro di stazione» 1.0.0 del Radio Lab). Si apre sempre sui mattoncini: per ora LOG DI STAZIONE, CW (decodifica ed esercizi), CODICI, STAZIONE. RTTY, NAVTEX, meteofax e ponti restano fuori finché non si decide.
- In alto, sempre: dove sei (locatore e località, si cambia toccandolo: GPS, casa o nome del paese) e l'ora UTC. ‹ e il tasto Indietro del telefono tornano indietro.
- LOG DI STAZIONE: QSO e ascolti con le colonne del file Excel del Radio Lab (in fondo: apparato, mio locatore, mia posizione, distanza, azimut). Al primo avvio il registro è vuoto: il log del Radio Lab (8 QSO e 8 ascolti al 21/12/2026) si riprende una volta dal suo Excel con «RIPRENDI IL LOG DA UN EXCEL», che porta anche i dati di stazione e la posizione di casa. Nominativi, nomi e indirizzo restano così fuori dal sito pubblico dell'app. Ora UTC messa da sola, banda dalla frequenza, scelte rapide per ponti, apparati e antenne, RST e SINPO toccando le cifre, «da completare», ricerca. Ogni voce nuova riprende frequenza, modo, ponte, potenza e antenna della precedente.
- QSO A VOCE: si detta (riconoscimento del browser, o microfono della tastiera senza internet) e l'app riempie nominativo (anche con l'alfabeto fonetico internazionale o italiano), nome, QTH, RST inviato e ricevuto, frequenza, ponte o simplex, modo, potenza, antenna, apparato, locatore. Il testo dettato va anche nelle note; si controlla e si salva a mano.
- Locatore: dal GPS (anche senza rete) o da un elenco interno di circa 28.500 località (GeoNames, CC BY 4.0: Italia e Mediterraneo, più i porti delle Isole Ionie); il QTH del corrispondente propone il suo locatore; distanza e azimut calcolati.
- STAZIONE: dati di stazione, apparati e antenne modificabili; copia di sicurezza in Excel (stessi fogli del log del Radio Lab) da scaricare o condividere; ADIF per QRZ ed eQSL; «Riprendi da un Excel» senza doppioni.
- CW: DECODIFICA (con ▶ ASCOLTA, registrazioni e + LOG che porta nel registro l'ultimo nominativo letto) ed ESERCIZI (batti il tasto, ascolto, dal testo al Morse: l'ex «Trasmetti»).
- 62 prove automatiche (nuove: locatore, registro, file Excel e ADIF, dettato; quelle sul log vero leggono il file da RR_PRIVATI e senza di esso sono saltate); prova in Chrome a 360x640, 384x750 e 800x1280.

## Versione 0.3.0 (23/12/2026) — Stazione Ottobre Rosso, scheda CODICI

- L'app diventa l'app della Stazione Ottobre Rosso (IU1XJQ), su decisione del Presidente: nome nella testata, nel titolo e nell'app installata. L'indirizzo resta lo stesso.
- Nuova scheda CODICI, senza internet: codice Q più usato fra radioamatori (32 voci, domanda e risposta), sigle e abbreviazioni di un QSO (65 voci), prosegni (10), RST e SINPO con il significato di ogni cifra e il rapporto composto toccando le cifre, alfabeto fonetico internazionale e italiano con il Morse.
- Ricerca per sigla o per parola italiana («frequenza» → QSY, QRG…; «ripeti» → QSM, AGN…; «simpo» → SINPO). Preferiti in cima. «in Morse» aggiunge la sigla al messaggio di TRASMETTI.
- Prosegni nuovi in trasmissione e in ricezione: <BK>, <KA>, <SN>.

## Versione 0.2.4 (20/12/2026) — provata su QSO veri

- Prove su tre QSO veri registrati in aria (archivio pubblico di IZ4KBW su Google Drive, 18/11/2025): un QSO col paddle a 15 ppm, un QSO a tre stazioni da 15 a 45 ppm, un QSO di un'ora col tasto verticale. I file non sono nel repository; gli strumenti di prova sì, fuori dal repository.
- Colpi di rumore nelle pause: un «segno» molto più corto di un punto, quando la velocità è nota, non si scrive e la pausa continua (prima diventava un punto in più). Così anche i buchi brevissimi dentro un segno.
- Eco della stanza: l'app misura quanto rimbomba il segnale dopo ogni segno (a 10, 20 … 400 ms) e in quel momento tiene la soglia sopra la coda.
- Il filtro dei disturbi non supera più 30 ms: una velocità stimata troppo lenta non può più cancellare i punti veri e bloccarsi.
- Nell'esercizio col tasto sullo schermo ogni tocco conta, anche rapidissimo.
- Punteggio di leggibilità sui QSO veri (lettere in parole italiane o abbreviazioni): dal 57% al 64% medio; il QSO col tasto verticale dal 45% al 61%. Col telefono davanti a un altoparlante, eco media: dal 56% al 62%.
- Nuova prova nel banco: «registrata in stazione», tono pulito con il rumore della banda nelle pause (come nel QSO vero col tasto verticale).

## Versione 0.2.3 (20/12/2026)

- Ricezione dall'altoparlante (video, un'altra radio nella stanza): la soglia non scende mai più di 6 dB sotto il segnale, così la coda dell'eco della stanza non riempie più le pause. Nuove prove: eco corta e mano a 18 ppm, eco lunga con volume automatico e mano a 13 ppm (100% delle lettere).
- Due rivelatori insieme: «radio» (tono fisso, filtro stretto) e «fischio o tono che cambia» (la nota più forte istante per istante fra 300 e 3.000 Hz). In automatico si usa quello della radio; il secondo si sceglie a mano in RICEVI, o entra da solo se il tono sta fuori dalla banda della radio.
- **PROVA COL TELEFONO** in RICEVI: il telefono suona una frase in Morse e la rilegge dal suo microfono, con il risultato.

## Versione 0.2.2 (20/12/2026)

- Esercizio «Batti il tasto»: pulsante **⌫ CANCELLA** (sul computer anche il tasto di cancellazione): toglie la lettera che stai battendo o l'ultima scritta, anche più volte di fila fino a svuotare; quello che si cancella resta cancellato.
- Il confronto con la frase guarda solo le lettere (chi impara fa pause lunghe e gli spazi non contano).
- Pause dentro la lettera e fra lettere riconosciute anche quando ci sono pause molto lunghe fra una prova e l'altra.

## Versione 0.2.1 (20/12/2026)

- Punti e linee sempre staccati (● ▬ ▬): prima due linee vicine sembravano una sola, e M pareva T, O pareva una linea, P pareva R, Q pareva K. L'app leggeva giusto; era sbagliato il disegno.
- Esercizio «Batti il tasto»: sopra il tasto si vedono i segni della lettera mentre la batti e una barra che si riempie nella pausa (piena = lettera chiusa); partenza più paziente (8 ppm, pause fra lettere più lunghe).
- Segni tutti uguali (O, M, S, H): linea se dura più di 0,2 s, punto sotto 0,1 s, in mezzo si confronta con le pause dentro la lettera; punti e linee si separano già con un rapporto di 1,5 (mano principiante).

## Versione 0.2 (19/12/2026) — CW rifatto e provato a tappeto

- **Ricezione CW** riscritta: legge una macchina e una mano umana. Separa da sé punti e linee (anche linee corte 1:2,3 o lunghe 1:4,5, segni pesanti) e le pause dentro la lettera, fra lettere e fra parole (anche le pause allungate degli esercizi, Farnsworth); all'inizio di ogni trasmissione rilegge tutto e corregge; riunisce le lettere spezzate da un'esitazione; ignora le portanti lunghe (sintonia). Il tono si vede 250 ms prima, così il primo segno non si perde. Soglia fra «segnale» e «fondo» che segue l'evanescenza. Tocco sulla cascata = aggancio della stazione più vicina, poi seguita entro ±50 Hz; un'altra stazione più forte non porta via l'aggancio.
- **Banco di prova** (radio/test/scenari-cw.mjs): 21 situazioni, macchina da 5 a 40 ppm, Farnsworth 18/8 e 20/5, mani esperta, media, principiante, lettera per lettera, accelerazioni, segnale a 0 dB su 2,5 kHz, evanescenza di 15 dB, deriva di 60 Hz, un'altra stazione a 150 Hz. Lettere giuste: 100% in 18 casi, 99% con evanescenza e con l'altra stazione, 96% con esitazioni dentro le lettere.
- **Trasmetti**: traduzione in Morse lettera per lettera (●▬), con i caratteri che il Morse non ha segnalati; «Copia il Morse»; due modi per batterlo a mano (A RITMO, LETTERA con avviso di nuova parola) e **SUONA**: il telefono suona il messaggio come una macchina (tono 500-1.000 Hz, attesa per il PTT, tono di prova per regolare il livello), schermo acceso finché suona. Il suono del telefono è stato registrato e riletto dal decodificatore: identico al testo.
- **Esercizio**: «Batti il tasto» con lo stesso interprete della ricezione, «Senti la frase»; «Ascolto» di gruppi Koch o di frasi, a velocità scelta.

## Versione 0.1

- **CW · Ricevi**: tono trovato da solo (300-1.200 Hz) o scelto toccando la cascata; velocità che si adatta da sola (5-50 ppm) alla mano di chi trasmette, anche irregolare; pause giudicate rispetto a quelle di chi trasmette; lettere spezzate da un'esitazione riunite; · per le lettere non riconosciute; soglia regolabile contro il rumore.
- **CW · Trasmetti**: si scrive o si detta il messaggio (accenti tolti), messaggi pronti (chiamata, posizione GPS, tutto bene, richiamo tra un'ora, fine), nominativi, ripetizione due volte; GUIDA (suono, lampada e vibrazione al ritmo giusto) o una LETTERA alla volta, da battere a mano.
- **CW · Esercizio**: «Batti il tasto» (tasto sullo schermo o barra spaziatrice, l'app legge e confronta con la frase) e «Ascolto» col metodo Koch.
- **RTTY**: Baudot ITA2, 45,45/50/75/100 baud, spostamento 170/425/450/850 Hz, centro, velocità e verso dei toni trovati da soli; stazioni DWD di prova.
- Registrazione dell'audio in WAV e decodifica di una registrazione.
- Funziona senza internet dopo la prima apertura (service worker).

Prove: `node --test radio/test/*.test.mjs` (segnali simulati con rumore, mano irregolare, cambi di velocità, solo rumore).
