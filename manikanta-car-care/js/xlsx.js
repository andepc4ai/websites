/* A very small Excel reader and writer: enough for plain tables, no library. */
const dec = new TextDecoder(), enc = new TextEncoder();
const un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&');
const esc = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
async function unzip(buf) {
  const v = new DataView(buf), files = {}; let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('This is not an Excel (.xlsx) file.');
  let p = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i--;) {
    const m = v.getUint16(p + 10, true), n = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), o = v.getUint32(p + 42, true), name = dec.decode(new Uint8Array(buf, p + 46, nl));
    if (/\.(xml|rels)$/.test(name)) { const s = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true), b = new Uint8Array(buf, s, n); files[name] = m ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : dec.decode(b); }
    p += 46 + nl + xl + cl;
  } return files;
}
const attr = (t, k) => (t.match(new RegExp('(?:^|\\s)' + k + '="([^"]*)"')) || [])[1];
export async function readXlsx(buf) { // -> { SheetName: [ {column: value} ] }
  const f = await unzip(buf), text = x => [...x.matchAll(/<t(?:\s[^>]*)?>([^]*?)<\/t>/g)].map(m => un(m[1])).join('');
  const shared = [...(f['xl/sharedStrings.xml'] || '').matchAll(/<si>([^]*?)<\/si>/g)].map(m => text(m[1])), rel = {}, out = {};
  for (const m of f['xl/_rels/workbook.xml.rels'].matchAll(/<Relationship\s[^>]*>/g)) rel[attr(m[0], 'Id')] = attr(m[0], 'Target').replace(/^\/?(xl\/)?/, 'xl/');
  for (const m of f['xl/workbook.xml'].matchAll(/<sheet\s[^>]*>/g)) {
    const rows = [...f[rel[attr(m[0], 'r:id')]].matchAll(/<row[\s>][^]*?<\/row>/g)].map(r => { const o = []; for (const c of r[0].matchAll(/<c\s([^>]*?)(?:\/>|>([^]*?)<\/c>)/g)) { const ref = attr(c[1], 'r').replace(/\d/g, ''), k = [...ref].reduce((a, h) => a * 26 + h.charCodeAt(0) - 64, 0) - 1, t = attr(c[1], 't'), raw = ((c[2] || '').match(/<v>([^]*?)<\/v>/) || [])[1]; o[k] = t === 's' ? shared[raw] : t === 'inlineStr' ? text(c[2]) : raw === undefined ? '' : t === 'str' ? un(raw) : +raw; } return o; });
    const [h, ...body] = rows; out[un(attr(m[0], 'name'))] = body.filter(r => r.some(x => x !== '' && x !== undefined)).map(r => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ''])));
  } return out;
}
export const serial = n => typeof n === 'number' ? new Date(Math.round((n - 25569) * 864e5)).toISOString().slice(0, 10) : String(n);
let crcT; const crc = b => { crcT ??= Array.from({ length: 256 }, (_, n) => { for (let k = 8; k--;) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; }); let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
export function writeXlsx(sheets) { // { SheetName: [ {column: value} ] } -> Blob
  const col = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; }, names = Object.keys(sheets), X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/', S = M + 'spreadsheetml/2006/main', R = M + 'officeDocument/2006/relationships', P = M + 'package/2006/', A = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const files = {
    '[Content_Types].xml': `${X}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${A}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${A}styles+xml"/>${names.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${A}worksheet+xml"/>`).join('')}</Types>`,
    '_rels/.rels': `${X}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${X}<workbook xmlns="${S}" xmlns:r="${R}"><sheets>${names.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${X}<Relationships xmlns="${P}relationships">${names.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${names.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${X}<styleSheet xmlns="${S}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0"/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`,
  };
  names.forEach((n, i) => { const rows = sheets[n], h = [...new Set(rows.flatMap(r => Object.keys(r)))], cell = (v, r, c, s) => v === '' || v == null ? '' : typeof v === 'number' ? `<c r="${col(c)}${r}"${s}><v>${v}</v></c>` : `<c r="${col(c)}${r}" t="inlineStr"${s}><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
    files[`xl/worksheets/sheet${i + 1}.xml`] = `${X}<worksheet xmlns="${S}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="${h.length || 1}" width="17" customWidth="1"/></cols><sheetData><row r="1">${h.map((k, c) => cell(k, 1, c, ' s="1"')).join('')}</row>${rows.map((r, j) => `<row r="${j + 2}">${h.map((k, c) => cell(r[k], j + 2, c, '')).join('')}</row>`).join('')}</sheetData></worksheet>`; });
  const parts = [], dir = []; let off = 0;
  for (const [n, s] of Object.entries(files)) { const nb = enc.encode(n), b = enc.encode(s), c = crc(b), head = (sig, extra) => { const L = sig === 0x04034b50 ? 30 : 46, v = new DataView(new ArrayBuffer(L)); let p = 0; const w = (x, k) => { k === 4 ? v.setUint32(p, x, true) : v.setUint16(p, x, true); p += k; }; w(sig, 4); if (L === 46) w(20, 2); w(20, 2); w(0x800, 2); w(0, 2); w(0, 2); w(0x5921, 2); w(c, 4); w(b.length, 4); w(b.length, 4); w(nb.length, 2); w(0, 2); if (L === 46) { w(0, 2); w(0, 2); w(0, 2); w(0, 4); w(extra, 4); } return new Uint8Array(v.buffer); }; parts.push(head(0x04034b50), nb, b); dir.push(head(0x02014b50, off), nb); off += 30 + nb.length + b.length; }
  const dl = dir.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)), k = Object.keys(files).length; e.setUint32(0, 0x06054b50, true); e.setUint16(8, k, true); e.setUint16(10, k, true); e.setUint32(12, dl, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...dir, e.buffer], { type: A + 'sheet' });
}
