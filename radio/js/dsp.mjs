// RR Radio · elaborazione del segnale: riduzione della frequenza di campionamento, FFT, spettro medio.

// Filtro passa-basso a finestra (sinc · Blackman) e decimazione per un fattore intero.
export function nuovoDecimatore(fsIn, fsVoluta = 8000, prese = 63) {
  const fattore = Math.max(1, Math.floor(fsIn / fsVoluta));
  const fsOut = fsIn / fattore;
  const taglio = 0.45 * fsOut / fsIn;
  const h = new Float32Array(prese);
  const m = (prese - 1) / 2;
  let somma = 0;
  for (let i = 0; i < prese; i++) {
    const x = i - m;
    const sinc = x === 0 ? 2 * taglio : Math.sin(2 * Math.PI * taglio * x) / (Math.PI * x);
    const w = 0.42 - 0.5 * Math.cos(2 * Math.PI * i / (prese - 1)) + 0.08 * Math.cos(4 * Math.PI * i / (prese - 1));
    h[i] = sinc * w; somma += h[i];
  }
  for (let i = 0; i < prese; i++) h[i] /= somma;
  const storia = new Float32Array(prese);
  let pos = 0, fase = 0;
  return {
    fsOut, fattore,
    elabora(campioni) {
      if (fattore === 1) return Float32Array.from(campioni);
      const out = new Float32Array(Math.ceil((campioni.length + fase) / fattore) + 1);
      let n = 0;
      for (let k = 0; k < campioni.length; k++) {
        storia[pos] = campioni[k]; pos = (pos + 1) % prese;
        if (++fase >= fattore) {
          fase = 0;
          let acc = 0, j = pos;
          for (let i = 0; i < prese; i++) { acc += h[i] * storia[j]; j = j + 1 === prese ? 0 : j + 1; }
          out[n++] = acc;
        }
      }
      return out.subarray(0, n);
    }
  };
}

// FFT radice 2 sul posto (re, im della stessa lunghezza, potenza di 2).
export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}

// Spettro di potenza medio (media esponenziale) su blocchi di n campioni con finestra di Hann.
export function nuovoSpettro(fs, n = 2048, memoria = 0.8) {
  const finestra = new Float32Array(n);
  for (let i = 0; i < n; i++) finestra[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1));
  const buf = new Float32Array(n);
  const media = new Float32Array(n / 2);
  let riempito = 0, blocchi = 0;
  const re = new Float32Array(n), im = new Float32Array(n);
  return {
    fs, n, media, risoluzione: fs / n,
    get blocchi() { return blocchi; },
    azzera() { media.fill(0); blocchi = 0; riempito = 0; },
    elabora(campioni, ultimo) {
      for (let k = 0; k < campioni.length; k++) {
        buf[riempito++] = campioni[k];
        if (riempito === n) {
          for (let i = 0; i < n; i++) { re[i] = buf[i] * finestra[i]; im[i] = 0; }
          fft(re, im);
          const a = blocchi === 0 ? 0 : memoria;
          for (let i = 0; i < n / 2; i++) media[i] = a * media[i] + (1 - a) * (re[i] * re[i] + im[i] * im[i]);
          if (ultimo) ultimo(re, im);
          blocchi++;
          buf.copyWithin(0, n / 2); riempito = n / 2; // sovrapposizione del 50%
        }
      }
    }
  };
}

export function mediana(arr) {
  const a = Array.from(arr).sort((x, y) => x - y);
  return a.length ? a[a.length >> 1] : 0;
}
