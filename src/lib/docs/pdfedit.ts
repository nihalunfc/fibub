// Change what a PDF page says. The page's own drawing instructions (its content stream) are read, the letters
// being replaced are taken out of them, and the new words are written in, with the PDF's own font when that
// font holds every letter needed. Unlike painting a white box over a word, the old letters are really gone.
// No DOM in here except textPicture(). Runs in the browser with pdf-lib; nothing is uploaded.
import {
  PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFPage, PDFRawStream, PDFRef, PDFStream, StandardFonts,
  decodePDFRawStream,
} from 'pdf-lib';
import { Encodings, Font as StdFont } from '@pdf-lib/standard-fonts';

export type Mat = [number, number, number, number, number, number];
export type Rgb = [number, number, number]; // 0 to 1
export type Family = 'sans' | 'serif' | 'mono';

const mul = (a: Mat, b: Mat): Mat => [
  a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3],
  a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
const at = (m: Mat, x: number, y: number) => ({ x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] });
const num = (n: number) => (Math.abs(n) < 1e-6 ? '0' : String(Number(n.toFixed(5))));

/* ---------- reading a content stream ---------- */

type Tok =
  | { t: 'num'; v: number; s: number; e: number } | { t: 'str'; v: number[]; s: number; e: number }
  | { t: 'name'; v: string; s: number; e: number } | { t: 'arr' | 'dict'; v: Tok[]; s: number; e: number }
  | { t: 'op'; v: string; s: number; e: number };

const WS = new Set([0, 9, 10, 12, 13, 32]);
const DELIM = new Set([40, 41, 60, 62, 91, 93, 123, 125, 47, 37]);
const hexVal = (c: number) => (c >= 48 && c <= 57 ? c - 48 : c >= 65 && c <= 70 ? c - 55 : c >= 97 && c <= 102 ? c - 87 : -1);

class Lexer {
  p = 0;
  constructor(public b: Uint8Array) {}
  skip() {
    const b = this.b;
    for (;;) {
      while (this.p < b.length && WS.has(b[this.p])) this.p++;
      if (b[this.p] !== 37) return;
      while (this.p < b.length && b[this.p] !== 10 && b[this.p] !== 13) this.p++;
    }
  }
  next(): Tok | null {
    this.skip();
    const b = this.b, s = this.p;
    if (s >= b.length) return null;
    const c = b[s];
    if (c === 40) return this.literal();
    if (c === 60 && b[s + 1] === 60) { this.p += 2; return this.group('dict', s); }
    if (c === 60) {
      const v: number[] = []; let hi = -1; this.p++;
      while (this.p < b.length && b[this.p] !== 62) { const h = hexVal(b[this.p++]); if (h < 0) continue; if (hi < 0) hi = h; else { v.push(hi * 16 + h); hi = -1; } }
      if (hi >= 0) v.push(hi * 16);
      this.p++; return { t: 'str', v, s, e: this.p };
    }
    if (c === 91) { this.p++; return this.group('arr', s); }
    if (c === 47) {
      this.p++; let v = '';
      while (this.p < b.length && !WS.has(b[this.p]) && !DELIM.has(b[this.p])) {
        if (b[this.p] === 35 && hexVal(b[this.p + 1]) >= 0 && hexVal(b[this.p + 2]) >= 0) { v += String.fromCharCode(hexVal(b[this.p + 1]) * 16 + hexVal(b[this.p + 2])); this.p += 3; }
        else v += String.fromCharCode(b[this.p++]);
      }
      return { t: 'name', v, s, e: this.p };
    }
    if (DELIM.has(c)) { this.p += c === 62 && b[s + 1] === 62 ? 2 : 1; return { t: 'op', v: String.fromCharCode(c), s, e: this.p }; }
    let v = '';
    while (this.p < b.length && !WS.has(b[this.p]) && !DELIM.has(b[this.p])) v += String.fromCharCode(b[this.p++]);
    if (/^[+-]*\d*\.?\d*(-\d*)?$/.test(v) && /\d/.test(v)) return { t: 'num', v: parseFloat(v.replace(/^[+-]*(?=[+-])/, '')) || 0, s, e: this.p };
    return { t: 'op', v, s, e: this.p };
  }
  private group(t: 'arr' | 'dict', s: number): Tok {
    const v: Tok[] = [], end = t === 'arr' ? ']' : '>';
    for (;;) { const k = this.next(); if (!k || (k.t === 'op' && k.v === end)) break; v.push(k); }
    return { t, v, s, e: this.p };
  }
  private literal(): Tok {
    const b = this.b, s = this.p, v: number[] = []; let depth = 1; this.p++;
    const esc: Record<number, number> = { 110: 10, 114: 13, 116: 9, 98: 8, 102: 12 };
    while (this.p < b.length) {
      let c = b[this.p++];
      if (c === 92) {
        c = b[this.p++];
        if (c >= 48 && c <= 55) { let o = c - 48; for (let i = 0; i < 2 && b[this.p] >= 48 && b[this.p] <= 55; i++) o = o * 8 + b[this.p++] - 48; v.push(o & 255); }
        else if (c === 13) { if (b[this.p] === 10) this.p++; } else if (c !== 10) v.push(esc[c] ?? c);
        continue;
      }
      if (c === 40) depth++;
      if (c === 41 && --depth === 0) break;
      v.push(c);
    }
    return { t: 'str', v, s, e: this.p };
  }
  /** Jump past the data of an inline picture (after its ID). */
  skipInlineImage() {
    const b = this.b; this.p++;
    for (; this.p < b.length - 1; this.p++) {
      if (b[this.p] !== 69 || b[this.p + 1] !== 73 || !WS.has(b[this.p - 1]) || !(this.p + 2 >= b.length || WS.has(b[this.p + 2]))) continue;
      let ok = true;
      for (let i = this.p + 2; i < Math.min(b.length, this.p + 14); i++) if (b[i] > 126 || (b[i] < 32 && !WS.has(b[i]))) { ok = false; break; }
      if (ok) { this.p += 2; return; }
    }
    this.p = b.length;
  }
}

