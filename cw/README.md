# Corso CW · Round Robin Labs™

App a parte per imparare il CW a orecchio, gratuita, in italiano, senza internet dopo la prima apertura.
Indirizzo: https://velaroundrobin-maker.github.io/rr-regatta/cw/

## Versione 0.8.2 (31/12/2026): niente scrittura a mano
Regola del Presidente: la lettera si tocca (oppure si dice); la scrittura col dito in stampatello è tolta da tutte le schermate. I moduli `scrittura.mjs` e `scrittura-pesi.mjs` restano nel deposito ma non sono più usati: da togliere alla prossima pulizia.

## Versione 0.8.1 (31/12/2026): testi riscritti
Regola del Presidente: l'app andrà in giro, quindi testi seri. Frasi intere, che dicono subito di che cosa si parla; niente battute, niente paragoni non spiegati, niente dietro le quinte (come è fatta l'app, che cosa si è tolto dal libro).

- Riscritti da capo letture (67 voci), lezioni (consigli, storie, chicche), note degli esercizi, messaggi delle schermate.
- In «Per cominciare» e nelle fonti la frase dettata dal Presidente: «Per questa applicazione ci siamo ispirati al famoso Manuale di radiotelegrafia di Carlo Amorati, che ha formato generazioni di telegrafisti.»
- «In aria» diventa «Operare in radio». Una prova automatica controlla le frasi vietate.

## Versione 0.8.0 (31/12/2026): il corso sul manuale di Amorati
Riferimento: Carlo Amorati I4ALU, Manuale di radiotelegrafia e di tecnica operativa. Dal libro si prendono metodo, ordine e fatti; testi riscritti, disegni rifatti, gruppi stampati non copiati.

- Lezioni nell'ordine del manuale: AN RV CF DZ LS EI TM OJ KW XB YU GP QH 12 34 56 78 90 ?/. I progressi delle versioni prima si convertono lettera per lettera (`dati: 5`).
- Esercizi del libro (`js/manuale.mjs`): 1-72 con i suoi numeri, le sue lettere e il suo ordine; i gruppi li compone l'app a ogni prova. Riscaldamento della mano prima di battere.
- Letture (`js/letture.mjs`, disegni in `js/disegni.mjs`): per cominciare, come si studia, tasto, in aria, propagazione, bande, DX e diplomi, storia.
- QSO simulato in due modi: breve, oppure con due chiacchiere (potenza, antenna, tempo).
- Le lettere si vedono anche cantate, «ti-tà». Le dodici sigle Q indispensabili sono a parte.
- Nota: 500, 600, 700, 800 Hz a portata di dito, 700 già impostato, regolazione fine da 300 a 1000, nota pura o morbida.
- Presidente, 31/12: niente gare in tutta l'app (lo controlla una prova); tolto «Uno dopo l'altro»; niente roba inutile.

## Versione 0.7.0 (28/12/2026): linee guida e lampi
Il Presidente: «vai a vedere in internet le linee guida per dispositivi come la app che hai fatto. Di sera con le luci spente tutti quei lampi sono un poco fastidiosi».

Linee guida confrontate: WCAG 2.2 (W3C), Core app quality (Android), Human Interface Guidelines (Apple), Dark theme (Material), modo notte degli strumenti di bordo (Raymarine, Garmin).

