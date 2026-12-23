// Stazione Ottobre Rosso · file Excel (.xlsx) scritti e letti nel telefono, senza librerie e senza internet.
// Scrittura: archivio ZIP non compresso con fogli a testo in linea. Lettura: anche file compressi (Excel, LibreOffice, Google).

// ---------- ZIP ----------
const TAB_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = TAB_CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

function zip(file) { // file: [{nome, dati: Uint8Array}]
  const enc = new TextEncoder(), parti = [], centrale = [];
  let pos = 0;
  const d = new Date(), ora = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const data = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const f of file) {
    const nome = enc.encode(f.nome), crc = crc32(f.dati), n = f.dati.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, ora, true); h.setUint16(12, data, true); h.setUint32(14, crc, true); h.setUint32(18, n, true); h.setUint32(22, n, true);
    h.setUint16(26, nome.length, true); h.setUint16(28, 0, true);
    parti.push(new Uint8Array(h.buffer), nome, f.dati);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
    c.setUint16(12, ora, true); c.setUint16(14, data, true); c.setUint32(16, crc, true); c.setUint32(20, n, true); c.setUint32(24, n, true);
    c.setUint16(28, nome.length, true); c.setUint32(42, pos, true);
    centrale.push(new Uint8Array(c.buffer), nome);
    pos += 30 + nome.length + n;
  }
  const lungC = centrale.reduce((s, b) => s + b.length, 0);
  const fine = new DataView(new ArrayBuffer(22));
  fine.setUint32(0, 0x06054b50, true); fine.setUint16(8, file.length, true); fine.setUint16(10, file.length, true);
  fine.setUint32(12, lungC, true); fine.setUint32(16, pos, true);
  const tutto = [...parti, ...centrale, new Uint8Array(fine.buffer)];
  const out = new Uint8Array(tutto.reduce((s, b) => s + b.length, 0));
  let k = 0; for (const b of tutto) { out.set(b, k); k += b.length; }
  return out;
}

