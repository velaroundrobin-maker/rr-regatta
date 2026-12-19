// RR Radio · suono del Morse: pianifica una sequenza di tempi su un contesto audio
// (quello vero del telefono, o uno «offline» per controllare che cosa esce davvero).
export function pianifica(c, seq, t0, {f = 700, volume = 0.8, rampa = 0.005} = {}) {
  const osc = c.createOscillator(), gn = c.createGain();
  osc.type = "sine"; osc.frequency.value = f;
  gn.gain.setValueAtTime(0, 0);
  osc.connect(gn); gn.connect(c.destination);
  let t = t0;
  for (const x of seq) {
    if (x.acceso) {
      const r = Math.min(rampa, x.durata / 4);
      gn.gain.setValueAtTime(0, t);
      gn.gain.linearRampToValueAtTime(volume, t + r);
      gn.gain.setValueAtTime(volume, t + x.durata - r);
      gn.gain.linearRampToValueAtTime(0, t + x.durata);
    }
    t += x.durata;
  }
  osc.start(t0); osc.stop(t + 0.05);
  return {osc, gn, fine: t};
}
// Tono fisso (per regolare il livello del microfono della radio).
export function tonoFisso(c, {f = 700, volume = 0.8, durata = 3} = {}) {
  return pianifica(c, [{acceso: true, durata}], c.currentTime + 0.05, {f, volume, rampa: 0.01});
}