- **Lampi (WCAG 2.3.1)**: il tasto premuto passava dal nero al bianco, molte volte al secondo, su circa 65.000 punti; la soglia per chi è fotosensibile è 21.824 e tre volte al secondo. **Era un difetto.** Ora si scurisce appena: `test/corso.test.mjs` lo controlla. Via anche il lampo del telefono al tocco, il pulsante rosso che andava e veniva negli esercizi e i tasti che si spegnevano a ogni risposta.
- **Sera** (tasto in alto a destra: Automatico, Giorno, Sera): niente bianco, colori bruni e bassi. In automatico dalle 20 alle 7. Luminosità media dello schermo circa un terzo di prima.
- **Giorno**: grigio scuro al posto del nero, bianco e colori smorzati; pulsanti rosso #c40000 (scritta bianca 6:1, prima 4:1).
- **Bersagli** da toccare di almeno 48 punti. **Non solo il colore**: segno di spunta o croce nelle caselle, punto pieno o mezzo nelle lezioni. **Lettore di schermo**: titoli, nomi dei pulsanti, esiti letti da soli.
- Cursori disegnati dall'app (quelli del telefono hanno la barra bianca), icona adatta ad Android, rotazione dello schermo permessa, avvertenza che la voce la riconosce il servizio del telefono.
- Controllo automatico axe-core: nessun errore su sedici schermate, di giorno e di sera.

## Versione 0.6.0 (28/12/2026): toni e velocità reali, ripasso delle lettere più sbagliate
Il Presidente: «quando schiaccio il bottone del mio tasto sia tra i toni effettivamente usati»; «quando faccio un ripasso di farmi ripassare tra le altre le lettere che sbaglio di più, sia a sentirle che a scriverle»; «la velocità e il tono devo poterla modificare, ma tu mi suggerirai quelle che si usano veramente».

- **Un tono solo**, come nelle radio vere, dove la stessa regolazione vale per il segnale ricevuto e per il proprio tasto: il tasto suona alla stessa altezza e allo stesso volume dell'ascolto (prima era a 600 Hz e metà volume, l'ascolto a 700). Misurato in Chrome a 500, 700 e 850 Hz.
- **Valori reali** (`js/valori.mjs`, con le fonti): si cambia tutto, ma sotto ogni cursore c'è scritto se quel valore si usa davvero; «Valori consigliati» riporta a 20 ppm, 700 Hz, mano a 10 ppm. Il tono va da 400 a 900 Hz.
- **Ripasso** (pagina iniziale): tre parti, Lettere, Ascolta, Scrivi. In ogni serie circa tre lettere su cinque sono fra le più sbagliate, le altre in mezzo; se di solito si scambia una lettera con un'altra torna anche quella (`js/deboli.mjs`). L'ascolto (`S.car`) e la scrittura (`S.bat`) si contano a parte; gli errori recenti pesano di più.
- Anche nelle lezioni e in Allenamento libero le lettere sbagliate escono più spesso. Nei Progressi ci sono le due tabelle.

## Versione 0.5.0 (27/12/2026): due segni per lezione, ascolto e scrittura
Il Presidente: «ci sono dei piccoli bug, è complicata, bisogna fare anche esercizi di scrittura; non devi mai introdurre più di 2 lettere o simboli o numeri per lezione; in ogni lezione ci deve essere una parte di ascolto e riconoscimento come di scrittura»; e «la possibilità di saltare alla parte successiva o tornare indietro e rifare la precedente».

- **REGOLA DEL PRESIDENTE: mai più di due segni nuovi per lezione.** Le lezioni sono 19, da due segni (`nuovi` in `js/lezioni.mjs`); `test/corso.test.mjs` fa fallire le prove se una ne ha tre. Vale anche per le sigle: due nuove per giro (`giroDi` in `js/ripasso.mjs`).
- **Ogni lezione ha sempre le stesse quattro parti**: Leggi, Segni, Ascolta, Scrivi. In basso, sempre in vista, la parte prima e quella dopo; in alto le quattro parti da toccare. Si può saltare, tornare indietro, rifare. Il punto a cui si è arrivati resta (`S.ultima`).
- **Ascolta** (riconoscimento): i due segni nuovi, poi in mezzo a tutti gli altri, alla fine una parola o una sigla con il suo significato. Si risponde col dito in stampatello, a voce o con i tasti.
- **Scrivi** (scrittura in Morse, `esTasto`): si vede la lettera e la si batte. Prima serie con punti e linee in vista, poi a memoria. Il punto diventa linea sotto gli occhi mentre si tiene giù. Se è sbagliata l'app dice che cosa si è battuto e la si rifà; conta il primo tentativo. `leggiLettera` in `js/mano.mjs` impara la velocità della mano (`S.punto`).
- **Meno voci**: pagina iniziale con un pulsante, le lezioni e tre righe; Allenamento libero da sette voci a cinque, con la scelta dei caratteri (prima era bloccato su quelli delle lezioni superate). Velocità, tono e volume nel tasto in alto a destra.
- **Difetti corretti**: chi andava avanti sotto il 90 % veniva sempre riportato alla lezione vecchia; sui telefoni bassi l'esercizio non stava nello schermo; il foglio spento lasciava scorrere la pagina; senza riconoscimento della voce il ripasso risultava 0 %; nei Progressi mancavano le barre; pulsanti attaccati o evidenziati quello sbagliato in «Ascolta di seguito».
- Chi aveva fatto lezioni nella 0.4 ritrova l'ascolto già segnato (una lezione vecchia = due nuove); la scrittura è da fare.
- Non provato su un telefono vero.

