# Corso CW · Round Robin Labs™

App a parte per imparare il CW a orecchio, gratuita, in italiano, senza internet dopo la prima apertura.
Indirizzo: https://velaroundrobin-maker.github.io/rr-regatta/cw/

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
