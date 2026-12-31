// Corso CW · i due disegni delle letture, fatti da noi: la ionosfera di giorno e di notte, il tasto verticale. Colori dai temi dell'app.
const T = (x, y, testo, cl = "", ancora = "middle") => `<text x="${x}" y="${y}" text-anchor="${ancora}" class="${cl}">${testo}</text>`;
const svg = (w, h, titolo, dentro) => `<svg class="disegno" viewBox="0 0 ${w} ${h}" role="img" aria-label="${titolo}">${dentro}</svg>`;
// La Terra è un arco; gli strati archi più alti. Tre onde: quella giusta rimbalza, quella troppo bassa si spegne, quella troppo alta esce.
export function cielo(notte) {
  const terra = "M0 232 Q180 196 360 232 L360 250 L0 250 Z", arco = (y, cl) => `<path d="M0 ${y + 18} Q180 ${y - 18} 360 ${y + 18}" class="${cl}"/>`;
  const strati = notte ? arco(70, "strato") + T(352, 72, "F", "", "end") : arco(52, "strato") + T(352, 54, "F2", "", "end") + arco(84, "strato") + T(352, 86, "F1", "", "end") + arco(122, "strato") + T(352, 124, "E", "", "end") + arco(156, "assorbe") + T(352, 158, "D", "", "end");
  const salto = y => `<path d="M96 221 L190 ${y + 10} Q200 ${y - 8} 210 ${y + 10} L304 222 L340 166" class="onda"/>`, alta = `<path d="M96 221 L122 6" class="persa"/>`;
  const onde = notte ? salto(70) + alta + T(130, 16, "10 metri: esce", "", "start") + T(222, 54, "40 metri: un salto lungo")
    : salto(52) + alta + `<path d="M96 221 L64 160" class="spenta"/>` + T(130, 14, "troppo alta: esce", "", "start") + T(222, 38, "20 metri: rimbalza") + T(4, 186, "80 metri:", "", "start") + T(4, 201, "si spegne", "", "start");
  const suolo = `<path d="${terra}" class="terra"/><path d="M136 211 Q206 208 272 217" class="ombra"/>` + T(202, 200, "zona d'ombra") + `<circle cx="96" cy="221" r="4.5" class="stazione"/><circle cx="304" cy="222" r="4.5" class="stazione"/>` + T(96, 243, "tu", "su-terra") + T(304, 245, "chi ti sente", "su-terra");
  return svg(360, 252, notte ? "Di notte resta un solo strato, la F: i 40 metri vanno lontano, i 10 metri escono nello spazio." : "Di giorno ci sono quattro strati: i 20 metri rimbalzano, gli 80 si spengono nello strato D, le frequenze troppo alte escono nello spazio. Fra te e il punto d'arrivo c'è la zona d'ombra.", strati + onde + suolo);
}
export const tasto = () => svg(360, 176, "Un tasto verticale: pomello a sinistra, perno al centro, molla fra il pomello e il perno, vite della corsa a destra.",
  `<rect x="24" y="136" width="312" height="14" rx="3" class="terra"/><rect x="176" y="84" width="18" height="52" class="pezzo"/><path d="M58 88 L318 88" class="leva"/><circle cx="185" cy="88" r="5" class="stazione"/>
  <rect x="40" y="58" width="44" height="12" rx="6" class="pezzo"/><rect x="58" y="70" width="8" height="18" class="pezzo"/><rect x="98" y="122" width="14" height="14" class="pezzo"/><rect x="101" y="88" width="8" height="24" class="pezzo"/>
  <path d="M140 92 l10 5 l-20 8 l20 8 l-20 8 l20 8 l-10 5" class="molla"/><rect x="292" y="72" width="8" height="48" class="pezzo"/><rect x="286" y="120" width="20" height="16" class="pezzo"/>`
  + T(62, 48, "pomello") + T(185, 74, "perno") + T(152, 168, "molla") + T(105, 168, "corsa", "", "end") + T(296, 62, "vite della corsa") + `<path d="M94 160 L104 118 M150 158 L144 134" class="filo"/>`);
