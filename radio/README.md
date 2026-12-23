# RR Radio · Round Robin Labs

Decodifica dei segnali radio a bordo, senza internet, per Round Robin A.S.D.
Il telefono ascolta l'audio della radio (microfono appoggiato all'altoparlante o cavo dalla cuffia); nessun dato esce dal telefono.

Indirizzo: https://velaroundrobin-maker.github.io/rr-regatta/radio/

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
