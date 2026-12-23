// Stazione Ottobre Rosso · il registro salvato nel telefono, condiviso fra le schermate (Log e Stazione).
import {carica, salva, CHIAVE} from "./registro.mjs?v=0.4.0";
import {leggiLocalita} from "./locatore.mjs?v=0.4.0";

let stato = null;
const chi = new Set();

export async function apri() {
  if (stato) return stato;
  // Prima apertura: registro vuoto. Il log del Radio Lab si riprende dal suo Excel (STAZIONE),
  // così nominativi, nomi e indirizzi non stanno sul sito pubblico dell'app.
  const primo = !localStorage.getItem(CHIAVE);
  stato = carica(localStorage);
  if (primo) salva(localStorage, stato);
  // Chiede al browser di non cancellare i dati da solo quando la memoria scarseggia.
  try { await navigator.storage?.persist?.(); } catch { /* non disponibile */ }
  return stato;
}
export const st = () => stato;
export function cambiato() {
  try { salva(localStorage, stato); } catch (e) { alertaMemoria(e); }
  chi.forEach(f => f());
}
export const quandoCambia = f => chi.add(f);
let alertaMemoria = () => {};
export const seMemoriaPiena = f => { alertaMemoria = f; };

// Elenco delle località (≈ 28.000, circa 1 MB): si carica solo quando serve.
let localita = null;
export async function elencoLocalita() {
  if (!localita) localita = fetch("./dati/localita.txt?v=0.4.0").then(r => r.text()).then(leggiLocalita).catch(e => { localita = null; throw e; });
  return localita;
}