/* ---------- fonts ---------- */

const winCode = new Map<number, string>(), nameChar = new Map<string, string>();
for (const cp of Encodings.WinAnsi.supportedCodePoints) {
  const { code, name } = Encodings.WinAnsi.encodeUnicodeCodePoint(cp), ch = String.fromCodePoint(cp);
  if (!winCode.has(code)) { winCode.set(code, ch); nameChar.set(name, ch); }
}
const charName = new Map([...nameChar].map(([n, c]) => [c, n]));
for (const [n, c] of [['fi', 'fi'], ['fl', 'fl'], ['ff', 'ff'], ['ffi', 'ffi'], ['nbspace', ' '], ['minus', '−'], ['rupee', '₹']] as const) nameChar.set(n, c);

export interface PageFont {
  key: string; obj: PDFRef | PDFDict; name: string; family: Family; bold: boolean; italic: boolean;
  bytes: 1 | 2; trusted: boolean; type3: boolean; embedded: boolean;
  width: (code: number) => number;            // in text space (1 = the letter size)
  char: Map<number, string>;                  // code to what it says
}

export function styleOf(name: string, flags = 0): { family: Family; bold: boolean; italic: boolean } {
  const n = name.replace(/^[A-Z]{6}\+/, '');
  const mono = /cour|mono|consol|menlo|typewriter|cmtt/i.test(n) || !!(flags & 1);
  const sans = /sans|arial|helvet|calibri|verdana|tahoma|roboto|segoe/i.test(n);
  const serif = !sans && (/times|serif|georgia|garamond|cambria|roman|book|minion|palat|^cm[rbt]|lmroman|tinos/i.test(n) || !!(flags & 2));
  return { family: mono ? 'mono' : serif ? 'serif' : 'sans', bold: /bold|black|heavy|semib|demi|^cmb/i.test(n) || !!(flags & 0x40000), italic: /ital|obli/i.test(n) || !!(flags & 64) };
}

const STD: Record<Family, string[]> = {
  sans: [StandardFonts.Helvetica, StandardFonts.HelveticaBold, StandardFonts.HelveticaOblique, StandardFonts.HelveticaBoldOblique],
  serif: [StandardFonts.TimesRoman, StandardFonts.TimesRomanBold, StandardFonts.TimesRomanItalic, StandardFonts.TimesRomanBoldItalic],
  mono: [StandardFonts.Courier, StandardFonts.CourierBold, StandardFonts.CourierOblique, StandardFonts.CourierBoldOblique],
};
export const stdName = (f: Family, bold: boolean, italic: boolean) => STD[f][(bold ? 1 : 0) + (italic ? 2 : 0)] as StandardFonts;

const streamBytes = (s: any): Uint8Array =>
  s instanceof PDFRawStream ? decodePDFRawStream(s).decode() : s?.getUnencodedContents ? s.getUnencodedContents() : new Uint8Array();
const latin = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return s; };
const get = (d: PDFDict | undefined, k: string): any => d?.lookup(PDFName.of(k));
const nval = (o: any, or = 0) => (o instanceof PDFNumber ? o.asNumber() : or);
const nums = (o: any): number[] => (o instanceof PDFArray ? Array.from({ length: o.size() }, (_, i) => nval(o.lookup(i))) : []);

function readToUnicode(text: string): Map<number, string> {
  const out = new Map<number, string>();
  const str = (h: string) => { let s = ''; h = h.replace(/\s/g, ''); for (let i = 0; i + 3 < h.length; i += 4) s += String.fromCharCode(parseInt(h.slice(i, i + 4), 16)); return s || (h.length === 2 ? String.fromCharCode(parseInt(h, 16)) : ''); };
  const plus = (s: string, n: number) => s.slice(0, -1) + String.fromCharCode(s.charCodeAt(s.length - 1) + n);
  for (const m of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const p of m[1].matchAll(/<([\da-f\s]+)>\s*<([\da-f\s]*)>/gi)) out.set(parseInt(p[1].replace(/\s/g, ''), 16), str(p[2]));
  for (const m of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) for (const p of m[1].matchAll(/<([\da-f]+)>\s*<([\da-f]+)>\s*(?:<([\da-f\s]+)>|\[([^\]]*)\])/gi)) {
    const a = parseInt(p[1], 16), b = Math.min(parseInt(p[2], 16), a + 65535);
    if (p[3]) { const s = str(p[3]); if (s) for (let c = a; c <= b; c++) out.set(c, plus(s, c - a)); }
    else [...p[4].matchAll(/<([\da-f\s]+)>/gi)].forEach((q, i) => { if (a + i <= b) out.set(a + i, str(q[1])); });
  }
  return out;
}

