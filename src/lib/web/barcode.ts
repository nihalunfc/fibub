// Barcode encoders written for fibub: EAN-13, UPC-A, ISBN-13, Code 128 (sets A, B, C) and Code 39. No DOM.
export type Kind = 'ean13' | 'upca' | 'isbn13' | 'code128' | 'code39';
export type Enc = { ok: true; kind: Kind; text: string; modules: number[]; guards: boolean[]; label: string[]; note: string } | { ok: false; error: string };
// `modules` is one 0/1 per module, 1 = bar. `label` is the human-readable text split into the parts printed under the bars.

export const KIND_INFO: Record<Kind, { name: string; hint: string; example: string }> = {
  ean13: { name: 'EAN-13', hint: '12 or 13 digits. The last (13th) digit is a check digit that is added or checked for you.', example: '400638133393' },
  upca: { name: 'UPC-A', hint: '11 or 12 digits. The last (12th) digit is a check digit that is added or checked for you.', example: '03600029145' },
  isbn13: { name: 'ISBN-13 (books)', hint: 'An ISBN-13 starting 978 or 979, or an old ISBN-10 (it is converted). Dashes are fine.', example: '978-0-306-40615-7' },
  code128: { name: 'Code 128', hint: 'Any letters, digits and symbols from a normal keyboard. Digit runs are packed tightly.', example: 'FIBUB-2026-001' },
  code39: { name: 'Code 39', hint: 'Capital letters, digits, space and - . $ / + % only.', example: 'FIBUB-123' },
};

const sumDigits = (d: string, from: 'ean' | 'upc') => {
  let s = 0;
  for (let i = 0; i < d.length; i++) { const v = +d[i]; const w = from === 'ean' ? (i % 2 === 0 ? 1 : 3) : (i % 2 === 0 ? 3 : 1); s += v * w; }
  return s;
};
// Check digit for 12 EAN digits or 11 UPC digits.
export const eanCheck = (d12: string) => (10 - (sumDigits(d12, 'ean') % 10)) % 10;
export const upcCheck = (d11: string) => (10 - (sumDigits(d11, 'upc') % 10)) % 10;
export const isbn10Check = (d9: string) => { let s = 0; for (let i = 0; i < 9; i++) s += (10 - i) * +d9[i]; const c = (11 - (s % 11)) % 11; return c === 10 ? 'X' : String(c); };

const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const R = L.map((s) => [...s].map((c) => (c === '0' ? '1' : '0')).join(''));
const G = R.map((s) => [...s].reverse().join(''));
const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
const bits = (s: string) => [...s].map(Number);

function ean13Modules(d: string) {
  const parity = PARITY[+d[0]]; const m: number[] = []; const g: boolean[] = [];
  const push = (s: string, guard = false) => { for (const b of bits(s)) { m.push(b); g.push(guard); } };
  push('101', true);
  for (let i = 0; i < 6; i++) push((parity[i] === 'L' ? L : G)[+d[1 + i]]);
  push('01010', true);
  for (let i = 0; i < 6; i++) push(R[+d[7 + i]]);
  push('101', true);
  return { m, g };
}
function upcModules(d: string) {
  const m: number[] = []; const g: boolean[] = [];
  const push = (s: string, guard = false) => { for (const b of bits(s)) { m.push(b); g.push(guard); } };
  push('101', true); for (let i = 0; i < 6; i++) push(L[+d[i]], i === 0); push('01010', true); for (let i = 6; i < 12; i++) push(R[+d[i]], i === 11); push('101', true);
  return { m, g };
}

