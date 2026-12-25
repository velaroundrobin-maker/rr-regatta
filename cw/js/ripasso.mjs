// Corso CW · ripasso di codici e sigle: quello che si sbaglia torna subito, quello che si sa torna sempre più tardi.
export const GIORNI = [0, 1, 3, 7, 16, 35];
const G = 86400000;
export const voce = (st, k) => st[k] ?? {s: 0, quando: 0, viste: 0};
export function segna(st, k, giusto, ora = Date.now()) {
  const v = voce(st, k), s = giusto ? Math.min(GIORNI.length - 1, v.s + 1) : 0;
  st[k] = {s, quando: ora + (giusto ? GIORNI[s] * G : 60000), viste: v.viste + 1};
  return st[k];
}
// Prima le voci già viste e scadute (le più deboli davanti), poi le nuove, in ordine.
export function daRipassare(st, chiavi, ora = Date.now(), quante = 10) {
  const viste = chiavi.filter(k => st[k]?.viste && st[k].quando <= ora).sort((a, b) => st[a].s - st[b].s || st[a].quando - st[b].quando);
  return [...viste, ...chiavi.filter(k => !st[k]?.viste)].slice(0, quante);
}
export const sapute = (st, chiavi) => chiavi.filter(k => voce(st, k).s >= 3).length;
// Tre risposte sbagliate credibili: prima dello stesso gruppo.
export function scelte(giusta, tutti, rnd = Math.random, n = 4) {
  const mischia = a => a.map(x => [rnd(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const altri = tutti.filter(t => t.sigla !== giusta.sigla && t.vuol !== giusta.vuol);
  const pari = mischia(altri.filter(t => t.gruppo === giusta.gruppo)), resto = mischia(altri.filter(t => t.gruppo !== giusta.gruppo));
  const diverse = [...pari, ...resto].filter((t, i, a) => a.findIndex(x => x.vuol === t.vuol) === i); // mai due risposte uguali
  return mischia([giusta, ...diverse.slice(0, n - 1)]);
}