function readFont(dict: PDFDict, obj: PDFRef | PDFDict, key: string): PageFont {
  const sub = get(dict, 'Subtype')?.decodeText?.() ?? '', type0 = sub === 'Type0', type3 = sub === 'Type3';
  const name = get(dict, 'BaseFont')?.decodeText?.() ?? '';
  const desc: PDFDict | undefined = type0 ? get(dict, 'DescendantFonts')?.lookup(0) : dict;
  const fd: PDFDict | undefined = get(desc, 'FontDescriptor');
  const embedded = type3 || ['FontFile', 'FontFile2', 'FontFile3'].some((k) => !!get(fd, k));
  const char = new Map<number, string>(); let trusted = true, width: (c: number) => number;
  const tu = get(dict, 'ToUnicode'); if (tu instanceof PDFStream) try { for (const [c, s] of readToUnicode(latin(streamBytes(tu)))) char.set(c, s); } catch { /* unreadable map */ }
  const enc = get(dict, 'Encoding');
  if (type0) {
    trusted = enc instanceof PDFName && /^Identity-H$/.test(enc.decodeText());
    const dw = nval(get(desc, 'DW'), 1000), ws = new Map<number, number>(), w = get(desc, 'W');
    if (w instanceof PDFArray) for (let i = 0; i < w.size();) {
      const a = nval(w.lookup(i)), n = w.lookup(i + 1);
      if (n instanceof PDFArray) { nums(n).forEach((x, j) => ws.set(a + j, x)); i += 2; }
      else { const b = Math.min(nval(n), a + 65535), x = nval(w.lookup(i + 2)); for (let c = a; c <= b; c++) ws.set(c, x); i += 3; }
    }
    width = (c) => (ws.get(c) ?? dw) / 1000;
  } else {
    const names = new Map<number, string>();
    const base = enc instanceof PDFName ? enc.decodeText() : get(enc instanceof PDFDict ? enc : undefined, 'BaseEncoding')?.decodeText?.() ?? '';
    const symbolic = /symbol|dingbat/i.test(name) || (embedded && !enc);
    if (!symbolic) for (const [c, ch] of winCode) if (base === 'WinAnsiEncoding' || (!base && !embedded && c < 127 && c !== 39 && c !== 96) || (c < 127 && c !== 39 && c !== 96)) names.set(c, charName.get(ch)!);
    if (enc instanceof PDFDict) {
      const d = get(enc, 'Differences'); let c = 0;
      if (d instanceof PDFArray) for (let i = 0; i < d.size(); i++) { const o = d.lookup(i); if (o instanceof PDFNumber) c = o.asNumber(); else if (o instanceof PDFName) names.set(c++, o.decodeText()); }
    }
    for (const [c, n] of names) if (!char.has(c)) {
      const u = /^uni([\dA-F]{4})$/.exec(n), ch = nameChar.get(n) ?? (u ? String.fromCharCode(parseInt(u[1], 16)) : '');
      if (ch) char.set(c, ch);
    }
    const first = nval(get(dict, 'FirstChar')), list = get(dict, 'Widths') instanceof PDFArray ? nums(get(dict, 'Widths')) : null;
    const missing = nval(get(fd, 'MissingWidth')), fm = type3 ? nums(get(dict, 'FontMatrix')) : [], unit = type3 ? fm[0] || 0.001 : 0.001;
    const st = styleOf(name), std = list ? null : StdFont.load(stdName(st.family, st.bold, st.italic) as any);
    width = (c) => std ? (std.getWidthOfGlyph(names.get(c) ?? charName.get(char.get(c) ?? '') ?? 'space') ?? 500) / 1000 : (list![c - first] ?? missing) * unit;
  }
  return { key, obj, name, ...styleOf(name, nval(get(fd, 'Flags')) & (type0 || embedded ? 0x40043 : 0)), bytes: type0 ? 2 : 1, trusted, type3, embedded, width, char };
}

/* ---------- following the drawing instructions ---------- */

export interface Glyph {
  id: string; code: number; font: PageFont;
  m: Mat;            // letter space to page space, origin at the start of the letter
  w: number;         // step to the next letter, in letter space
  tc: number;        // extra letter spacing, in letter space
  hidden: boolean;   // drawn invisibly, as in the text layer behind a scan
  color: Rgb | null;
}
interface OpGlyph { id: string; code: number; back: number; x0: number; x1: number; }
interface TextOp { s: number; e: number; pre: string; parts: ({ n: number } | { gs: OpGlyph[]; bytes: number })[]; tags: { s: number; e: number }[]; ctm: Mat; tlm: Mat; unit: number; }
interface FormOp { s: number; e: number; name: string; stream: PDFRawStream; scan: Scan; }
interface Scan { bytes: Uint8Array; res: PDFDict | undefined; text: TextOp[]; forms: FormOp[]; open: number; }
interface GState { ctm: Mat; font: PageFont | null; fs: number; tc: number; tw: number; th: number; tl: number; rise: number; tr: number; color: Rgb | null; cs: string; }

const cmyk = (c: number, m: number, y: number, k: number): Rgb => [(1 - c) * (1 - k), (1 - m) * (1 - k), (1 - y) * (1 - k)];
type FontCache = Map<any, PageFont>;

