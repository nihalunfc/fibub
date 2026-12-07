// Text <-> HTML entities, Unicode code points, binary, hex and decimal UTF-8 bytes.
export class EncError extends Error {}
const NAMED: Record<string, string> = { '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot', "'": 'apos', ' ': 'nbsp', '©': 'copy', '®': 'reg', '€': 'euro', '£': 'pound', '¥': 'yen', '¢': 'cent', '°': 'deg', '×': 'times', '÷': 'divide', '…': 'hellip', '—': 'mdash', '–': 'ndash', '™': 'trade' };
export const bytes = (s: string) => Array.from(new TextEncoder().encode(s));
export const cps = (s: string) => Array.from(s).map((c) => c.codePointAt(0)!);
export const toHex = (s: string) => bytes(s).map((b) => b.toString(16).padStart(2, '0')).join(' ');
export const toBin = (s: string) => bytes(s).map((b) => b.toString(2).padStart(8, '0')).join(' ');
export const toDec = (s: string) => bytes(s).join(' ');
export const toUPlus = (s: string) => cps(s).map((c) => 'U+' + c.toString(16).toUpperCase().padStart(4, '0')).join(' ');
export function toEntities(s: string, names = true, all = false): string {
  return Array.from(s).map((c) => {
    const cp = c.codePointAt(0)!;
    if (names && NAMED[c] && (cp > 127 || '&<>"\''.includes(c))) return `&${NAMED[c]};`;
    if (all || cp > 127 || '&<>"\''.includes(c)) return cp > 127 ? `&#x${cp.toString(16).toUpperCase()};` : `&#${cp};`;
    return c;
  }).join('');
}
const fromBytes = (b: number[]) => {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(b)); }
  catch { throw new EncError('These bytes are not valid UTF-8 text (a multi-byte character is cut short or out of order)'); }
};
export type Kind = 'entities' | 'uplus' | 'binary' | 'hex' | 'decimal';
export function detect(s: string): Kind {
  const t = s.trim();
  if (/&#?\w+;/.test(t)) return 'entities';
  if (/(U\+|\\u)[0-9a-f]/i.test(t)) return 'uplus';
  if (/^[01\s,]+$/.test(t) && t.replace(/[\s,]/g, '').length >= 8) return 'binary';
  if (/^(0x)?[0-9a-f\s,]+$/i.test(t) && (/[a-f]/i.test(t) || /0x/i.test(t) || /^[0-9a-f]{2}(\s*[0-9a-f]{2})*$/i.test(t) && !/^[\d\s,]+$/.test(t))) return 'hex';
  if (/^[\d\s,]+$/.test(t)) return 'decimal';
  return 'entities';
}
export function decode(s: string, kind: Kind): string {
  const t = s.trim();
  if (!t) return '';
  if (kind === 'entities') {
    const bad = [...t.matchAll(/&#(x?)([0-9a-f]+);/gi)].find((m) => { const n = parseInt(m[2], m[1] ? 16 : 10); return !(n >= 1 && n <= 0x10ffff) || (n >= 0xd800 && n <= 0xdfff); });
    if (bad) throw new EncError(`${bad[0]} is not a valid character number`);
    const ta = document.createElement('textarea'); ta.innerHTML = t.replace(/</g, '&lt;'); return ta.value;
  }
  if (kind === 'uplus') {
    const out: number[] = []; const re = /(?:U\+|\\u\{?|0x)([0-9a-f]{1,6})\}?/gi; let m, used = 0;
    while ((m = re.exec(t))) { const n = parseInt(m[1], 16); if (n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff)) throw new EncError(`U+${m[1].toUpperCase()} is not a valid Unicode character`); out.push(n); used += m[0].length; }
    if (!out.length) throw new EncError('No code points found. Write them like U+0048 U+0069');
    return String.fromCodePoint(...out);
  }
  if (kind === 'binary') {
    let g = t.split(/[\s,]+/);
    if (g.length === 1 && g[0].length > 8) { if (g[0].length % 8) throw new EncError('A run of bits must be a multiple of 8 long'); g = g[0].match(/.{8}/g)!; }
    const bad = g.find((x) => !/^[01]{1,8}$/.test(x)); if (bad) throw new EncError(`"${bad}" is not a group of up to 8 bits (0 and 1 only)`);
    return fromBytes(g.map((x) => parseInt(x, 2)));
  }
  if (kind === 'hex') {
    let h = t.replace(/0x/gi, ' ').replace(/[\s,]+/g, ' ').trim();
    let g = h.split(' '); if (g.length === 1 && g[0].length > 2) g = g[0].match(/.{1,2}/g)!;
    const bad = g.find((x) => !/^[0-9a-f]{1,2}$/i.test(x)); if (bad) throw new EncError(`"${bad}" is not a hex byte (two digits, 0 to 9 and a to f)`);
    return fromBytes(g.map((x) => parseInt(x, 16)));
  }
  const g = t.split(/[\s,]+/);
  const bad = g.find((x) => !/^\d{1,3}$/.test(x) || Number(x) > 255); if (bad) throw new EncError(`"${bad}" is not a byte (a whole number from 0 to 255)`);
  return fromBytes(g.map(Number));
}