## Versione 0.4.0 (26/12/2026): impostazione rifatta
Il Presidente: «l'app è troppo complessa, non l'abbiamo impostata bene», con la raccolta di corsi e manuali di CW (584 pagine, preparata da RR Radio Lab); e «vorrei anche poter rispondere vocalmente alle lettere, per quando non si può scrivere».

- **Dieci lezioni in linea retta**, quattro caratteri per volta a coppie, come nel corso di IK6PTH (ARI Senigallia): storia, riscaldamento, prima coppia, seconda coppia, ripasso di tutto (90 %), parole vere, chicca. Nessun menu dentro la lezione.
- **Le lettere nuove si mescolano subito alle vecchie**: Koch trovò che studiare gruppi separati e unirli dopo fa dimenticare i primi (N0HFF, cap. 29).
- **Un esercizio solo** (`esercizio` in `js/app.mjs`): senti, rispondi, sai subito. Tre modi: dito, voce, tasti. Le lettere sbagliate tornano nella serie dopo.
- **Voce** (`js/voce.mjs`): nome della lettera, alfabeto radio, città; comandi «ripeti», «non lo so», «basta». Usa il riconoscimento del telefono (Web Speech API, serve internet). Senza permesso o senza rete l'allievo la dice e il telefono dice qual era. Lo schermo resta acceso.
- **Codice Q e sigle**: cinque alla volta, prima quelle da ripassare, poi le nuove nell'ordine in cui servono in un QSO. **Il QSO**: quattro passi da ascoltare, poi il corrispondente; le opzioni stanno in «Cambia come si fa».
- **Il tasto** sta in Allenamento libero: i manuali consigliano di trasmettere quando i suoni sono già sicuri.
- Punti e linee si vedono quando si presenta una lettera e nella correzione, come chiesto dal Presidente; i manuali li sconsigliano, perciò durante l'ascolto non ci sono.
- Diritti: solo N0HFF permette la riproduzione. Dai corsi si prende il metodo e l'ordine delle lettere, non i testi: i gruppi di cinque li genera l'app.
- I progressi delle vecchie sedici lezioni non si convertono; restano impostazioni, sigle imparate e mano.

## Versione 0.3.0 (25/12/2026)
Il Presidente segnala che l'app «ha dei problemi»: ricontrollo completo con tocchi, scrittura di persone vere, processore lento, aggiornamento da versioni vecchie e uso a caso.