function scanStream(bytes: Uint8Array, res: PDFDict | undefined, start: GState, prefix: string, fonts: FontCache, out: Glyph[], depth: number): Scan {
  const lx = new Lexer(bytes), scan: Scan = { bytes, res, text: [], forms: [], open: 0 };
  let g: GState = { ...start }, tm: Mat = [1, 0, 0, 1, 0, 0], tlm: Mat = tm, args: Tok[] = [], opNo = 0, tx = 0; // tx: how far along the current line the pen is
  const stack: GState[] = [], marks: { s: number; e: number }[][] = [];
  const n = (i: number) => (args[i]?.t === 'num' ? (args[i] as any).v as number : 0);
  const all = () => args.filter((a) => a.t === 'num').map((a) => a.v as number);
  const colorOf = (v: number[], cs: string): Rgb | null => {
    if (cs) {
      const o = get(res && get(res, 'ColorSpace'), cs); const fam = o instanceof PDFArray ? (o.lookup(0) as any)?.decodeText?.() : o instanceof PDFName ? o.decodeText() : cs;
      if (!/^(Device|Cal|ICCBased|G$|RGB$|CMYK$)/.test(fam ?? '')) return null;
    }
    return v.length === 1 ? [v[0], v[0], v[0]] : v.length === 3 ? [v[0], v[1], v[2]] : v.length === 4 ? cmyk(v[0], v[1], v[2], v[3]) : null;
  };
  const line = (x: number, y: number) => { tlm = mul([1, 0, 0, 1, x, y], tlm); tm = tlm; tx = 0; };
  const show = (tok: Tok, s: number, e: number, pre: string) => {
    const op: TextOp = { s, e, pre, parts: [], tags: marks.flat(), ctm: g.ctm, tlm, unit: (g.fs * g.th) / 1000 }, f = g.font, no = opNo++;
    let gi = 0;
    for (const p of tok.t === 'arr' ? tok.v : [tok]) {
      if (p.t === 'num') { const d = (-p.v / 1000) * g.fs * g.th; tm = mul([1, 0, 0, 1, d, 0], tm); tx += d; op.parts.push({ n: p.v }); continue; }
      if (p.t !== 'str' || !f) continue;
      const gs: OpGlyph[] = [];
      for (let i = 0; i + f.bytes <= p.v.length; i += f.bytes) {
        const code = f.bytes === 2 ? p.v[i] * 256 + p.v[i + 1] : p.v[i], id = `${prefix}${no}.${gi++}`;
        const w0 = f.width(code), extra = g.tc + (f.bytes === 1 && code === 32 ? g.tw : 0), fs = g.fs || 1;
        const m = mul([g.fs * g.th, 0, 0, g.fs, 0, g.rise], mul(tm, g.ctm));
        out.push({ id, code, font: f, m, w: w0 + extra / fs, tc: g.tc / fs, hidden: g.tr === 3 || g.tr === 7, color: g.color });
        const step = (w0 * g.fs + extra) * g.th;
        gs.push({ id, code, back: -1000 * (w0 + extra / fs), x0: tx, x1: tx + step });
        tm = mul([1, 0, 0, 1, step, 0], tm); tx += step;
      }
      op.parts.push({ gs, bytes: f.bytes });
    }
    scan.text.push(op);
  };
  for (;;) {
    const k = lx.next(); if (!k) break;
    if (k.t !== 'op') { args.push(k); continue; }
    const s = args[0]?.s ?? k.s, last = args[args.length - 1];
    switch (k.v) {
      case 'q': stack.push({ ...g }); break;
      case 'Q': if (stack.length) g = stack.pop()!; break;
      case 'cm': if (args.length >= 6) g.ctm = mul(all() as Mat, g.ctm); break;
      case 'BT': tm = tlm = [1, 0, 0, 1, 0, 0]; tx = 0; break;
      case 'Tf': {
        const fd = get(res, 'Font'), nm = args[0]?.t === 'name' ? args[0].v as string : '', raw = fd instanceof PDFDict ? fd.get(PDFName.of(nm)) : undefined, d = get(fd, nm);
        g.fs = n(1); g.font = null;
        if (d instanceof PDFDict) { if (!fonts.has(d)) fonts.set(d, readFont(d, raw instanceof PDFRef ? raw : d, raw instanceof PDFRef ? raw.tag : prefix + nm)); g.font = fonts.get(d)!; }
        break;
      }
      case 'Tc': g.tc = n(0); break; case 'Tw': g.tw = n(0); break; case 'Tz': g.th = n(0) / 100; break;
      case 'TL': g.tl = n(0); break; case 'Ts': g.rise = n(0); break; case 'Tr': g.tr = n(0); break;
      case 'Td': line(n(0), n(1)); break; case 'TD': g.tl = -n(1); line(n(0), n(1)); break;
      case 'Tm': if (args.length >= 6) { tm = tlm = all() as Mat; tx = 0; } break;
      case 'T*': line(0, -g.tl); break;
      case 'Tj': case 'TJ': if (last) show(last, s, k.e, ''); break;
      case "'": line(0, -g.tl); if (last) show(last, s, k.e, 'T* '); break;
      case '"': g.tw = n(0); g.tc = n(1); line(0, -g.tl); if (last) show(last, s, k.e, `${num(g.tw)} Tw ${num(g.tc)} Tc T* `); break;
      case 'g': case 'rg': case 'k': g.color = colorOf(all(), ''); g.cs = ''; break;
      case 'cs': g.cs = args[0]?.t === 'name' ? args[0].v as string : ''; g.color = /^Pattern$/.test(g.cs) ? null : colorOf([0], g.cs); break;
      case 'sc': case 'scn': g.color = last?.t === 'name' ? null : colorOf(all(), g.cs); break;
      case 'BDC': case 'BMC': {
        const spans: { s: number; e: number }[] = [];
        if (last?.t === 'dict') last.v.forEach((x, i) => { if (x.t === 'name' && /^(ActualText|Alt|E)$/.test(x.v) && last.v[i + 1]) spans.push({ s: x.s, e: last.v[i + 1].e }); });
        marks.push(spans); break;
      }
      case 'EMC': marks.pop(); break;
      case 'ID': lx.skipInlineImage(); break;
      case 'Do': {
        const nm = args[0]?.t === 'name' ? args[0].v as string : '', x = get(get(res, 'XObject'), nm);
        if (x instanceof PDFRawStream && get(x.dict, 'Subtype')?.decodeText?.() === 'Form' && depth < 6) {
          const no = opNo++, mm = nums(get(x.dict, 'Matrix'));
          const inner = { ...g, ctm: mm.length === 6 ? mul(mm as Mat, g.ctm) : g.ctm };
          const child = scanStream(streamBytes(x), get(x.dict, 'Resources') ?? res, inner, `${prefix}${no}/`, fonts, out, depth + 1);
          scan.forms.push({ s, e: k.e, name: nm, stream: x, scan: child });
        }
        break;
      }
    }
    args = [];
  }
  scan.open = stack.length;
  return scan;
}

function pageBytes(page: PDFPage): Uint8Array {
  const c = page.node.Contents(), list: Uint8Array[] = [];
  if (c instanceof PDFArray) for (let i = 0; i < c.size(); i++) list.push(streamBytes(c.lookup(i))); else if (c) list.push(streamBytes(c));
  const out = new Uint8Array(list.reduce((a, b) => a + b.length + 1, 0)); let p = 0;
  for (const b of list) { out.set(b, p); p += b.length; out[p++] = 10; }
  return out;
}

