# Corso CW · Round Robin Labs™

App a parte per imparare il CW a orecchio, gratuita, in italiano, senza internet dopo la prima apertura.
Indirizzo: https://velaroundrobin-maker.github.io/rr-regatta/cw/

## Versione 0.1.0 (25/12/2026)
Richiesta del Presidente: un corso vero, con spiegazioni, esercitazioni guidate e libere, simulazioni di QSO, codice Q; velocità e tono sempre modificabili; storia, tecnica e chicche in ogni lezione.

- **Corso**: 16 lezioni. Ognuna: storia o tecnica + chicca, suoni nuovi, riconosci, sigle, ascolta, batti, prova (90 % per superarla). Ordine dei caratteri: CW Academy (CWops).
- **Esercizi liberi**: ascolta, batti, scrivi e ascolta. **Codice Q e sigle**: elenco e ripasso a intervalli. **Simulatore di QSO**: `js/qso.mjs`. **Progressi**: solo nel telefono (`rr-corso-cw`).
- **Regola del Presidente (25/12/2026)**: quando compare un codice, una sigla o un gruppo di lettere che vuol dire qualcosa, si spiega subito (che cosa vuol dire, da dove viene, come si usa). `test/corso.test.mjs` la fa rispettare: una sigla non ancora spiegata fa fallire le prove.
- SOS si spiega ma non entra negli esercizi.
- I motori (Morse, suono, lettura della mano) sono quelli di `../radio/js`: non sono copiati. **Se cambiano, si alza la versione anche qui** (CACHE in `sw.js`), altrimenti i telefoni tengono i vecchi.
- Fonti nell'app, in Progressi. Prove: `node --test test/*.test.mjs`.
