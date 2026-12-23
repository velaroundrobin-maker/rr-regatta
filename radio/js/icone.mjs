// Stazione Ottobre Rosso · le icone dell'app: un solo disegno a tratto, uguale su tutti i telefoni
// (le faccine del sistema cambiano forma e colore da un telefono all'altro).
// Riquadro 24 × 24, tratto 2, colore del testo. Gli stessi disegni sono scritti a mano nei mattoncini di index.html.
const TRATTI = {
  registro: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  cw: '<path d="M3 12h9"/><circle cx="18" cy="12" r="2.5" fill="currentColor"/>',
  codici: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="11.5" cy="11.5" r="4"/><path d="M14 14l3 3"/>',
  guide: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5v13"/>',
  stazione: '<path d="M12 21V10.5M8 21h8"/><circle cx="12" cy="8" r="1.6" fill="currentColor"/><path d="M8.46 4.46a5 5 0 0 0 0 7.08M15.54 4.46a5 5 0 0 1 0 7.08M5.99 1.99a8.5 8.5 0 0 0 0 12.02M18.01 1.99a8.5 8.5 0 0 1 0 12.02"/>',
  microfono: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>',
  busta: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  posizione: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.2"/>',
  casa: '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
  scarica: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/>',
  condividi: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.9l7.6-3.8M8.2 13.1l7.6 3.8"/>',
  aiuto: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8"/><circle cx="12" cy="16.8" r=".6" fill="currentColor"/>',
  piu: '<path d="M12 5v14M5 12h14"/>',
  avanti: '<path d="M9 5l7 7-7 7"/>'
};

export const NOMI_ICONE = Object.keys(TRATTI);

// Il codice SVG di un'icona (testo): serve anche alle prove.
export function svgIcona(nome) {
  if (!TRATTI[nome]) return "";
  return `<svg class="icona" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${TRATTI[nome]}</svg>`;
}

// L'icona come elemento della pagina.
export function icona(nome) {
  const s = document.createElement("span");
  s.className = "ico-box";
  s.innerHTML = svgIcona(nome); // testo fisso di questo file, mai dati dell'utente
  return s.firstChild || s;
}

// Mette in un bottone icona e scritta (sostituendo quello che c'era).
export function etichetta(bottone, nome, testo) {
  bottone.replaceChildren();
  if (nome && TRATTI[nome]) bottone.append(icona(nome));
  bottone.append(document.createTextNode(testo));
  return bottone;
}