export function scanPage(page: PDFPage): { scan: Scan; glyphs: Glyph[] } {
  const glyphs: Glyph[] = [];
  const g: GState = { ctm: [1, 0, 0, 1, 0, 0], font: null, fs: 1, tc: 0, tw: 0, th: 1, tl: 0, rise: 0, tr: 0, color: [0, 0, 0], cs: '' };
  return { scan: scanStream(pageBytes(page), page.node.Resources(), g, '', new Map(), glyphs, 0), glyphs };
}

/* ---------- lines of text ---------- */

export interface Line {
  text: string; m: Mat;          // start of the line and its direction; m is scaled by the letter size
  size: number; width: number;   // in points along the line
  rtl: boolean; glyphs: Glyph[]; quad: { x: number; y: number }[];
}

/** Join the pieces pdf.js reports into lines people would call one line, and find the letters behind each. */
export function buildLines(items: any[], glyphs: Glyph[]): Line[] {
  type L = { text: string; m: Mat; size: number; ux: number; uy: number; end: number; rtl: boolean };
  const raw: L[] = []; let cur: L | null = null;
  for (const it of items) {
    if (typeof it.str !== 'string' || !it.str) { continue; }
    const m = it.transform as Mat, size = Math.hypot(m[2], m[3]) || it.height || 1, a = Math.hypot(m[0], m[1]) || 1, ux = m[0] / a, uy = m[1] / a;
    if (cur) {
      const dx = m[4] - cur.m[4], dy = m[5] - cur.m[5], along = dx * cur.ux + dy * cur.uy, off = Math.abs(dy * cur.ux - dx * cur.uy), gap = along - cur.end;
      const small = Math.min(size, cur.size);
      if (Math.abs(ux * cur.uy - uy * cur.ux) < 0.02 && ux * cur.ux + uy * cur.uy > 0 && off < 0.25 * small && gap > -0.35 * small && gap < 1.1 * small && (Math.abs(size - cur.size) < 0.12 * cur.size || !it.str.trim()) && it.dir !== 'rtl' && !cur.rtl) {
        if (gap > 0.15 * small && !/\s$/.test(cur.text) && !/^\s/.test(it.str)) cur.text += ' ';
        cur.text += it.str; cur.end = Math.max(cur.end, along + it.width); continue;
      }
    }
    if (!it.str.trim()) continue;
    cur = { text: it.str, m: [...m] as Mat, size, ux, uy, end: it.width, rtl: it.dir === 'rtl' }; raw.push(cur);
  }
  const lines: Line[] = [], taken = new Set<string>();
  for (const l of raw) {
    // Some files fake bold by printing a line twice, a hair apart.
    if (lines.some((p) => p.text.trim() === l.text.trim() && Math.hypot(p.m[4] - l.m[4], p.m[5] - l.m[5]) < 0.12 * l.size)) continue;
    const mine = glyphs.filter((g) => {
      if (taken.has(g.id) || !g.font.trusted) return false;
      const p = at(g.m, g.w / 2, 0), dx = p.x - l.m[4], dy = p.y - l.m[5], along = dx * l.ux + dy * l.uy;
      return Math.abs(dy * l.ux - dx * l.uy) < 0.22 * l.size && along > -0.05 * l.size && along < l.end + 0.02 * l.size;
    });
    mine.forEach((g) => taken.add(g.id));
    const px = -l.uy * Math.sign(l.m[0] * l.m[3] - l.m[1] * l.m[2] || 1), py = l.ux * Math.sign(l.m[0] * l.m[3] - l.m[1] * l.m[2] || 1);
    const pt = (u: number, v: number) => ({ x: l.m[4] + u * l.ux + v * px, y: l.m[5] + u * l.uy + v * py });
    const lo = -0.26 * l.size, hi = 0.92 * l.size;
    lines.push({ text: l.text.replace(/\s+$/, ''), m: l.m, size: l.size, width: l.end, rtl: l.rtl, glyphs: mine, quad: [pt(0, lo), pt(l.end, lo), pt(l.end, hi), pt(0, hi)] });
  }
  return lines;
}

/** Which letters of the line's text each glyph stands for, or null when they do not match up one to one. */
export function mapLine(l: Line): { g: Glyph; s: number; e: number }[] | null {
  if (l.rtl || !l.glyphs.length) return null;
  const a = Math.hypot(l.m[0], l.m[1]) || 1, along = (g: Glyph) => (g.m[4] * l.m[0] + g.m[5] * l.m[1]) / a;
  const out: { g: Glyph; s: number; e: number }[] = [], T = l.text, sorted = l.glyphs.map((g) => ({ g, x: along(g) })).sort((x, y) => x.x - y.x);
  let p = 0;
  for (const { g } of sorted) {
    const ch = g.font.char.get(g.code)?.normalize('NFKC') ?? '';
    if (!ch.trim()) { const sp = p < T.length && /\s/.test(T[p]); if (!ch && !sp) return null; out.push({ g, s: p, e: p + (sp ? 1 : 0) }); if (sp) p++; continue; }
    while (p < T.length && /\s/.test(T[p]) && ch[0] !== T[p]) p++;
    let q = p, acc = ''; while (q < T.length && acc.length < ch.length) acc += T[q++].normalize('NFKC');
    if (acc !== ch) return null;
    out.push({ g, s: p, e: q }); p = q;
  }
  return p >= T.trimEnd().length ? out : null;
}

export interface Plan { erase: string[]; runs: Run[]; width: number; missing?: string; textAt?: number; anchor?: Edit['anchor']; std?: { text: string; m: Mat; font: PageFont; color: Rgb }; }
/**
 * Change a line to `words` touching as little as possible: letters that stay the same keep their own font and
 * place, only the changed part is written again, and what follows it moves along if the width changed.
 */