export function encodeEan13(input: string): Enc {
  const d = input.replace(/[\s-]/g, '');
  if (!/^\d+$/.test(d)) return { ok: false, error: 'EAN-13 uses digits only.' };
  if (d.length !== 12 && d.length !== 13) return { ok: false, error: `EAN-13 needs 12 or 13 digits; you typed ${d.length}.` };
  const c = eanCheck(d.slice(0, 12));
  if (d.length === 13 && +d[12] !== c) return { ok: false, error: `The last digit should be ${c} for ${d.slice(0, 12)}, not ${d[12]}. Remove it to have it added for you.` };
  const full = d.slice(0, 12) + c; const { m, g } = ean13Modules(full);
  return { ok: true, kind: 'ean13', text: full, modules: m, guards: g, label: [full[0], full.slice(1, 7), full.slice(7)], note: `Check digit ${c}.` };
}
export function encodeUpca(input: string): Enc {
  const d = input.replace(/[\s-]/g, '');
  if (!/^\d+$/.test(d)) return { ok: false, error: 'UPC-A uses digits only.' };
  if (d.length !== 11 && d.length !== 12) return { ok: false, error: `UPC-A needs 11 or 12 digits; you typed ${d.length}.` };
  const c = upcCheck(d.slice(0, 11));
  if (d.length === 12 && +d[11] !== c) return { ok: false, error: `The last digit should be ${c} for ${d.slice(0, 11)}, not ${d[11]}. Remove it to have it added for you.` };
  const full = d.slice(0, 11) + c; const { m, g } = upcModules(full);
  return { ok: true, kind: 'upca', text: full, modules: m, guards: g, label: [full[0], full.slice(1, 6), full.slice(6, 11), full[11]], note: `Check digit ${c}.` };
}
export function encodeIsbn13(input: string): Enc {
  const d = input.replace(/[\s-]/g, '').toUpperCase();
  let n = d; let note = '';
  if (/^\d{9}[\dX]$/.test(d)) {
    const c = isbn10Check(d.slice(0, 9));
    if (d[9] !== c) return { ok: false, error: `This ISBN-10 does not check out: its last character should be ${c}.` };
    n = '978' + d.slice(0, 9); n += String(eanCheck(n)); note = `Converted from ISBN-10 ${d}. `;
  } else if (/^\d{13}$/.test(d)) {
    if (!/^97[89]/.test(d)) return { ok: false, error: 'An ISBN-13 starts with 978 or 979.' };
    const c = eanCheck(d.slice(0, 12)); if (+d[12] !== c) return { ok: false, error: `The last digit should be ${c}, not ${d[12]}.` };
  } else if (/^97[89]\d{9}$/.test(d)) { n = d + String(eanCheck(d)); note = 'Check digit added. '; }
  else return { ok: false, error: 'An ISBN has 10 or 13 characters (12 without the check digit).' };
  const { m, g } = ean13Modules(n);
  return { ok: true, kind: 'isbn13', text: n, modules: m, guards: g, label: [n[0], n.slice(1, 7), n.slice(7)], note: note + `ISBN ${n.slice(0, 3)}-${n.slice(3)}.` };
}

// Code 128: widths of bar, space, bar, space, bar, space for values 0 to 105; the stop pattern has seven elements.
const C128 = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
export const code128Patterns = () => C128.slice();
const STARTA = 103, STARTB = 104, STARTC = 105, STOP = 106;

