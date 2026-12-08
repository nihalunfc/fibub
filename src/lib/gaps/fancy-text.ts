// Unicode text styles from the Mathematical Alphanumeric Symbols block (U+1D400 on) and friends. Pure TypeScript, no DOM.
export type Style = { id: string; name: string; map: (s: string) => string };

const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const a = 'abcdefghijklmnopqrstuvwxyz';
const D = '0123456789';

// Letters that the block leaves reserved because they already existed elsewhere in Unicode.
const HOLES: Record<string, Record<string, number>> = {
  italic: { h: 0x210e },
  script: { B: 0x212c, E: 0x2130, F: 0x2131, H: 0x210b, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211b, e: 0x212f, g: 0x210a, o: 0x2134 },
  fraktur: { C: 0x212d, H: 0x210c, I: 0x2111, R: 0x211c, Z: 0x2128 },
  double: { C: 0x2102, H: 0x210d, N: 0x2115, P: 0x2119, Q: 0x211a, R: 0x211d, Z: 0x2124 },
};

// Build a mapper from the start code points of the capital, small and digit runs (0 means that run is not styled).
function block(holes: string, capStart: number, smallStart: number, digitStart: number) {
  const h = HOLES[holes] || {};
  return (s: string): string => {
    let out = '';
    for (const ch of s) {
      let i: number;
      if (h[ch] !== undefined) out += String.fromCodePoint(h[ch]);
      else if ((i = A.indexOf(ch)) >= 0 && capStart) out += String.fromCodePoint(capStart + i);
      else if ((i = a.indexOf(ch)) >= 0 && smallStart) out += String.fromCodePoint(smallStart + i);
      else if ((i = D.indexOf(ch)) >= 0 && digitStart) out += String.fromCodePoint(digitStart + i);
      else out += ch;
    }
    return out;
  };
}

function fromTable(from: string, to: string[]) {
  const m = new Map<string, string>();
  [...from].forEach((c, i) => m.set(c, to[i]));
  return (s: string, up = false) => [...s].map((c) => m.get(up ? c : c.toLowerCase()) ?? c).join('');
}

const SMALL_FROM = 'abcdefghijklmnopqrstuvwxyz';
const SMALL_TO = ['ᴀ', 'ʙ', 'ᴄ', 'ᴅ', 'ᴇ', 'ꜰ', 'ɢ', 'ʜ', 'ɪ', 'ᴊ', 'ᴋ', 'ʟ', 'ᴍ', 'ɴ', 'ᴏ', 'ᴘ', 'ǫ', 'ʀ', 'ꜱ', 'ᴛ', 'ᴜ', 'ᴠ', 'ᴡ', 'x', 'ʏ', 'ᴢ'];
const smallMap = fromTable(SMALL_FROM, SMALL_TO);

const FLIP_FROM = 'abcdefghijklmnopqrstuvwxyz0123456789.,!?\'"()[]{}<>&_;';
const FLIP_TO = ['ɐ', 'q', 'ɔ', 'p', 'ǝ', 'ɟ', 'ƃ', 'ɥ', 'ᴉ', 'ɾ', 'ʞ', 'l', 'ɯ', 'u', 'o', 'd', 'b', 'ɹ', 's', 'ʇ', 'n', 'ʌ', 'ʍ', 'x', 'ʎ', 'z',
  '0', 'Ɩ', 'ᄅ', 'Ɛ', 'ㄣ', 'ϛ', '9', 'ㄥ', '8', '6', '˙', '\'', '¡', '¿', ',', '„', ')', '(', ']', '[', '}', '{', '>', '<', '⅋', '‾', '⸵'];
const flipMap = fromTable(FLIP_FROM, FLIP_TO);

export function upsideDown(s: string): string {
  return [...s].reverse().map((c) => flipMap(c)).join('');
}

export function fullWidth(s: string): string {
  return [...s].map((c) => {
    const n = c.codePointAt(0) as number;
    if (c === ' ') return '　';
    return n >= 0x21 && n <= 0x7e ? String.fromCodePoint(n + 0xfee0) : c;
  }).join('');
}

export function circled(s: string): string {
  return [...s].map((c) => {
    if (c >= 'A' && c <= 'Z') return String.fromCodePoint(0x24b6 + c.charCodeAt(0) - 65);
    if (c >= 'a' && c <= 'z') return String.fromCodePoint(0x24d0 + c.charCodeAt(0) - 97);
    if (c === '0') return '⓪';
    if (c >= '1' && c <= '9') return String.fromCodePoint(0x2460 + c.charCodeAt(0) - 49);
    return c;
  }).join('');
}

// Squared and negative-circled capitals exist only for A to Z, so lower case is shown as capitals.
function capsOnly(base: number) {
  return (s: string) => [...s].map((c) => {
    const u = c.toUpperCase();
    return u >= 'A' && u <= 'Z' && u.length === 1 ? String.fromCodePoint(base + u.charCodeAt(0) - 65) : c;
  }).join('');
}

export function combine(s: string, mark: string): string {
  return [...s].map((c) => (/\s/.test(c) ? c : c + mark)).join('');
}

export const STYLES: Style[] = [
  { id: 'bold', name: 'Bold', map: block('', 0x1d400, 0x1d41a, 0x1d7ce) },
  { id: 'italic', name: 'Italic', map: block('italic', 0x1d434, 0x1d44e, 0) },
  { id: 'bolditalic', name: 'Bold italic', map: block('', 0x1d468, 0x1d482, 0) },
  { id: 'script', name: 'Script', map: block('script', 0x1d49c, 0x1d4b6, 0) },
  { id: 'boldscript', name: 'Bold script', map: block('', 0x1d4d0, 0x1d4ea, 0) },
  { id: 'fraktur', name: 'Fraktur', map: block('fraktur', 0x1d504, 0x1d51e, 0) },
  { id: 'boldfraktur', name: 'Bold fraktur', map: block('', 0x1d56c, 0x1d586, 0) },
  { id: 'double', name: 'Double-struck', map: block('double', 0x1d538, 0x1d552, 0x1d7d8) },
  { id: 'mono', name: 'Monospace', map: block('', 0x1d670, 0x1d68a, 0x1d7f6) },
  { id: 'sans', name: 'Sans', map: block('', 0x1d5a0, 0x1d5ba, 0x1d7e2) },
  { id: 'sansbold', name: 'Sans bold', map: block('', 0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { id: 'sansitalic', name: 'Sans italic', map: block('', 0x1d608, 0x1d622, 0) },
  { id: 'sansbolditalic', name: 'Sans bold italic', map: block('', 0x1d63c, 0x1d656, 0) },
  { id: 'circled', name: 'Circled', map: circled },
  { id: 'negcircled', name: 'Black circled', map: capsOnly(0x1f150) },
  { id: 'squared', name: 'Squared', map: capsOnly(0x1f130) },
  { id: 'negsquared', name: 'Black squared', map: capsOnly(0x1f170) },
  { id: 'smallcaps', name: 'Small caps', map: (s) => smallMap(s) },
  { id: 'upside', name: 'Upside down', map: upsideDown },
  { id: 'strike', name: 'Strikethrough', map: (s) => combine(s, '̶') },
  { id: 'underline', name: 'Underline', map: (s) => combine(s, '̲') },
  { id: 'fullwidth', name: 'Full-width', map: fullWidth },
];

export function convertAll(text: string): { id: string; name: string; text: string }[] {
  return STYLES.map((st) => ({ id: st.id, name: st.name, text: st.map(text) }));
}
