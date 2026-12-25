// Corso CW · le sedici lezioni. Ordine dei caratteri: CW Academy (CWops), corso Beginner, ed. 4.7 del 2025.
// Ogni lezione: apertura di storia o tecnica, caratteri nuovi, sigle spiegate, parole italiane, frasi.
export const FONTI = [
  ["Codice Morse internazionale: segni, durate e pause", "ITU-R, raccomandazione M.1677-1", "https://www.itu.int/rec/R-REC-M.1677/"],
  ["Ordine dei caratteri, velocità, durata delle lezioni", "CWops, CW Academy, Beginner Curriculum", "https://cwops.org/wp-content/uploads/2025/02/Beginner-curriculum.htm"],
  ["Ricezione a gruppi di cinque, scritti e incolonnati", "ARI, Corso di Radiotelegrafia", "https://www.ari.it/cw/4531-corso-di-radiotelegrafia.html"],
  ["Gruppi di cinque fin dall'inizio", "ARI Ancona, Educational CW Resources", "https://www.ariancona.it/static/Educational-CW-Resources-Book.pdf"],
  ["Gruppi di cinque con carta e penna", "C. Consoli IK0YGJ, Lo Zen e l'Arte della Radiotelegrafia", "https://www.qsl.net/ik0ygj/enu/ZART_ita_v20100826.pdf"],
  ["Scrivere in stampatello, una lettera dopo ogni suono", "Esercito degli Stati Uniti, istruzioni per imparare il Morse", "https://www.govinfo.gov/content/pkg/GOVPUB-W-824b48e17943859ed2af2b45952379df/html/GOVPUB-W-824b48e17943859ed2af2b45952379df.htm"],
  ["Imparare a orecchio, senza tabelle", "ARRL, Learning Morse Effectively (N7RR)", "https://www.arrl.org/files/file/Morse/Learning%20Morse%20Effectively-Prior-N7RR.pdf"],
  ["Il primo messaggio di Morse, 24 maggio 1844", "Library of Congress", "https://www.loc.gov/item/today-in-history/may-24/"],
  ["Vail e la frequenza delle lettere", "History of Information", "https://www.historyofinformation.com/detail.php?id=471"],
  ["La lettera S attraverso l'Atlantico e i dubbi", "Museo di storia della scienza di Oxford; History of Information", "https://www.mhs.ox.ac.uk/marconi/exhibition/atlanticcrossing.html"],
  ["SOS: 1906, 1908, 1999", "IMO; Wikipedia, SOS", "https://en.wikipedia.org/wiki/SOS"],
  ["Ondina 33 e la Tenda Rossa", "Ministero della Difesa, Informazioni della Difesa 4/2023", "https://www.difesa.it/assets/allegati/32700/19_ondina_33_chiama_tenda_rossa_vincenzo_grienti.pdf"],
  ["Il sistema RST", "QST, ottobre 1934, A. M. Braaten W2BSR", "https://www.worldradiohistory.com/Archive-DX/QST/30s/QST-1934-10.pdf"],
  ["Il bug di Horace Martin", "Wikipedia, Vibroplex", "https://en.wikipedia.org/wiki/Vibroplex"],
  ["Segmenti CW e centri per chi va piano", "IARU Regione 1, piano delle bande HF", "https://www.irts.ie/dnloads/IARU-R1-Bandplan-HF-2020.pdf"],
  ["Fine della prova di telegrafia in Italia", "D.M. 21 luglio 2005", "https://it.vlex.com/vid/adeguamento-normativa-tecnica-radioamatoriale-20735827"],
  ["Il codice Q, 1909 e 1912", "Wikipedia, Q code, con i testi della convenzione di Londra", "https://en.wikipedia.org/wiki/Q_code"],
  ["Philadelphia 1902: la notte e il giorno", "G. Marconi, Proceedings of the Royal Society, vol. 70", "https://www.sowp.org/wp-content/uploads/2019/01/LR-1801301904-Marconi-Propagation-Paper.pdf"],
  ["Farnsworth", "W. G. Pierpont N0HFF, The Art and Skill of Radio-Telegraphy, cap. 31", "https://qsl.net/w5sf/n0hff_morse_article/c31.htm"],
  ["Edison, Dot, Dash e Mina", "Rutgers University, Edison Papers", "https://edison.rutgers.edu/life-of-edison/biographical-essays/menlo-west-orange/grieving-and-recovery"],
  ["Boa di acque sicure, Mo(A)", "Imray, IALA Buoyage System A", "https://www.imray.com/media/cpubjymg/iala_buoyage_system_a.pdf"],
  ["Il tasto dell'Elettra", "Museo del Mare di Trieste", "https://museodelmaretrieste.it/en/civic-maritime-museum-in-trieste/marconi/"],
  ["La mano degli operatori", "Bletchley Park", "https://www.bletchleypark.org.uk/about-y-stations/work-at-the-y-stations/y-stations-interception/"],
  ["La V della vittoria", "Imperial War Museums", "https://www.iwm.org.uk/history/second-world-war/victory/where-does-v-for-victory-come-from"],
  ["Morse su Marte", "NASA/JPL", "https://www.jpl.nasa.gov/news/rover-leaves-tracks-in-morse-code/"],
  ["La chiocciola in Morse", "ITU-R M.1677 (2004); Voice of America", "https://www.voanews.com/a/a-13-a-2004-04-22-42-1-67495127/282534.html"],
  ["Jeremiah Denton", "National Archives, Stati Uniti", "https://www.archives.gov/exhibits/eyewitness/html.php?section=8"],
  ["Gli ultimi messaggi, 1997 e 1999", "Mount Diablo Amateur Radio Club; Wikipedia, Morse code", "https://www.mdarc.org/operating-aids/morse-code"],
  ["Ted McElroy", "The Art and Skill of Radio-Telegraphy, cap. 26", "https://www.qsl.net/ng3p/haminfo/pierpont/c26.htm"],
  ["Origine di 73, 88, CQ, DE, ES", "ARRL, Ham Radio History; Wikipedia, Morse code abbreviations", "https://www.arrl.org/ham-radio-history"]
];
export const NOMI = ["MARIO", "ANNA", "ALBA", "ROMA", "OSTIA", "ALASSIO", "SAVONA", "LOANO", "ITACA"];
export const LEZIONI = [
  {titolo: "I primi quattro suoni", nuovi: ["A", "E", "N", "T"],
   storia: ["Tecnica", "Che cos'è il CW", [
     "CW sta per continuous wave, onda continua. La radio emette un tono puro e l'operatore lo accende e lo spegne con il tasto: è tutto qui. L'informazione sta soltanto nel ritmo.",
     "I segni sono due. Il punto dura un tempo; la linea ne dura tre. Fra un segno e l'altro della stessa lettera passa un tempo, fra due lettere ne passano tre, fra due parole sette.",
     "Punti e linee li vedrai accanto a ogni lettera, per sapere come è fatta. Ma quando ascolti non contarli: ogni lettera è un piccolo suono intero, come una sillaba. Per questo le lettere arrivano subito veloci, con pause lunghe per pensarci."]],
   chicca: ["La boa che dice A", "La boa di acque sicure, a strisce verticali rosse e bianche, di notte può mostrare una luce bianca «Mo(A)»: un lampo breve e uno lungo. È la lettera A in Morse, e la stai imparando adesso."],
   termini: ["ANT"], parole: ["ENTE", "TANTE", "TENTA", "NATANTE", "ANTENNA", "ANTENNE"], frasi: [["TANTE ANTENNE", "tante antenne"], ["ANT", "antenna"]]},
  {titolo: "Le prime cifre", nuovi: ["S", "I", "O", "1", "4"],
   storia: ["Storia", "Washington-Baltimora, 1844", [
     "Il 24 maggio 1844 Samuel Morse trasmise da Washington a Baltimora la frase biblica «What hath God wrought». Dall'altra parte del filo c'era Alfred Vail, il suo socio.",
     "La macchina segnava punti e linee su una striscia di carta. Gli operatori però si accorsero presto che bastava l'orecchio: il rumore dell'apparecchio si capiva da solo, senza guardare la carta.",
     "È il modo in cui stai imparando tu, senza passare dalla carta."]],
   chicca: ["Punto e Linea", "Thomas Edison, che da giovane era telegrafista, chiamava i primi due figli Dot e Dash, Punto e Linea. Chiese a Mina Miller di sposarlo battendo la domanda in Morse sul palmo della mano; lei rispose sì allo stesso modo."],
   termini: ["ES", "EST", "TEST"], parole: ["SONO", "NOTTE", "TESTO", "ANNO", "SITO", "SOSTA", "STATO"], frasi: [["SONO A OSTIA", "sono a Ostia"], ["ANT EST IN SITO", "l'antenna è sul posto"], ["ANT ES TEST", "antenna e contest"]]},
  {titolo: "Chi sono, che cosa sento", nuovi: ["D", "H", "L", "R", "2", "5"],
   storia: ["Storia", "Perché la E è un punto solo", [
     "Le lettere più usate hanno i segni più corti: la E è un punto, la T una linea. Si racconta che Vail abbia contato i caratteri di piombo nelle cassette di una tipografia, per sapere quali lettere servissero di più.",
     "Il codice di allora non era ancora quello di oggi. In Europa lo riordinò Friedrich Gerke nel 1848; da quella versione viene il Morse internazionale che si usa adesso.",
     "La regola pratica resta: le lettere corte sono frequenti e scappano in fretta. Se ne perdi una, lasciala andare e ascolta la prossima."]],
   chicca: ["Gli aerei lo usano ancora", "I radiofari per la navigazione aerea trasmettono di continuo la propria sigla in Morse, di solito tre lettere. Il pilota la ascolta per essere sicuro di avere sintonizzato il radiofaro giusto."],
   termini: ["DE", "R", "RST", "HR", "NIL", "SRI", "HI"], parole: ["RADIO", "ONDA", "ISOLA", "RANDA", "DRITTA", "SINISTRA", "STELLA", "NORD"], frasi: [["RST 555", "il rapporto è 555"], ["SRI NIL HR", "scusa, qui niente"], ["R HI HI", "ricevuto, ah ah"]]},
  {titolo: "Grazie e a risentirci", nuovi: ["C", "U"],
   storia: ["Storia", "La S di Marconi", [
     "Nel 1895 Guglielmo Marconi, a Pontecchio vicino a Bologna, riuscì a mandare segnali senza fili oltre una collina.",
     "Il 12 dicembre 1901, a Terranova, disse di avere sentito tre punti, la lettera S, trasmessi da Poldhu in Cornovaglia: più di tremila chilometri di oceano. L'antenna era sostenuta da un aquilone.",
     "Alcuni storici ne dubitano: potevano essere scariche atmosferiche. Nel febbraio 1902 rifece la prova a bordo della nave Philadelphia, con testimoni: messaggi leggibili fino a circa 2.500 chilometri e la sola S fino a quasi 3.400."]],
   chicca: ["Luci a Sydney da Genova", "Il 26 marzo 1930 Marconi, a bordo del suo panfilo Elettra nel porto di Genova, premette un tasto e accese le luci del municipio di Sydney, in Australia. Quel tasto è conservato al Museo del Mare di Trieste."],
   termini: ["UR", "TU", "CU", "CUL"], parole: ["LUCE", "COSTA", "SCOTTA", "ANCORA", "SCUOLA", "SUONO", "USCITA"], frasi: [["UR RST 555", "il tuo rapporto è 555"], ["TU ES CUL", "grazie e a risentirci"], ["SRI ES TU", "scusa e grazie"]]},
  {titolo: "Come mi ricevi?", nuovi: ["M", "W", "3", "6", "?"],
   storia: ["Tecnica", "Quanto è veloce il CW", [
     "La velocità si misura in parole al minuto. La parola di riferimento è PARIS, che con la pausa finale dura esattamente cinquanta tempi.",
     "In questo corso le velocità sono due: quella delle lettere, che resta alta, e quella complessiva, che si abbassa allungando le pause. Il metodo si chiama Farnsworth, dal radioamatore che lo rese popolare con un corso su disco; altri maestri lo usavano già prima di lui.",
     "Se una lettera ti sembra troppo rapida, non rallentare la lettera: allunga le pause. Tocca in qualsiasi momento la riga della velocità, in alto."]],
   chicca: ["Il telefono che parlava Morse", "Uno dei suoni dei vecchi telefoni Nokia per l'arrivo di un messaggio faceva tre brevi, due lunghi, tre brevi: SMS in Morse. Un altro, più lungo, diceva «connecting people»."],
   termini: ["OM", "HW", "NAME", "MNI"], parole: ["MARE", "TIMONE", "MOTORE", "MAESTRALE", "SCIROCCO", "REMO"], frasi: [["UR RST 556 HW?", "il tuo rapporto è 556, come mi ricevi?"], ["NAME MARIO", "il nome è Mario"], ["MNI TU OM", "tante grazie, amico"]]},
  {titolo: "Grazie per…", nuovi: ["F", "Y", ","],
   storia: ["Tecnica", "Perché il CW arriva dove la voce non arriva", [
     "Un segnale in CW occupa poco spazio: nei piani di banda gli si assegnano 200 hertz, contro i 2.700 di una voce. Tutta la potenza sta in quello spazio stretto.",
     "Chi riceve può usare un filtro stretto e tenere fuori quasi tutto il rumore. Poi c'è l'orecchio: basta capire se il tono c'è o non c'è.",
     "Per questo con pochi watt e una radio semplice si fanno collegamenti che a voce sarebbero impossibili."]],
   chicca: ["La mano si riconosce", "Nella seconda guerra mondiale gli intercettatori britannici riconoscevano i singoli operatori nemici dal modo di battere, che chiamavano «fist», pugno. Dicevano che era personale come la calligrafia. Anche la tua mano avrà un suo carattere."],
   termini: ["FER", "YL"], parole: ["FARO", "FIOCCO", "FLOTTA", "FONDO", "RAFFICA", "TUFFO"], frasi: [["TU FER RST", "grazie per il rapporto"], ["TU YL", "grazie (a una radioamatrice)"], ["TU OM, CUL", "grazie, amico, a risentirci"]]},
  {titolo: "Arriva il codice Q", nuovi: ["G", "P", "Q", "7", "9", "/"],
   storia: ["Storia", "Da dove viene il codice Q", [
     "Intorno al 1909 le Poste britanniche prepararono un elenco di abbreviazioni per le proprie navi e stazioni costiere. Navi e stazioni costiere di Paesi diversi dovevano capirsi senza una lingua comune. La soluzione furono codici di tre lettere che cominciano tutti con Q, uguali per tutti.",
     "Nel 1912, a Londra, quarantacinque di questi codici entrarono nelle regole internazionali, in vigore dal luglio 1913. Da solo afferma, con il punto interrogativo chiede: QTH vuol dire «mi trovo a», QTH? vuol dire «dove ti trovi?».",
     "I radioamatori ne usano una piccola parte, spesso come semplici parole: «un bel QSO», «c'è QRM». Qui ne impari tre; gli altri arrivano nelle lezioni 10, 11 e 12."]],
   chicca: ["La prima domanda", "Il primo codice dell'elenco del 1912 era QRA: «Che nave o stazione costiera è?». La domanda numero uno era già quella di oggi: con chi sto parlando?"],
   termini: ["CQ", "QTH", "QSO", "QSL", "PSE", "AGN", "GM", "GA", "GE", "GN"], parole: ["PORTO", "PRUA", "POPPA", "GOLFO", "ACQUA", "PILOTA"], frasi: [["CQ CQ DE", "chiamata generale da…"], ["PSE QTH AGN", "per favore, ripeti la località"], ["GE OM TU FER QSO", "buonasera amico, grazie del collegamento"], ["QTH ROMA", "sono a Roma"]]},
  {titolo: "Fine del messaggio", nuovi: ["B", "V", "<AR>"],
   storia: ["Storia", "SOS", [
     "Prima di SOS le navi con apparati Marconi chiamavano soccorso con CQD. Nel 1906, a Berlino, la conferenza radiotelegrafica scelse un segnale unico: tre punti, tre linee, tre punti, battuti senza pause. Entrò in vigore il 1º luglio 1908.",
     "Fu scelto perché non si confonde con nient'altro; le frasi come «save our souls» sono venute dopo. Nel 1912 il Titanic usò sia CQD sia SOS.",
     "Dal 1999 le navi usano il sistema GMDSS e il Morse non è più il mezzo ordinario di soccorso in mare. A bordo si chiama con il VHF: canale 16 e tasto DSC."]],
   chicca: ["La V di Beethoven", "Tre brevi e una lunga: la V in Morse ha il ritmo dell'attacco della Quinta sinfonia. Nel 1941 la BBC lo suonava sui timpani prima delle trasmissioni per l'Europa occupata: V come vittoria."],
   termini: ["AR", "FB", "VY", "ABT", "OP", "PWR", "TEMP", "RPT", "SOS"], parole: ["VELA", "BARCA", "BUSSOLA", "BOLINA", "VENTO", "BOMA"], frasi: [["VY FB OM", "molto bene, amico"], ["OP ANNA PWR 5W", "operatore Anna, potenza 5 watt"], ["TEMP ABT 15", "temperatura circa 15 gradi"], ["PSE RPT QTH <AR>", "ripeti la località, per favore, fine messaggio"]]},
  {titolo: "Passo", nuovi: ["J", "K", "0", "8", "<BT>"],
   storia: ["Tecnica", "I tasti", [
     "Il tasto verticale è il più semplice: abbassi e il tono suona. Il ritmo lo fa tutto il polso.",
     "A forza di trasmettere, ai telegrafisti si bloccava il braccio. Nel 1904 Horace Martin brevettò il «bug», un tasto che si muove di lato e fa i punti da solo con un pendolo. Oggi molti usano le palette con un manipolatore elettronico, che fa da solo sia i punti sia le linee.",
     "Con il verticale si impara il ritmo. Regola di sempre: conta la chiarezza, non la velocità."]],
   chicca: ["Morse su Marte", "Le ruote del robot Curiosity lasciano sulla sabbia di Marte le lettere JPL in Morse, la sigla del laboratorio della NASA che l'ha costruito. Non è solo una firma: il robot guarda quei segni per misurare quanta strada ha fatto e se ha slittato."],
   termini: ["K", "TKS", "BT", "88", "/P", "/MM"], parole: ["KAYAK", "JOLLY", "BACKUP", "KETCH", "JOLE"], frasi: [["CQ CQ K", "chiamata generale, passo"], ["UR RST 589 <BT> NAME MARIO", "il tuo rapporto è 589; il nome è Mario"], ["TKS FER QSO OM", "grazie del collegamento, amico"]]},
  {titolo: "Nominativi e saluti", nuovi: ["X", "Z", ".", "<SK>", "<BK>", "<KN>"],
   storia: ["Tecnica", "Come si legge un nominativo", [
     "Ogni stazione ha un nominativo unico al mondo. Le prime lettere dicono il Paese: quelli italiani cominciano per I, per esempio IK, IZ, IU. La Francia usa F, la Germania DL e altre sigle, la Spagna EA, la Grecia SV.",
     "In Italia la cifra indica di solito la zona: 1 Piemonte e Liguria, 2 Lombardia, 5 Toscana, 0 Lazio e Umbria. Le lettere finali distinguono la singola stazione. IU1XJQ è quindi italiana, della zona 1.",
     "In fondo può esserci un'aggiunta: /P per chi è fuori sede, /MM per chi è a bordo in mare. Il nominativo si trasmette spesso due volte: è il dato che non si può sbagliare."]],
   chicca: ["La chiocciola", "Nel 2004 il Morse ha avuto un segno nuovo, il primo da decenni: @. Si battono A e C attaccate, da «at commercial». Serviva per dettare gli indirizzi di posta elettronica."],
   termini: ["73", "TNX", "DX", "WX", "RX", "TX", "RIG", "QRZ", "BK", "KN", "SK"], parole: ["ZAVORRA", "BREZZA", "ZATTERA", "TERRAZZA", "STAZIONE"], frasi: [["CQ CQ DE IU1XJQ K", "chiamata generale da IU1XJQ, passo"], ["TNX FER QSO 73 <SK>", "grazie del collegamento, cordiali saluti, fine"], ["QRZ? DE IU1XJQ", "chi mi chiama? qui è IU1XJQ"], ["WX FB HW? <KN>", "il tempo è ottimo, come mi ricevi? passo solo a te"]]},
  {titolo: "Codice Q: ti sento, non ti sento", nuovi: [],
   storia: ["Storia", "La Tenda Rossa", [
     "Alla fine di maggio del 1928 il dirigibile Italia di Umberto Nobile precipitò sulla banchisa, di ritorno dal Polo Nord. Fra i superstiti c'era il marconista Giuseppe Biagi, con una piccola radio a onde corte: l'Ondina 33.",
     "Biagi chiamò soccorso per giorni senza risposta. Il 3 giugno lo sentì Nikolaj Schmidt, un radioamatore russo, a più di duemila chilometri; da lì la notizia arrivò a Roma e partirono le ricerche nel punto giusto.",
     "Pochi watt, un'antenna di fortuna e un operatore che non smette di chiamare: è il motivo per cui questi codici servono a dire bene che cosa si sente e che cosa no."]],
   chicca: ["L'ultimo grido", "Il 31 gennaio 1997 la Marina francese chiuse il servizio in Morse. L'ultimo messaggio diceva, in sostanza: a tutti, questo è il nostro ultimo grido prima del silenzio eterno."],
   termini: ["QRL", "QRM", "QRN", "QSB", "QRS", "QRQ", "QSY"], parole: ["SEGNALE", "RUMORE", "SCARICA", "LENTO"], frasi: [["QRL? DE IU1XJQ", "la frequenza è occupata? qui è IU1XJQ"], ["SRI QRM PSE AGN", "scusa, interferenza, ripeti per favore"], ["PSE QRS OM", "più lento, per favore, amico"], ["QSB ES QRN HR", "qui il segnale va e viene e ci sono scariche"]]},
  {titolo: "Codice Q: potenza, orari, frequenza", nuovi: [],
   storia: ["Tecnica", "Perché di notte si sente più lontano", [
     "Le onde corte non viaggiano solo in linea retta: gli strati alti dell'atmosfera, la ionosfera, le rimandano a terra. Con uno o più rimbalzi si superano gli oceani.",
     "Fu Marconi ad accorgersene per primo, nel 1902 sulla Philadelphia: oltre i mille chilometri circa i segnali di giorno sparivano, quelli di notte restavano forti. La ionosfera cambia con il Sole. In generale le bande basse, 80 e 40 metri, vanno lontano di notte; quelle alte, 20 metri e oltre, lavorano meglio di giorno.",
     "Quando il segnale cresce e cala in pochi secondi senti proprio questo: onde arrivate per strade diverse che si sommano e si annullano. È il QSB della lezione 11."]],
   chicca: ["Settantacinque parole al minuto", "Nel luglio 1939, ad Asheville negli Stati Uniti, Ted McElroy ricevette a 75,2 parole al minuto, scrivendo a macchina. È il primato storico di quel tipo di gara. Un normale QSO sta fra 15 e 25."],
   termini: ["QRP", "QRO", "QRT", "QRV", "QRX", "QRG", "QRA", "QSK"], parole: ["POTENZA", "ATTESA", "PRONTO", "CHIUDO"], frasi: [["HR QRP PWR 5W", "qui bassa potenza, 5 watt"], ["PSE QRX 10", "attendi 10 minuti, per favore"], ["QRV? K", "sei pronto? passo"], ["TNX 73 HR QRT <SK>", "grazie, saluti, qui chiudo, fine"]]},
  {titolo: "Il rapporto", nuovi: [],
   storia: ["Tecnica", "Che cosa dice un RST", [
     "Il sistema RST fu proposto nel 1934 da Arthur Braaten, W2BSR, sulla rivista QST. Sono tre cifre: R, quanto si capisce, da 1 a 5; S, quanto è forte, da 1 a 9; T, quanto è pulita la nota, da 1 a 9.",
     "599 vuol dire: capisco tutto, segnale fortissimo, nota perfetta. 339 vuol dire: capisco con molta difficoltà, segnale debole, nota comunque pulita.",
     "Dai un rapporto vero, non 599 a tutti: serve all'altro per capire come funziona la sua stazione."]],
   chicca: ["Una parola con le palpebre", "Nel 1966 il comandante americano Jeremiah Denton, prigioniero ad Hanoi, fu costretto a un'intervista televisiva. Sbattendo le palpebre come per i riflettori trasmise in Morse la parola «torture». Fu la prima conferma chiara di quello che accadeva ai prigionieri."],
   termini: ["5NN", "CPY", "SIG", "CFM", "LOC", "CALL", "CONDX"], parole: ["RAPPORTO", "FORZA", "NOTA", "LOCATORE"], frasi: [["UR RST 579 579", "il tuo rapporto è 579"], ["R FB CPY OM", "ricevuto, ricezione ottima, amico"], ["TNX FER CALL <BT> UR 5NN", "grazie della chiamata; il tuo rapporto è 599"], ["CONDX FB HR", "qui la propagazione è ottima"]]},
  {titolo: "Il QSO: la chiamata", nuovi: [],
   storia: ["Tecnica", "Prima ascolta, poi chiedi, poi chiama", [
     "Prima di chiamare si ascolta. Poi si chiede QRL? un paio di volte: se nessuno risponde, la frequenza è libera.",
     "Nei piani di banda europei ci sono punti di ritrovo per chi va piano, segnati QRS: intorno a 3.555, 14.055 e 21.055 kHz. Sono i posti giusti per cominciare. Per trasmettere servono patente, nominativo e autorizzazione; per ascoltare no.",
     "Chi risponde a un CQ va alla velocità di chi chiama, o più piano. Se sbagli, batti otto punti e riprendi dall'ultima parola giusta."]],
   chicca: ["I tre minuti di silenzio", "Quando in mare si usava il Morse, due volte ogni ora tutte le stazioni tacevano per tre minuti sulla frequenza di soccorso, 500 kHz, e ascoltavano. Sugli orologi di bordo quei minuti erano segnati in rosso."],
   termini: ["AS", "HH"], parole: ["CHIAMATA", "RISPOSTA", "ASCOLTO"], frasi: [["QRL? QRL?", "la frequenza è occupata?"], ["CQ CQ CQ DE IU1XJQ IU1XJQ K", "chiamata generale da IU1XJQ, passo"], ["IU1XJQ DE IK1YYY IK1YYY K", "per IU1XJQ, qui è IK1YYY, passo"]]},
  {titolo: "Il QSO: lo scambio", nuovi: [],
   storia: ["Tecnica", "Le tre notizie che contano", [
     "Un collegamento è valido quando ci si scambia i nominativi e il rapporto. Per educazione si aggiungono il nome e la località. Sempre nello stesso ordine: rapporto, nome, località.",
     "L'ordine fisso ti aiuta: dopo RST aspetti cifre, dopo NAME un nome, dopo QTH un paese. Metà del lavoro lo fa l'attesa giusta.",
     "Le notizie importanti si ripetono due volte e si separano con il segno BT."]],
   chicca: ["I numeri dei telegrafisti", "73 e 88 vengono da un elenco di numeri che i telegrafisti usavano al posto di frasi intere: 1 voleva dire attendi, 30 fine. Il 30 è rimasto a lungo in fondo agli articoli dei giornalisti americani."],
   termini: ["HPE", "GL"], parole: ["SCAMBIO", "NOME", "PAESE"], frasi: [["GE OM TNX FER CALL <BT> UR RST 579 579", "buonasera amico, grazie della chiamata; il tuo rapporto è 579"], ["NAME ANNA ANNA <BT> QTH SAVONA SAVONA", "il nome è Anna; sono a Savona"], ["HW? IU1XJQ DE IK1YYY <KN>", "come mi ricevi? per IU1XJQ qui è IK1YYY, passo solo a te"]]},
  {titolo: "Il QSO completo", nuovi: [],
   storia: ["Storia", "Il CW oggi", [
     "Per molti anni per diventare radioamatore si doveva superare una prova di telegrafia. Nel 2003 la conferenza mondiale delle radiocomunicazioni lasciò libero ogni Paese di decidere; in Italia la prova è caduta con il decreto del 21 luglio 2005.",
     "Da allora il CW non è più un obbligo, e continua a riempire le bande: per passione, per le gare, per chi va in montagna o in barca con una radio piccola.",
     "Con questa lezione metti insieme tutto. Il passo dopo è il simulatore, poi un'ora di ascolto vero alla radio."]],
   chicca: ["Il cerchio si chiude", "Il 12 luglio 1999 fu trasmesso l'ultimo messaggio commerciale in Morse degli Stati Uniti. Il testo era lo stesso del 1844: «What hath God wrought»."],
   termini: ["XYL", "SWL"], parole: ["SALUTI", "GRAZIE", "BUONVENTO"], frasi: [["R TNX ANNA FER FB QSO", "ricevuto, grazie Anna dell'ottimo collegamento"], ["HPE CUL <BT> 73 ES GL", "spero di risentirti; cordiali saluti e buona fortuna"], ["IK1YYY DE IU1XJQ TU <SK>", "per IK1YYY qui è IU1XJQ, grazie, fine"]]}
];
LEZIONI.forEach((l, i) => { l.n = i + 1; });
// Tutto quello che si conosce arrivati alla lezione n.
export const caratteri = n => LEZIONI.slice(0, n).flatMap(l => l.nuovi);
export const terminiFino = n => LEZIONI.slice(0, n).flatMap(l => l.termini);
export const lezioneDi = sigla => LEZIONI.find(l => l.termini.includes(sigla))?.n ?? 0;
