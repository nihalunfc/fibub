// Grade 1 (uncontracted) English braille, Unicode Braille Patterns block (U+2800 to U+283F).
// Dot numbers follow the standard 6-dot cell: dots 1-2-3 down the left, 4-5-6 down the right.
const cell = (dots: string) => String.fromCharCode(0x2800 + [...dots].reduce((s, d) => s | (1 << (+d - 1)), 0));
export const BLANK = '⠀';
const LETTER_DOTS: Record<string, string> = {
  a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245', k: '13', l: '123', m: '134',
  n: '1345', o: '135', p: '1234', q: '12345', r: '1235', s: '234', t: '2345', u: '136', v: '1236', w: '2456', x: '1346', y: '13456', z: '1356',
};
export const LETTERS: Record<string, string> = {};
for (const [k, v] of Object.entries(LETTER_DOTS)) LETTERS[k] = cell(v);
export const DIGIT_LETTER = 'jabcdefghi'; // digit d uses the cell of this letter
export const NUMBER_SIGN = cell('3456');
export const CAPITAL = cell('6');
export const CAPITAL_WORD = cell('6') + cell('6');
export const LETTER_SIGN = cell('56'); // grade 1 indicator: the next cell is a letter, not a digit
// Punctuation (UEB). Some are two cells.
export const PUNCT: Record<string, string> = {
  ',': cell('2'), ';': cell('23'), ':': cell('25'), '.': cell('256'), '!': cell('235'), '?': cell('236'), "'": cell('3'), '-': cell('36'),
  '(': cell('5') + cell('126'), ')': cell('5') + cell('345'), '“': cell('45') + cell('236'), '”': cell('45') + cell('356'),
  '"': cell('45') + cell('236'), '/': cell('456') + cell('34'),
};
const CLOSE_QUOTE = cell('45') + cell('356');
export const DOTS = (c: string) => { const b = c.charCodeAt(0) - 0x2800; return [1, 2, 3, 4, 5, 6].filter((d) => b & (1 << (d - 1))); };

export type Encoded = { braille: string; skipped: string[] };
export function toBraille(text: string): Encoded {
  const skipped: string[] = [];
  let out = '';
  const src = [...text.replace(/[‘’]/g, "'")];
  let numeric = false, openQuote = true;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i], lo = ch.toLowerCase();
    if (/[0-9]/.test(ch)) {
      if (!numeric) { out += NUMBER_SIGN; numeric = true; }
      out += LETTERS[DIGIT_LETTER[+ch]];
      continue;
    }
    if (numeric && (ch === '.' || ch === ',') && /[0-9]/.test(src[i + 1] ?? '')) { out += ch === '.' ? cell('46') : cell('2'); continue; }
    const wasNumeric = numeric; numeric = false;
    if (/[a-z]/.test(lo) && LETTERS[lo] && ch.length === 1 && /[A-Za-z]/.test(ch)) {
      if (wasNumeric && 'abcdefghij'.includes(lo)) out += LETTER_SIGN;
      if (ch !== lo) {
        let j = i; while (j < src.length && /[A-Z]/.test(src[j])) j++;
        const allCapsWord = j - i >= 2 && !/[a-z]/.test(src[j] ?? '');
        if (allCapsWord) { out += CAPITAL_WORD; for (; i < j; i++) out += LETTERS[src[i].toLowerCase()]; i--; continue; }
        out += CAPITAL;
      }
      out += LETTERS[lo];
      continue;
    }
    if (ch === ' ' || ch === ' ') { out += BLANK; openQuote = true; continue; }
    if (ch === '\n' || ch === '\r' || ch === '\t') { out += ch; openQuote = true; continue; }
    if (ch === '"') { out += openQuote ? PUNCT['"'] : CLOSE_QUOTE; openQuote = !openQuote; continue; }
    if (PUNCT[ch]) { out += PUNCT[ch]; continue; }
    if (ch === '–' || ch === '—') { out += cell('36') + cell('36'); continue; }
    if (/[⠀-⣿]/.test(ch)) { out += ch; continue; }
    skipped.push(ch);
  }
  return { braille: out, skipped: [...new Set(skipped)] };
}

const REV_LETTER: Record<string, string> = {};
for (const [k, v] of Object.entries(LETTERS)) REV_LETTER[v] = k;
const REV_DIGIT: Record<string, string> = {};
for (let d = 0; d < 10; d++) REV_DIGIT[LETTERS[DIGIT_LETTER[d]]] = String(d);
const TWO: [string, string][] = [];
const ONE: Record<string, string> = {};
for (const [k, v] of Object.entries(PUNCT)) { if (k === '"') continue; if (v.length === 2) TWO.push([v, k === '“' || k === '”' ? '"' : k]); else ONE[v] = k; }
TWO.push([CLOSE_QUOTE, '"']);
export function fromBraille(braille: string): Encoded {
  const src = [...braille.replace(/ /g, BLANK)];
  const skipped: string[] = [];
  let out = '', numeric = false, capNext = false, capWord = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === BLANK || c === '\n' || c === '\r' || c === '\t') { out += c === BLANK ? ' ' : c; numeric = false; capWord = false; capNext = false; continue; }
    if (!/[⠀-⣿]/.test(c)) { skipped.push(c); continue; }
    if (c === NUMBER_SIGN) { numeric = true; continue; }
    if (c === LETTER_SIGN) { numeric = false; continue; }
    if (c === CAPITAL) { if (src[i + 1] === CAPITAL) { capWord = true; i++; } else capNext = true; continue; }
    if (numeric) {
      if (REV_DIGIT[c]) { out += REV_DIGIT[c]; continue; }
      if (c === cell('46')) { out += '.'; continue; }
      if (c === cell('2')) { out += ','; continue; }
      numeric = false;
    }
    const pair = c + (src[i + 1] ?? '');
    const two = TWO.find(([b]) => b === pair);
    if (two) { out += two[1]; i++; capWord = false; continue; }
    if (c === cell('36') && src[i + 1] === cell('36')) { out += '—'; i++; continue; }
    if (REV_LETTER[c]) { const l = REV_LETTER[c]; out += capNext || capWord ? l.toUpperCase() : l; capNext = false; continue; }
    if (ONE[c]) { out += ONE[c]; capWord = false; continue; }
    skipped.push(c); out += '?';
  }
  return { braille: out, skipped: [...new Set(skipped)] };
}