export function planLine(l: Line, words: string, o: { used: (f: PageFont) => Set<number> | undefined; stdWidth: (text: string, f: PageFont) => number; scale?: number; shift?: [number, number]; color?: Rgb; ink: Rgb }, whole = false): Plan | null {
  const map = mapLine(l); if (!map) return null;
  const T = l.text, a = Math.hypot(l.m[0], l.m[1]) || 1, ux = l.m[0] / a, uy = l.m[1] / a, k = o.scale ?? 1, [sx, sy] = o.shift ?? [0, 0];
  const all = whole || k !== 1 || !!sx || !!sy || !!o.color;
  let p = 0, q = 0;
  while (p < T.length && p < words.length && T[p] === words[p]) p++;
  while (q < T.length - p && q < words.length - p && T[T.length - 1 - q] === words[words.length - 1 - q]) q++;
  const inside = (i: number) => map.some((x) => x.s < i && x.e > i);
  while (p > 0 && inside(p)) p--; while (q > 0 && inside(T.length - q)) q--;
  const x0 = (g: Glyph) => g.m[4] * ux + g.m[5] * uy, x1 = (g: Glyph) => { const e = at(g.m, g.w, 0); return e.x * ux + e.y * uy; };
  const place = (m: Mat, move: number): Mat => { // scaled about the start of the line, then moved
    const dx = m[4] - l.m[4], dy = m[5] - l.m[5];
    return [m[0] * k, m[1] * k, m[2] * k, m[3] * k, l.m[4] + dx * k + ux * move * k + sx, l.m[5] + dy * k + uy * move * k + sy];
  };
  const work = () => {
    const cut = map.filter((x) => x.e > p && x.s < T.length - q && (x.e > x.s || (x.s > p && x.s < T.length - q))), before = map.filter((x) => x.e <= p && !cut.includes(x)), after = map.filter((x) => x.s >= T.length - q && !cut.includes(x) && !before.includes(x));
    const mid = words.slice(p, words.length - q), prev = before[before.length - 1]?.g, ref = (cut.find((x) => x.g.font.char.get(x.g.code)?.trim()) ?? cut[0])?.g ?? prev ?? after[0].g;
    // Where the changed part starts and ended.
    const spaceGap = !cut.length && prev && /\s$/.test(T.slice(0, p)) && prev.font.char.get(prev.code)?.trim();
    const from = cut.length ? x0(cut[0].g) : prev ? (spaceGap && after.length ? x0(after[0].g) : x1(prev)) : x0(after[0].g);
    const to = cut.length ? x1(cut[cut.length - 1].g) : from;
    return { cut, before, after, mid, ref, from, to };
  };
  let w = work(), codes: (number | null)[] = [], missing: string | undefined, std: Plan['std'], wide = 0;
  if (w.mid) {
    const r = encodeOwn(w.mid, w.ref.font, o.used(w.ref.font));
    if ('codes' in r) { codes = r.codes; wide = ownWidth(codes, w.ref.font, w.ref.tc) * Math.hypot(w.ref.m[0], w.ref.m[1]); }
    else {
      // The font lacks a letter: write the whole word in the standard font, so one word never mixes two.
      missing = r.missing;
      while (p > 0 && !/\s/.test(T[p - 1])) p--; while (q > 0 && !/\s/.test(T[T.length - q])) q--;
      w = work(); wide = o.stdWidth(w.mid, w.ref.font) * l.size;
    }
  }
  const start = at([ux, uy, -uy, ux, 0, 0], w.from - (w.ref.m[4] * ux + w.ref.m[5] * uy), 0), base = (m: Mat): Mat => [m[0], m[1], m[2], m[3], w.ref.m[4] + start.x, w.ref.m[5] + start.y];
  const move = w.from + wide - w.to;
  // A longer line is written again as a whole on top of the page: in place, a table cell's edge could cut it off.
  if (!all && move > 0.02 * l.size) return planLine(l, words, o, true);
  const color = o.color ?? w.ref.color ?? o.ink, runs: Run[] = [], shifted = Math.abs(move) > 0.01 * l.size ? w.after : [];
  const again = (list: typeof map, by: number) => { for (const { g } of list) if (g.font.char.get(g.code) !== ' ') runs.push({ glyph: g.id, codes: [g.code], tc: 0, m: place(g.m, by), color: o.color ?? g.color ?? o.ink }); };
  if (all) again(w.before, 0);
  const textAt = runs.length;
  if (w.mid && missing !== undefined) {
    const up = Math.hypot(l.m[2], l.m[3]) || 1, s = l.size;
    std = { text: w.mid, m: place(base([ux * s, uy * s, (l.m[2] / up) * s, (l.m[3] / up) * s, 0, 0]), 0), font: w.ref.font, color };
  } else if (codes.length) runs.push({ glyph: w.ref.id, codes, tc: w.ref.tc, m: place(base(w.ref.m), 0), color });
  if (all) again(w.after, shifted.length ? move : 0); else again(shifted, move);
  const erase = (all ? map : [...w.cut, ...shifted]).map((x) => x.g.id);
  const anchor = all ? undefined : w.cut.length ? { id: w.cut[0].g.id, after: false } : { id: w.ref.id, after: w.before.length > 0 };
  return { erase, runs, textAt, anchor, width: (l.width + (w.after.length || w.cut.length || w.mid ? move : 0)) * k, missing, std };
}

/** Codes that write `text` in the PDF's own font, or the first letter that font does not hold. A space can be a plain gap (null). */
export function encodeOwn(text: string, font: PageFont, used: Set<number> | undefined): { codes: (number | null)[] } | { missing: string } {
  const back = new Map<string, number>();
  for (const [c, ch] of font.char) if (!font.embedded || used?.has(c)) if (!back.has(ch)) back.set(ch, c);
  const codes: (number | null)[] = [];
  for (const ch of text) { const c = back.get(ch); if (c !== undefined) codes.push(c); else if (/\s/.test(ch)) codes.push(null); else return { missing: ch }; }
  return { codes };
}
export const ownWidth = (codes: (number | null)[], f: PageFont, tc: number) => codes.reduce<number>((a, c) => a + (c === null ? 0.27 : f.width(c)) + tc, 0);