export function code128Values(text: string, force?: 'A' | 'B' | 'C'): number[] | string {
  const vals: number[] = []; let set: 'A' | 'B' | 'C';
  const n = text.length; const digitsRun = (i: number) => { let k = 0; while (i + k < n && text[i + k] >= '0' && text[i + k] <= '9') k++; return k; };
  for (const ch of text) { const c = ch.charCodeAt(0); if (c > 126) return 'Code 128 here covers plain keyboard characters only (no accents or emoji).'; if (c < 32 && force !== 'A') return 'Control characters are not supported here; use letters, digits and symbols.'; }
  if (force) {
    set = force; vals.push(force === 'A' ? STARTA : force === 'B' ? STARTB : STARTC);
    if (force === 'C') { if (!/^\d+$/.test(text) || n % 2) return 'Set C needs an even number of digits.'; for (let i = 0; i < n; i += 2) vals.push(+text.slice(i, i + 2)); }
    else for (const ch of text) { const c = ch.charCodeAt(0); vals.push(force === 'A' ? (c < 32 ? c + 64 : c - 32) : c - 32); }
  } else {
    let i = 0; const first = digitsRun(0);
    if (first >= 4 || (first === n && n >= 2)) { set = 'C'; vals.push(STARTC); } else { set = 'B'; vals.push(STARTB); }
    while (i < n) {
      const d = digitsRun(i);
      if (set === 'C') {
        if (d >= 2) { vals.push(+text.slice(i, i + 2)); i += 2; continue; }
        set = 'B'; vals.push(100); continue;
      }
      if (d >= 6 || (d >= 4 && i + d === n)) { set = 'C'; vals.push(99); continue; }
      vals.push(text.charCodeAt(i) - 32); i++;
    }
  }
  let sum = vals[0]; for (let i = 1; i < vals.length; i++) sum += i * vals[i];
  vals.push(sum % 103, STOP); return vals;
}
export function encodeCode128(input: string, force?: 'A' | 'B' | 'C'): Enc {
  if (!input) return { ok: false, error: 'Type something to encode.' };
  if (input.length > 80) return { ok: false, error: 'Keep Code 128 labels to 80 characters so they stay scannable.' };
  const v = code128Values(input, force); if (typeof v === 'string') return { ok: false, error: v };
  const m: number[] = [];
  for (const val of v) { const p = C128[val]; let bar = 1; for (const w of p) { for (let k = 0; k < +w; k++) m.push(bar); bar ^= 1; } }
  return { ok: true, kind: 'code128', text: input, modules: m, guards: m.map(() => false), label: [input], note: `${v.length - 1} symbols including the start and check character, plus the stop pattern (check value ${v[v.length - 2]}).` };
}

const C39: Record<string, string> = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn', K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', $: 'nwnwnwnnn', '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn', '*': 'nwnnwnwnn' };
export const code39Patterns = () => ({ ...C39 });
const C39SET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%';
export function encodeCode39(input: string, mod43 = false): Enc {
  const t = input.toUpperCase();
  if (!t) return { ok: false, error: 'Type something to encode.' };
  if (t.length > 60) return { ok: false, error: 'Keep Code 39 labels to 60 characters.' };
  for (const ch of t) if (!C39SET.includes(ch)) return { ok: false, error: `Code 39 cannot hold "${ch}". Use capitals, digits, space and - . $ / + % (or choose Code 128).` };
  let full = t; if (mod43) { let s = 0; for (const ch of t) s += C39SET.indexOf(ch); full += C39SET[s % 43]; }
  const m: number[] = [];
  [...('*' + full + '*')].forEach((ch, ci) => {
    if (ci) for (let k = 0; k < 1; k++) m.push(0);
    [...C39[ch]].forEach((w, i) => { const bar = i % 2 === 0 ? 1 : 0; for (let k = 0; k < (w === 'w' ? 3 : 1); k++) m.push(bar); });
  });
  return { ok: true, kind: 'code39', text: full, modules: m, guards: m.map(() => false), label: ['*' + full + '*'], note: mod43 ? `Mod 43 check character "${full.slice(-1)}" added.` : 'Start and stop stars are added automatically.' };
}

export function encode(kind: Kind, text: string, o: { mod43?: boolean } = {}): Enc {
  const t = text.trim();
  if (!t) return { ok: false, error: 'Type the number or text for the barcode.' };
  switch (kind) {
    case 'ean13': return encodeEan13(t);
    case 'upca': return encodeUpca(t);
    case 'isbn13': return encodeIsbn13(t);
    case 'code128': return encodeCode128(text.replace(/^\s+|\s+$/g, ''));
    case 'code39': return encodeCode39(t, !!o.mod43);
  }
}

