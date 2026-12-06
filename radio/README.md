# RR Radio · Round Robin Labs

Decodifica dei segnali radio a bordo, senza internet, per Round Robin A.S.D.
Il telefono ascolta l'audio della radio (microfono appoggiato all'altoparlante o cavo dalla cuffia); nessun dato esce dal telefono.

Indirizzo: https://velaroundrobin-maker.github.io/rr-regatta/radio/

## Versione 0.1

- **CW · Ricevi**: tono trovato da solo (300-1.200 Hz) o scelto toccando la cascata; velocità che si adatta da sola (5-50 ppm) alla mano di chi trasmette, anche irregolare; pause giudicate rispetto a quelle di chi trasmette; lettere spezzate da un'esitazione riunite; · per le lettere non riconosciute; soglia regolabile contro il rumore.
- **CW · Trasmetti**: si scrive o si detta il messaggio (accenti tolti), messaggi pronti (chiamata, posizione GPS, tutto bene, richiamo tra un'ora, fine), nominativi, ripetizione due volte; GUIDA (suono, lampada e vibrazione al ritmo giusto) o una LETTERA alla volta, da battere a mano.
- **CW · Esercizio**: «Batti il tasto» (tasto sullo schermo o barra spaziatrice, l'app legge e confronta con la frase) e «Ascolto» col metodo Koch.
- **RTTY**: Baudot ITA2, 45,45/50/75/100 baud, spostamento 170/425/450/850 Hz, centro, velocità e verso dei toni trovati da soli; stazioni DWD di prova.
- Registrazione dell'audio in WAV e decodifica di una registrazione.
- Funziona senza internet dopo la prima apertura (service worker).

Prove: `node --test radio/test/*.test.mjs` (segnali simulati con rumore, mano irregolare, cambi di velocità, solo rumore).
