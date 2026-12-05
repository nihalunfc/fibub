// International Morse code (ITU-R M.1677-1) plus common extras.
export const ITU: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
  N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', ':': '---...', '?': '..--..', "'": '.----.', '-': '-....-', '/': '-..-.', '(': '-.--.-', ')': '-.--.-',
  '"': '.-..-.', '=': '-...-', '+': '.-.-.', '@': '.--.-.',
};
// Not in the ITU list, but widely used.
export const EXTRA: Record<string, string> = { '!': '-.-.--', '&': '.-...', ';': '-.-.-.', _: '..--.-', $: '...-..-' };
const ALL: Record<string, string> = { ...ITU, ...EXTRA };
const REV: Record<string, string> = {};
for (const [k, v] of Object.entries(ALL)) if (!(v in REV)) REV[v] = k;
REV['-.--.'] = '(';
const FOLD: Record<string, string> = { 'À': 'A', 'Á': 'A', 'Â': 'A', 'Ä': 'A', 'Å': 'A', 'È': 'E', 'É': 'E', 'Ê': 'E', 'Ë': 'E', 'Ì': 'I', 'Í': 'I', 'Ò': 'O', 'Ó': 'O', 'Ö': 'O', 'Ù': 'U', 'Ú': 'U', 'Ü': 'U', 'Ñ': 'N', 'Ç': 'C', '‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-' };
export function encode(text: string): { morse: string; skipped: string[] } {
  const skipped: string[] = [];
  const words = text.toUpperCase().split(/\s+/).filter(Boolean).map((w) =>
    [...w].map((ch) => { ch = FOLD[ch] || ch; const m = ALL[ch]; if (!m) { if (!skipped.includes(ch)) skipped.push(ch); return ''; } return m; }).filter(Boolean).join(' ')
  ).filter(Boolean);
  return { morse: words.join(' / '), skipped };
}
export function decode(morse: string): { text: string; unknown: number } {
  const norm = morse.replace(/[•·∙]/g, '.').replace(/[−–—_]/g, '-');
  let unknown = 0;
  const words = norm.trim().split(/\s*(?:\/|\||\s{3,}|\n)\s*/).filter((w) => w.trim());
  const text = words.map((w) => w.trim().split(/\s+/).map((c) => { if (REV[c]) return REV[c]; unknown++; return '?'; }).join('')).join(' ');
  return { text, unknown };
}
// Timing (ARRL/PARIS standard): a dot is 1.2/WPM seconds. Farnsworth stretches only the gaps between letters and words.
export type Seg = { on: boolean; ms: number };
export function schedule(morse: string, charWpm: number, overallWpm: number): Seg[] {
  const c = Math.max(1, charWpm), s = Math.min(Math.max(1, overallWpm), c);
  const dot = 1200 / c;
  const ta = ((60 * c - 37.2 * s) / (c * s)) * 1000; // total extra gap time per PARIS word, ms
  const letterGap = (3 * ta) / 19, wordGap = (7 * ta) / 19;
  const segs: Seg[] = [];
  const words = morse.split(/\s*\/\s*/).filter((w) => w.trim());
  words.forEach((w, wi) => {
    if (wi) segs.push({ on: false, ms: wordGap });
    w.trim().split(/\s+/).forEach((ch, ci) => {
      if (ci) segs.push({ on: false, ms: letterGap });
      [...ch].forEach((sym, si) => {
        if (si) segs.push({ on: false, ms: dot });
        segs.push({ on: true, ms: sym === '-' ? 3 * dot : dot });
      });
    });
  });
  return segs;
}
export const totalMs = (segs: Seg[]) => segs.reduce((a, s) => a + s.ms, 0);