/* ---------- edits ---------- */

export interface Picture { bytes: Uint8Array; type: 'png' | 'jpg'; }
/** Letters written with the font of an existing letter (`glyph`); null is a gap the size of a space. */
export interface Run { glyph: string; codes: (number | null)[]; tc: number; m: Mat; color: Rgb; }
export interface Edit {
  id: number; page: number; kind: 'line' | 'text' | 'pic' | 'cover' | 'mark';
  erase: string[];                                   // ids of letters to take out
  cover?: { quad: { x: number; y: number }[]; color: Rgb };
  text?: string; m?: Mat;                            // start of the new words; one letter size high
  runs?: Run[];                                      // words in the PDF's own fonts
  textAt?: number;                                   // how many runs come before `text` or its picture, in reading order
  anchor?: { id: string; after: boolean };           // write the words where this letter was, so the reading order is kept
  family?: Family; bold?: boolean; italic?: boolean; color?: Rgb;
  pic?: Picture; pm?: Mat;                           // picture (or words as a picture) on the unit square
}

const quadPath = (q: { x: number; y: number }[]) => q.map((p, i) => `${num(p.x)} ${num(p.y)} ${i ? 'l' : 'm'}`).join(' ') + ' h f';
const hex = (n: number, bytes: number) => n.toString(16).padStart(bytes * 2, '0');

function cloneRes(doc: PDFDocument, res: PDFDict | undefined): PDFDict {
  const out = res ? res.clone(doc.context) : doc.context.obj({});
  for (const k of ['Font', 'XObject', 'ExtGState']) { const d = get(out, k); out.set(PDFName.of(k), d instanceof PDFDict ? d.clone(doc.context) : doc.context.obj({})); }
  return out;
}

/** Write a stream again without the erased letters. Everything after them stays exactly where it was. */
function rewrite(doc: PDFDocument, scan: Scan, gone: Set<string>, res: PDFDict, put: Map<string, { before: string; after: string }>): Uint8Array {
  const cuts: { s: number; e: number; t: string }[] = [], tags = new Set<string>();
  for (const op of scan.text) {
    if (!op.parts.some((p) => 'gs' in p && p.gs.some((g) => gone.has(g.id) || put.has(g.id)))) continue;
    let t = '';
    // Step out of the text block, write the new words in page space, and carry on at the same spot.
    const [a, b, c, d, e, f] = op.ctm, det = a * d - b * c, back = [d / det, -b / det, -c / det, a / det, (c * f - d * e) / det, (b * e - a * f) / det].map((v) => String(Number(v.toPrecision(9)))).join(' ');
    const aside = (what: string, x: number) => { t += `] TJ ET q ${back} cm ${what} Q BT ${op.tlm.map(num).join(' ')} Tm [${num(-x / (op.unit || 1))} `; };
    for (const p of op.parts) {
      if ('n' in p) { t += num(p.n) + ' '; continue; }
      let run = '';
      const flush = () => { if (run) { t += `<${run}>`; run = ''; } };
      for (const g of p.gs) {
        const w = put.get(g.id);
        if (w?.before) { flush(); aside(w.before, g.x0); }
        if (gone.has(g.id)) { flush(); t += num(g.back) + ' '; } else run += hex(g.code, p.bytes);
        if (w?.after) { flush(); aside(w.after, g.x1); }
      }
      if (run) t += `<${run}>`;
    }
    cuts.push({ s: op.s, e: op.e, t: `${op.pre}[${t}] TJ` });
    for (const g of op.tags) if (!tags.has(g.s + '')) { tags.add(g.s + ''); cuts.push({ ...g, t: ' ' }); }
  }
  scan.forms.forEach((f, i) => {
    const has = (s: Scan): boolean => s.text.some((o) => o.parts.some((p) => 'gs' in p && p.gs.some((g) => gone.has(g.id)))) || s.forms.some((x) => has(x.scan));
    if (!has(f.scan)) return;
    const r = cloneRes(doc, f.scan.res), bytes = rewrite(doc, f.scan, gone, r, put), st = doc.context.flateStream(bytes);
    for (const [k, v] of f.stream.dict.entries()) if (!/^\/(Length|Filter|DecodeParms|Resources)$/.test(k.toString())) st.dict.set(k, v);
    st.dict.set(PDFName.of('Resources'), r);
    const nm = `${f.name}FbE${i}`; (get(res, 'XObject') as PDFDict).set(PDFName.of(nm), doc.context.register(st));
    cuts.push({ s: f.s, e: f.e, t: `${PDFName.of(nm).toString()} Do` });
  });
  cuts.sort((a, b) => a.s - b.s);
  const parts: Uint8Array[] = []; let p = 0; const enc = new TextEncoder();
  for (const c of cuts) { if (c.s < p) continue; parts.push(scan.bytes.subarray(p, c.s), enc.encode(' ' + c.t + ' ')); p = c.e; }
  parts.push(scan.bytes.subarray(p));
  const out = new Uint8Array(parts.reduce((a, b) => a + b.length, 0)); let q = 0;
  for (const b of parts) { out.set(b, q); q += b.length; }
  return out;
}