// ---- Drawing: one layout, used by SVG, canvas and PDF ----
export type Layout = { w: number; h: number; rects: { x: number; y: number; w: number; h: number }[]; texts: { x: number; y: number; t: string; size: number; anchor: 'start' | 'middle' | 'end'; mono: boolean }[] };
export function layout(e: Extract<Enc, { ok: true }>, o: { barH?: number; text?: boolean } = {}): Layout {
  const quiet = e.kind === 'ean13' || e.kind === 'isbn13' || e.kind === 'upca' ? 11 : 10;
  const ean = e.kind === 'ean13' || e.kind === 'isbn13' || e.kind === 'upca';
  const n = e.modules.length; const barH = o.barH ?? (ean ? 58 : Math.max(36, Math.min(80, Math.round(n * 0.2))));
  const fs = ean ? 9 : 8; const showText = o.text !== false; const ext = ean ? 5 : 0;
  const rects: Layout['rects'] = []; let i = 0;
  while (i < n) {
    if (!e.modules[i]) { i++; continue; }
    let j = i; const gd = e.guards[i]; while (j < n && e.modules[j] && e.guards[j] === gd) j++;
    // merge only same-height neighbours; guard and normal bars differ in height
    rects.push({ x: quiet + i, y: 0, w: j - i, h: barH + (gd && showText ? ext : 0) }); i = j;
  }
  const texts: Layout['texts'] = []; const ty = barH + ext + fs + 2;
  if (showText) {
    if (e.kind === 'ean13' || e.kind === 'isbn13') {
      texts.push({ x: quiet - 3, y: ty, t: e.label[0], size: fs, anchor: 'end', mono: true }, { x: quiet + 3 + 21, y: ty, t: e.label[1], size: fs, anchor: 'middle', mono: true }, { x: quiet + 50 + 21, y: ty, t: e.label[2], size: fs, anchor: 'middle', mono: true });
    } else if (e.kind === 'upca') {
      texts.push({ x: quiet - 3, y: ty, t: e.label[0], size: fs, anchor: 'end', mono: true }, { x: quiet + 3 + 17.5, y: ty, t: e.label[1], size: fs, anchor: 'middle', mono: true }, { x: quiet + 50 + 17.5 - 0, y: ty, t: e.label[2], size: fs, anchor: 'middle', mono: true }, { x: quiet + n + 3, y: ty, t: e.label[3], size: fs, anchor: 'start', mono: true });
    } else texts.push({ x: quiet + n / 2, y: ty, t: e.label[0], size: fs, anchor: 'middle', mono: true });
  }
  const extra = e.kind === 'upca' ? 6 : 0;
  return { w: n + quiet * 2 + extra, h: showText ? ty + 4 : barH + 2, rects, texts };
}
const xe = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function toSvg(l: Layout, scale: number): string {
  const W = Math.round(l.w * scale * 100) / 100, H = Math.round(l.h * scale * 100) / 100;
  const r = l.rects.map((q) => `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}"/>`).join('');
  const t = l.texts.map((q) => `<text x="${q.x}" y="${q.y}" font-size="${q.size}" text-anchor="${q.anchor}" font-family="ui-monospace,Menlo,Consolas,monospace">${xe(q.t)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${l.w} ${l.h}"><rect width="${l.w}" height="${l.h}" fill="#fff"/><g fill="#000">${r}${t}</g></svg>`;
}
export function drawCanvas(c: CanvasRenderingContext2D, l: Layout, scale: number) {
  c.fillStyle = '#fff'; c.fillRect(0, 0, l.w * scale, l.h * scale); c.fillStyle = '#000';
  for (const q of l.rects) c.fillRect(q.x * scale, q.y * scale, q.w * scale, q.h * scale);
  for (const q of l.texts) { c.font = `${q.size * scale}px ui-monospace, Menlo, Consolas, monospace`; c.textAlign = q.anchor === 'middle' ? 'center' : q.anchor === 'end' ? 'right' : 'left'; c.fillText(q.t, q.x * scale, q.y * scale); }
}
