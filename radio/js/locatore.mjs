// Stazione Ottobre Rosso · locatore (QTH locator, sistema Maidenhead), distanze e azimut, elenco delle località.

const A = "A".charCodeAt(0);

// Latitudine e longitudine in gradi decimali → locatore a 4, 6 o 8 caratteri (JN34VS43).
export function locatore(lat, lon, caratteri = 6) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return "";
  let x = lon + 180, y = lat + 90;
  if (x >= 360) x -= 1e-9; if (y >= 180) y -= 1e-9;
  let s = String.fromCharCode(A + Math.floor(x / 20), A + Math.floor(y / 10));
  x %= 20; y %= 10;
  s += Math.floor(x / 2) + "" + Math.floor(y);
  x %= 2; y %= 1;
  if (caratteri >= 6) {
    s += String.fromCharCode(A + Math.floor(x * 12), A + Math.floor(y * 24));
    x %= 1 / 12; y %= 1 / 24;
  }
  if (caratteri >= 8) s += Math.floor(x * 120) + "" + Math.floor(y * 240);
  return s;
}

const FORMA = /^[A-R]{2}[0-9]{2}([A-X]{2}([0-9]{2})?)?$/;
export const normaLocatore = s => String(s ?? "").trim().toUpperCase().replace(/\s+/g, "");
export const locatoreValido = s => FORMA.test(normaLocatore(s));

// Locatore → centro del quadrato che indica, in gradi decimali.
export function centro(loc) {
  const s = normaLocatore(loc);
  if (!FORMA.test(s)) return null;
  let lon = (s.charCodeAt(0) - A) * 20 - 180, lat = (s.charCodeAt(1) - A) * 10 - 90;
  lon += +s[2] * 2; lat += +s[3];
  let dLon = 2, dLat = 1;
  if (s.length >= 6) { lon += (s.charCodeAt(4) - A) / 12; lat += (s.charCodeAt(5) - A) / 24; dLon = 1 / 12; dLat = 1 / 24; }
  if (s.length >= 8) { lon += +s[6] / 120; lat += +s[7] / 240; dLon = 1 / 120; dLat = 1 / 240; }
  return {lat: lat + dLat / 2, lon: lon + dLon / 2};
}

// Distanza sul cerchio massimo (km) e azimut iniziale (gradi veri) da a verso b.
export function distanzaAzimut(a, b) {
  if (!a || !b) return null;
  const r = Math.PI / 180, R = 6371.0088;
  const f1 = a.lat * r, f2 = b.lat * r, dl = (b.lon - a.lon) * r;
  const h = Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
  const km = 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  const az = (Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) / r + 360) % 360;
  return {km, az};
}

// Distanza e azimut fra due locatori (o un punto e un locatore).
export function fraLocatori(da, a) {
  const p = typeof da === "string" ? centro(da) : da, q = typeof a === "string" ? centro(a) : a;
  return p && q ? distanzaAzimut(p, q) : null;
}

export const testoDistanza = d => d ? `${d.km < 10 ? d.km.toFixed(1).replace(".", ",") : Math.round(d.km).toLocaleString("it-IT")} km, azimut ${Math.round(d.az) % 360}°` : "";

// ---------- località (elenco nel file dati/localita.txt, una per riga: nome, lat, lon, zona) ----------
const piano = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function leggiLocalita(testo) {
  const out = [];
  for (const riga of testo.split("\n")) {
    if (!riga || riga[0] === "#") continue;
    const [nome, lat, lon, zona] = riga.split("\t");
    out.push({nome, lat: +lat, lon: +lon, zona, chiave: piano(nome)});
  }
  return out;
}

// Ricerca per nome (senza accenti): prima i nomi uguali, poi quelli che cominciano così, poi quelli che lo contengono.
// L'elenco è già ordinato dalle località più grandi.
export function cercaLocalita(elenco, testo, quante = 8) {
  const q = piano(testo.replace(/\(.*$/, ""));
  if (q.length < 2) return [];
  const uguali = [], inizio = [], dentro = [];
  for (const l of elenco) {
    if (l.chiave === q) uguali.push(l);
    else if (l.chiave.startsWith(q)) { if (inizio.length < quante) inizio.push(l); }
    else if (dentro.length < quante && (" " + l.chiave).includes(" " + q)) dentro.push(l);
  }
  return [...uguali, ...inizio, ...dentro].slice(0, quante);
}

// La località più vicina a un punto (per dire «sei a …» dopo il GPS).
export function piuVicina(elenco, p) {
  let meglio = null, dm = Infinity;
  const cl = Math.cos(p.lat * Math.PI / 180);
  for (const l of elenco) {
    const d = (l.lat - p.lat) ** 2 + ((l.lon - p.lon) * cl) ** 2;
    if (d < dm) { dm = d; meglio = l; }
  }
  return meglio ? {...meglio, km: Math.sqrt(dm) * 111.2} : null;
}