/** Make the edits on one page of `doc` (a fresh copy of the original). */
export async function applyEdits(doc: PDFDocument, page: PDFPage, edits: Edit[]) {
  if (!edits.length) return;
  const { scan, glyphs } = scanPage(page), byId = new Map(glyphs.map((g) => [g.id, g]));
  const res = cloneRes(doc, page.node.Resources());
  const gone = new Set(edits.flatMap((e) => e.erase));
  const put = new Map<string, { before: string; after: string }>(), under: string[] = [], over: string[] = [], names = new Map<string, string>(); let k = 0;
  const add = (kind: string, v: any) => { const n = `FbE${kind[0]}${k++}`; (get(res, kind) as PDFDict).set(PDFName.of(n), v); return n; };
  for (const e of edits) {
    if (e.cover) {
      const gs = e.kind === 'mark' ? `/${add('ExtGState', doc.context.obj({ Type: 'ExtGState', BM: 'Multiply' }))} gs ` : '';
      (e.kind === 'line' ? under : over).push(`q ${gs}${e.cover.color.map(num).join(' ')} rg ${quadPath(e.cover.quad)} Q`);
    }
    const parts: string[] = [];
    for (const r of e.runs ?? []) {
      const f = byId.get(r.glyph)?.font; if (!f) { parts.push(''); continue; }
      if (!names.has(f.key)) names.set(f.key, add('Font', f.obj));
      const t = r.codes.map((c) => (c === null ? '-270 ' : `<${hex(c, f.bytes)}>`)).join('');
      parts.push(`BT /${names.get(f.key)} 1 Tf ${num(r.tc)} Tc 0 Tw 100 Tz 0 Ts 0 Tr ${r.color.map(num).join(' ')} rg ${r.m.map(num).join(' ')} Tm [${t}] TJ ET`);
    }
    let words = '';
    if (e.pic && e.pm) {
      const img = e.pic.type === 'png' ? await doc.embedPng(e.pic.bytes) : await doc.embedJpg(e.pic.bytes);
      words = `q ${e.pm.map(num).join(' ')} cm /${add('XObject', img.ref)} Do Q`;
    } else if (e.text && e.m) {
      const f = await doc.embedFont(stdName(e.family ?? 'sans', !!e.bold, !!e.italic)), fn = add('Font', f.ref), m = e.m, c = (e.color ?? [0, 0, 0]).map(num).join(' ');
      words = e.text.split('\n').map((ln, i) => (ln ? `BT /${fn} 1 Tf 0 Tc 0 Tw 100 Tz 0 Ts 0 Tr ${c} rg ${[...m.slice(0, 4), m[4] - 1.25 * i * m[2], m[5] - 1.25 * i * m[3]].map(num).join(' ')} Tm ${f.encodeText(ln)} Tj ET` : '')).join(' ');
    }
    if (words) parts.splice(e.textAt ?? parts.length, 0, words);
    if (!parts.length) continue;
    const all = parts.join(' '), an = e.anchor && byId.get(e.anchor.id);
    // Words inside a reusable part of the page (a form) go at the end: it may be shown in more than one place.
    if (an && !an.id.includes('/')) { const w = put.get(an.id) ?? { before: '', after: '' }; w[e.anchor!.after ? 'after' : 'before'] += ' ' + all; put.set(an.id, w); } else over.push(`q ${all} Q`);
  }
  const body = rewrite(doc, scan, gone, res, put);
  const enc = new TextEncoder(), a = enc.encode('q\n'), z = enc.encode('\n' + 'Q '.repeat(scan.open + 1) + '\n' + [...under, ...over].join('\n') + '\n');
  const out = new Uint8Array(a.length + body.length + z.length); out.set(a); out.set(body, a.length); out.set(z, a.length + body.length);
  page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(out)));
  page.node.set(PDFName.of('Resources'), res);
  page.node.delete(PDFName.of('Thumb'));
}

/** Drop everything the file no longer uses, so the replaced text is not left behind in it. */
export function dropUnused(doc: PDFDocument) {
  const ctx = doc.context, seen = new Set<string>(), todo: any[] = [ctx.trailerInfo.Root, ctx.trailerInfo.Info, ctx.trailerInfo.Encrypt];
  while (todo.length) {
    const o = todo.pop(); if (!o) continue;
    if (o instanceof PDFRef) { if (!seen.has(o.tag)) { seen.add(o.tag); todo.push(ctx.lookup(o)); } }
    else if (o instanceof PDFDict) todo.push(...o.values());
    else if (o instanceof PDFArray) todo.push(...o.asArray());
    else if (o instanceof PDFStream) todo.push(o.dict);
  }
  for (const [ref] of ctx.enumerateIndirectObjects()) if (!seen.has(ref.tag)) ctx.delete(ref);
}

export async function saveEdited(bytes: Uint8Array, edits: Edit[]): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false }), pages = doc.getPages();
  for (const i of new Set(edits.map((e) => e.page))) await applyEdits(doc, pages[i], edits.filter((e) => e.page === i));
  await doc.flush(); dropUnused(doc);
  return doc.save({ addDefaultPage: false, updateFieldAppearances: false });
}

/** One page of the original with its edits, for the picture on screen. */
export async function previewPage(src: PDFDocument, index: number, edits: Edit[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create(), [p] = await doc.copyPages(src, [index]); doc.addPage(p);
  await applyEdits(doc, p, edits);
  return doc.save({ useObjectStreams: false, updateFieldAppearances: false });
}

/** Words the standard PDF fonts cannot write (Hindi, Arabic, emoji...), drawn sharp as a picture. Sizes are in letter heights. */
export function textPicture(text: string, o: { family: Family; bold: boolean; italic: boolean; color: Rgb }) {
  const px = 96, c = document.createElement('canvas'), g = c.getContext('2d')!, lines = text.split('\n');
  const font = `${o.italic ? 'italic ' : ''}${o.bold ? 'bold ' : ''}${px}px ${{ sans: 'system-ui, sans-serif', serif: 'serif', mono: 'monospace' }[o.family]}`;
  g.font = font; const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 8;
  c.width = Math.min(8000, Math.ceil(w)); c.height = Math.ceil(px * (1.5 + 1.25 * (lines.length - 1)));
  g.font = font; g.fillStyle = `rgb(${o.color.map((v) => Math.round(v * 255)).join(',')})`;
  lines.forEach((l, i) => g.fillText(l, 4, px * (1.1 + 1.25 * i)));
  const bin = atob(c.toDataURL('image/png').split(',')[1]);
  return { bytes: Uint8Array.from(bin, (ch) => ch.charCodeAt(0)), w: c.width / px, h: c.height / px, up: 1.1 };
}