- **Lettura dello stampatello rifatta**: il lettore a modelli, provato su lettere scritte da persone vere, ne sbagliava circa una su cinque. Ora `js/scrittura.mjs` usa una piccola rete (256 → 128 → 38, pesi in `js/scrittura-pesi.mjs`, 50 KB, senza internet) allenata su UJI Pen Characters v2 (60 scriventi, CC BY 4.0, credito in Progressi). Su 20 scriventi tenuti fuori dall'allenamento: 26 lettere dall'82 al 92 %; chi scrive in stampatello sta fra 92 e 100 %, gli errori rimasti sono quasi tutti di chi scrive in corsivo. La versione pubblicata è poi allenata su tutti e 60.
- **Lettere a metà**: la rete ha un'uscita «non finita»; se la lettera sembra a metà si aspetta fino a 2,3 volte l'attesa scelta. Attesa di partenza 1 s (era 0,8).
- **La tua mano**: quando si corregge una lettera nella casella, la sua forma resta come esempio (4 per carattere, solo nel telefono).
- **Foglio**: conta un dito solo (il palmo non rompe la lettera), si apre solo quando si deve scrivere, la pagina non scorre, un tocco da solo non diventa una lettera.
- **Suono**: parte solo quando l'audio del telefono è davvero acceso; un soffio impercettibile tiene sveglio l'altoparlante, così il primo punto non si perde; su iPhone suona anche in silenzioso (dove il sistema lo permette).
- **Tasto**: negli esercizi si conosce il testo, quindi `leggiBattuto` prova tutte le velocità (prima una serie di E lente si leggeva T).
- **Vicoli ciechi**: «Ripeti» durante il riascolto di un errore fermava l'esercizio. Nelle domande sulle sigle potevano uscire due risposte uguali.
- **Aggiornamento**: la versione nuova si carica da sola alla pagina iniziale; prima serviva aprire l'app due volte.
- Non provato su un telefono vero.

## Versione 0.2.0 e 0.2.1 (25/12/2026)
Richieste del Presidente: punti e linee accanto alle lettere; serie di cinque scritte col dito in stampatello, con la correzione; esercizi impostati come nei corsi e nelle dispense in rete.

- **Punti e linee** in Suoni nuovi, nelle spiegazioni, nelle correzioni e nella scheda Alfabeto. Durante l'ascolto non si vedono: compaiono con la correzione.
- **Scrivi**: serie di cinque, una lettera alla volta. **Dettato**: gruppi di cinque trasmessi di seguito (ARI, ARI Ancona, IK0YGJ). **Batti**: ogni carattere nuovo cinque volte (CW Academy).
- `js/scrittura.mjs`: lettore di stampatello nel telefono, senza internet e senza dipendenze (direzioni dei tratti su griglia 8 × 8, modelli deformati). O/0, I/1, S/5, Z/2 valgono come la stessa forma. Prima della correzione l'app mostra che cosa ha letto e si può correggere.
- Chi preferisce può tornare alla tastiera.

## Versione 0.1.0 (25/12/2026)
Richiesta del Presidente: un corso vero, con spiegazioni, esercitazioni guidate e libere, simulazioni di QSO, codice Q; velocità e tono sempre modificabili; storia, tecnica e chicche in ogni lezione.

- **Corso**: 16 lezioni. Ognuna: storia o tecnica + chicca, suoni nuovi, riconosci, sigle, ascolta, batti, prova (90 % per superarla). Ordine dei caratteri: CW Academy (CWops).
- **Esercizi liberi**: ascolta, batti, scrivi e ascolta. **Codice Q e sigle**: elenco e ripasso a intervalli. **Simulatore di QSO**: `js/qso.mjs`. **Progressi**: solo nel telefono (`rr-corso-cw`).
- **Regola del Presidente (25/12/2026)**: quando compare un codice, una sigla o un gruppo di lettere che vuol dire qualcosa, si spiega subito (che cosa vuol dire, da dove viene, come si usa). `test/corso.test.mjs` la fa rispettare: una sigla non ancora spiegata fa fallire le prove.
- SOS si spiega ma non entra negli esercizi.
- I motori (Morse, suono, lettura della mano) sono quelli di `../radio/js`: non sono copiati. **Se cambiano, si alza la versione anche qui** (CACHE in `sw.js`), altrimenti i telefoni tengono i vecchi.
- Fonti nell'app, in Progressi. Prove: `node --test test/*.test.mjs`.