async function inflate(dati) {
  const s = new Blob([dati]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

async function unzip(buf) {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let e = b.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error("non è un file Excel (.xlsx)");
  const quanti = v.getUint16(e + 10, true);
  let p = v.getUint32(e + 16, true);
  const dec = new TextDecoder(), out = {};
  for (let i = 0; i < quanti; i++) {
    const metodo = v.getUint16(p + 10, true), compr = v.getUint32(p + 20, true);
    const ln = v.getUint16(p + 28, true), le = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true), loc = v.getUint32(p + 42, true);
    const nome = dec.decode(b.subarray(p + 46, p + 46 + ln));
    const inizio = loc + 30 + v.getUint16(loc + 26, true) + v.getUint16(loc + 28, true);
    const grezzo = b.subarray(inizio, inizio + compr);
    out[nome] = metodo === 0 ? grezzo : metodo === 8 ? await inflate(grezzo) : null;
    p += 46 + ln + le + lc;
  }
  return out;
}

// ---------- scrittura ----------
const xml = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
const colonna = i => { let s = ""; i++; while (i) { const r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; };

// fogli: [{nome, righe: [[valore…]…], larghezze: [caratteri…], grassetto: [indici di riga], aCapo: true}]
// Un valore numero diventa una cella numerica; tutto il resto è testo.
export function scriviXlsx(fogli) {
  const enc = new TextEncoder(), file = [];
  const aggiungi = (nome, testo) => file.push({nome, dati: enc.encode(testo)});
  aggiungi("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${fogli.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`);
  aggiungi("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  aggiungi("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${fogli.map((f, i) => `<sheet name="${xml(f.nome.slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`);
  aggiungi("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${fogli.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${fogli.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  // Stili: 0 normale, 1 grassetto, 2 a capo in alto, 3 grassetto con sfondo (intestazione)
  aggiungi("xl/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDDDDDD"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf/><xf fontId="1" applyFont="1"/><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="1" fillId="2" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
  fogli.forEach((f, i) => {
    const grassetto = new Set(f.grassetto || []), intest = f.intestazione ?? -1;
    const righe = f.righe.map((r, ri) => {
      const stile = ri === intest ? 3 : grassetto.has(ri) ? 1 : f.aCapo ? 2 : 0;
      const celle = r.map((v, ci) => {
        if (v === null || v === undefined || v === "") return "";
        const rif = colonna(ci) + (ri + 1), s = stile ? ` s="${stile}"` : "";
        if (typeof v === "number" && Number.isFinite(v)) return `<c r="${rif}"${s}><v>${v}</v></c>`;
        return `<c r="${rif}"${s} t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
      }).join("");
      return `<row r="${ri + 1}">${celle}</row>`;
    }).join("");
    const larg = f.larghezze ? `<cols>${f.larghezze.map((w, ci) => `<col min="${ci + 1}" max="${ci + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>` : "";
    const blocco = intest >= 0 ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${intest + 1}" topLeftCell="A${intest + 2}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` : "";
    aggiungi(`xl/worksheets/sheet${i + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${blocco}${larg}<sheetData>${righe}</sheetData></worksheet>`);
  });
  return zip(file);
}

// ---------- lettura (XML letto con espressioni regolari: bastano per i file .xlsx, e vanno anche nelle prove) ----------
const entita = s => s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, e) =>
  e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1)) :
  ({amp: "&", lt: "<", gt: ">", quot: '"', apos: "'"})[e.toLowerCase()]);
const attributo = (tag, nome) => { const m = tag.match(new RegExp("\\s" + nome + "\\s*=\\s*\"([^\"]*)\"")); return m ? entita(m[1]) : null; };
// Testo di un elemento: i <t> dentro (non quelli dei suggerimenti fonetici <rPh>).
const testi = x => [...x.replace(/<rPh\b[\s\S]*?<\/rPh>/g, "").matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>|<t(?:\s[^>]*)?\/>/g)].map(m => entita(m[1] || "")).join("");

// Restituisce {nomeFoglio: [[valore…]…]}: i numeri come numeri, il resto come testo.
export async function leggiXlsx(buf) {
  const f = await unzip(buf), dec = new TextDecoder();
  const leggi = n => f[n] ? dec.decode(f[n]) : "";
  const condivisi = [...leggi("xl/sharedStrings.xml").matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>|<si\b[^>]*\/>/g)].map(m => testi(m[1] || ""));
  const wb = leggi("xl/workbook.xml");
  if (!wb) throw new Error("non è un file Excel (.xlsx)");
  const bersagli = {};
  for (const m of leggi("xl/_rels/workbook.xml.rels").matchAll(/<Relationship\b[^>]*>/g)) bersagli[attributo(m[0], "Id")] = attributo(m[0], "Target");
  const out = {};
  for (const m of wb.matchAll(/<sheet\b[^>]*>/g)) {
    const id = attributo(m[0], "r:id");
    const t = (bersagli[id] || "").replace(/^\/?xl\//, "").replace(/^\//, "");
    const doc = leggi("xl/" + t);
    const righe = [];
    for (const r of doc.matchAll(/<row\b([^>]*)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
      const riga = [];
      let auto = 0;
      for (const c of (r[2] || "").matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const rif = attributo(c[0], "r"), tipo = attributo(c[0], "t"), corpo = c[2] || "";
        let ci = auto;
        if (rif) { ci = 0; for (const ch of rif.replace(/\d+$/, "")) ci = ci * 26 + ch.charCodeAt(0) - 64; ci--; }
        auto = ci + 1;
        const vm = corpo.match(/<v>([\s\S]*?)<\/v>/), v = vm ? entita(vm[1]) : undefined;
        let val = "";
        if (tipo === "s") val = condivisi[+v] ?? "";
        else if (tipo === "inlineStr") val = testi(corpo);
        else if (tipo === "str" || tipo === "e") val = v ?? "";
        else if (tipo === "b") val = v === "1";
        else if (v !== undefined) val = Number(v);
        riga[ci] = val;
      }
      const n = +attributo(r[0], "r");
      righe[n ? n - 1 : righe.length] = riga;
    }
    out[attributo(m[0], "name")] = Array.from(righe, r => r ? Array.from(r, x => x ?? "") : []);
  }
  return out;
}
