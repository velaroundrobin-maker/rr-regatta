# Corso CW · Round Robin Labs™

App a parte per imparare il CW a orecchio, gratuita, in italiano, senza internet dopo la prima apertura.
Indirizzo: https://velaroundrobin-maker.github.io/rr-regatta/cw/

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
