// Corso CW · le lettere che si sbagliano di più. L'ascolto e la scrittura si contano a parte: chi sente bene una Q può batterla male.
// REGOLA DEL PRESIDENTE (28/12/2026): nel ripasso le lettere più sbagliate tornano più spesso, in mezzo alle altre, a sentirle e a scriverle.
// st: {lettera: [1, 0, 1…]}, gli ultimi venti tentativi, il più recente in fondo.
const MEMORIA = 0.85;
// Quanto è fragile una lettera, da 0 a 1. Gli errori recenti pesano di più; una mai provata vale 0,3.
export function errore(v) { let e = 0.3, t = 1, p = 1; for (let i = (v?.length ?? 0) - 1; i >= 0; i--, p *= MEMORIA) { t += p; if (!v[i]) e += p; } return e / t; }
export const sbagliate = v => v ? v.filter(x => !x).length : 0;
export const peggiori = (st, noti, quante = 6) => noti.filter(c => sbagliate(st[c]) && errore(st[c]) > 0.12).sort((a, b) => errore(st[b]) - errore(st[a])).slice(0, quante);
// Una lettera a caso, ma con più probabilità quelle fragili.
export function pesata(tra, st, rnd = Math.random) { const w = tra.map(c => errore(st[c]) + 0.05); let x = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < tra.length; i++) if ((x -= w[i]) < 0) return tra[i]; return tra.at(-1); }
const mischia = (a, rnd) => a.map(x => [rnd(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
// Una serie di ripasso: tre dalle più sbagliate (due se la fragile è una sola), le altre in mezzo. Se di solito la scambi con un'altra,
// anche quella entra nella serie: sentirle una contro l'altra è il modo più rapido per separarle.
export function serieRipasso(st, noti, scambi = {}, rnd = Math.random) {
  const p = peggiori(st, noti), g = [], quante = c => g.filter(x => x === c).length;
  for (let giri = 0; p.length && g.length < Math.min(3, 2 * p.length) && giri < 200; giri++) { const c = pesata(p, st, rnd); if (quante(c) < 2) g.push(c); }
  const rivale = g.map(c => scambi[c]).find(c => c && noti.includes(c) && !g.includes(c)); if (rivale && rnd() < 0.7) g.push(rivale);
  const altre = [noti.filter(c => !g.includes(c) && !p.includes(c)), noti.filter(c => !g.includes(c))].find(x => x.length) ?? [];
  for (let giri = 0; g.length < 5; giri++) { const c = pesata(altre.length ? altre : noti, st, rnd); if (quante(c) < 2 || giri > 50) g.push(c); }
  let s = mischia(g, rnd); for (let i = 0; i < 30 && s.some((c, k) => c === s[k + 1] && noti.length > 2); i++) s = mischia(g, rnd);
  return s;
}
