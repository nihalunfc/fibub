// Dyslexia-friendly reader: reading settings, tints and an approximate syllable splitter. Plain TypeScript, no DOM.
export type Settings = { font: string; size: number; letter: number; word: number; line: number; width: number; para: number; tint: string; ruler: boolean; breaks: 'off' | 'dots' | 'hyphens'; bold: boolean };

export const FONTS: Record<string, string> = {
  arial: 'Arial, Helvetica, sans-serif', verdana: 'Verdana, Geneva, sans-serif', tahoma: 'Tahoma, Geneva, sans-serif', calibri: 'Calibri, Candara, "Segoe UI", sans-serif',
  trebuchet: '"Trebuchet MS", Helvetica, sans-serif', system: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
};
/** Background and text colours (all dark text on a soft background, contrast above 7:1). */
export const TINTS: Record<string, { name: string; bg: string; ink: string }> = {
  cream: { name: 'Cream', bg: '#fbf5e1', ink: '#1c1c1c' }, white: { name: 'White', bg: '#ffffff', ink: '#111111' }, yellow: { name: 'Pale yellow', bg: '#fdf8c8', ink: '#1c1c1c' },
  blue: { name: 'Pale blue', bg: '#dbeaf7', ink: '#14202b' }, green: { name: 'Pale green', bg: '#dff0dc', ink: '#16241a' }, pink: { name: 'Pale pink', bg: '#f8e1e6', ink: '#2a1a1e' },
  grey: { name: 'Soft grey', bg: '#e6e6e6', ink: '#161616' }, dark: { name: 'Dark (light text)', bg: '#1d1d1d', ink: '#ececec' },
};
/** Starting values follow the British Dyslexia Association style guide: sans serif, about 1.5 line spacing, letter spacing about 35% of the average letter width, left aligned, cream background. */
export const DEFAULTS: Settings = { font: 'arial', size: 19, letter: 0.12, word: 0.35, line: 1.5, width: 65, para: 1, tint: 'cream', ruler: false, breaks: 'off', bold: false };
export const LIMITS = { size: [14, 40], letter: [0, 0.4], word: [0, 1.2], line: [1.2, 2.4], width: [30, 100], para: [0.5, 2.5] } as const;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
/** Fix up anything read from storage or a file so a bad value can never break the page. */
export function sanitize(o: any): Settings {
  const d = DEFAULTS, g = (k: keyof typeof LIMITS) => clamp(Number(o?.[k]), LIMITS[k][0], LIMITS[k][1]);
  const has = (k: string) => o && o[k] !== undefined && Number.isFinite(Number(o[k]));
  const n = (k: keyof typeof LIMITS) => (has(k) ? g(k) : (d as any)[k]);
  return {
    font: o?.font in FONTS ? o.font : d.font, size: n('size'), letter: n('letter'), word: n('word'), line: n('line'), width: n('width'), para: n('para'),
    tint: o?.tint in TINTS ? o.tint : d.tint, ruler: !!o?.ruler, breaks: ['off', 'dots', 'hyphens'].includes(o?.breaks) ? o.breaks : 'off', bold: !!o?.bold,
  };
}

const V = /[aeiouyAEIOUY]/;
const BLEND = ['str', 'st', 'sp', 'sc', 'sk', 'sm', 'sn', 'th', 'ch', 'sh', 'ph', 'wh', 'tw', 'pl', 'bl', 'cl', 'fl', 'gl', 'sl', 'br', 'cr', 'dr', 'fr', 'gr', 'pr', 'tr'];
/**
 * Split a word into syllable-like chunks with a simple rule (about right for English, not a dictionary): a break
 * goes between two vowel groups, before a single consonant (re-ceive), or between two consonants (mon-ster).
 * Words under 6 letters, and anything with digits, are left alone.
 */
export function syllables(word: string): string[] {
  if (word.length < 6 || /[^A-Za-z]/.test(word)) return [word];
  const w = word.replace(/(?<=[^aeiouy])e$/i, '\u0001'); // a silent final e stays with the syllable before it
  const parts: string[] = [];
  let cur = '';
  const ch = [...w];
  for (let i = 0; i < ch.length; i++) {
    cur += ch[i];
    if (!V.test(ch[i]) || i === ch.length - 1) continue;
    // at a vowel: look ahead at the consonants then the next vowel
    let j = i + 1;
    if (V.test(ch[j] ?? '')) continue; // vowel group continues
    let k = j; while (k < ch.length && !V.test(ch[k]) && ch[k] !== '\u0001') k++;
    if (k >= ch.length || ch[k] === '\u0001') continue; // no vowel after: the rest belongs here
    const cons = k - j, pair = i > 0 && V.test(ch[i - 1]);
    if (cons === 1) {
      if (pair) { cur += ch[j]; i = j; parts.push(cur); cur = ''; } // two vowels then one consonant: read-ing, meet-ing
      else if (cur.length >= 2) { parts.push(cur); cur = ''; }
    } else if (cons >= 2) {
      const tail = ch.slice(j, k).join('').toLowerCase(), blend = BLEND.find((b) => tail.endsWith(b));
      const keep = blend ? tail.length - blend.length : cons - 1; // consonants that stay with this syllable
      for (let m = 0; m < keep; m++) cur += ch[j + m];
      i = j + keep - 1; if (keep > 0 || cur.length >= 2) { parts.push(cur); cur = ''; }
    }
  }
  if (cur) parts.push(cur);
  const out = parts.map((p) => p.replace(/\u0001/g, 'e'));
  // avoid one-letter chunks at the edges
  while (out.length > 1 && out[out.length - 1].length < 2) out.splice(-2, 2, out.at(-2)! + out.at(-1)!);
  while (out.length > 1 && out[0].length < 2) out.splice(0, 2, out[0] + out[1]);
  return out;
}
/** Put a visible break between syllables of long words: a middle dot, or a hyphen. */
export function breakWords(text: string, mode: 'off' | 'dots' | 'hyphens'): string {
  if (mode === 'off') return text;
  const sep = mode === 'dots' ? '·' : '-';
  return text.replace(/[A-Za-z]{6,}/g, (w) => syllables(w).join(sep));
}
/** Paragraphs from pasted text: blank lines split them, single line breaks inside a paragraph become spaces. */
export function paragraphs(text: string): string[] {
  return text.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
}
export const STORE_KEY = 'fibub-dyslexia-reader-v1';
