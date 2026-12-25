// Rhyme finder logic: CMU Pronouncing Dictionary parsing, rhymes and syllable counts. Plain TypeScript, no DOM.
export type Dict = Map<string, string[][]>;

const isVowel = (p: string) => /\d$/.test(p);
const bare = (p: string) => p.replace(/\d$/, '');

export function parseDict(text: string): Dict {
  const d: Dict = new Map();
  for (const line of text.split('\n')) {
    if (!line || line.startsWith(';;;')) continue;
    const i = line.indexOf(' ');
    if (i < 1) continue;
    const word = line.slice(0, i).toLowerCase().replace(/\(\d+\)$/, '');
    const phones = line.slice(i).trim().split(/\s+/);
    if (!phones.length || !phones[0]) continue;
    const list = d.get(word);
    if (list) list.push(phones); else d.set(word, [phones]);
  }
  return d;
}

/** Number of vowel phones. */
export function syllablesOf(phones: string[]): number { return phones.filter(isVowel).length; }

/** Index of the last vowel with primary or secondary stress; falls back to the last vowel, or -1. */
function stressIndex(phones: string[]): number {
  let last = -1, lastAny = -1;
  phones.forEach((p, i) => { if (isVowel(p)) { lastAny = i; if (/[12]$/.test(p)) last = i; } });
  return last >= 0 ? last : lastAny;
}

/** Phones from the last stressed vowel onward, without stress digits ("AH0" becomes "AH"). */
export function rhymePart(phones: string[]): string[] {
  const i = stressIndex(phones);
  return i < 0 ? [] : phones.slice(i).map(bare);
}

const CLASSES: Record<string, string> = {
  P: 'stop', B: 'stop', T: 'stop', D: 'stop', K: 'stop', G: 'stop',
  M: 'nasal', N: 'nasal', NG: 'nasal',
  F: 'fric', V: 'fric', S: 'fric', Z: 'fric', SH: 'fric', ZH: 'fric', TH: 'fric', DH: 'fric', HH: 'fric',
  CH: 'affr', JH: 'affr', L: 'liquid', R: 'liquid', W: 'glide', Y: 'glide',
};

export function consonantClass(p: string | undefined): string { return p ? CLASSES[p] || 'other' : 'none'; }

/** Key for a perfect rhyme: the sounds from the last stressed vowel onward. */
export function perfectKey(phones: string[]): string { return rhymePart(phones).join(' '); }

/** Key for a near rhyme by stressed vowel and the class of the last consonant. */
export function nearKey(phones: string[]): string {
  const r = rhymePart(phones);
  if (!r.length) return '';
  const last = r.length > 1 ? r[r.length - 1] : undefined;
  return r[0] + '|' + consonantClass(last);
}

/** Key for a near rhyme by vowel sounds only (all vowels from the stressed one on). */
export function vowelKey(phones: string[]): string {
  return rhymePart(phones).filter((p) => CLASSES[p] === undefined && p !== 'ER').join(' ') || rhymePart(phones).join(' ');
}

export type Index = { dict: Dict; perfect: Map<string, string[]>; near: Map<string, string[]>; vowel: Map<string, string[]> };

export function buildIndex(dict: Dict): Index {
  const perfect = new Map<string, string[]>(), near = new Map<string, string[]>(), vowel = new Map<string, string[]>();
  const add = (m: Map<string, string[]>, k: string, w: string) => {
    if (!k) return;
    const l = m.get(k);
    if (!l) m.set(k, [w]); else if (l[l.length - 1] !== w && !l.includes(w)) l.push(w);
  };
  for (const [w, variants] of dict) {
    if (!/^[a-z][a-z']*$/.test(w)) continue;
    for (const ph of variants) { add(perfect, perfectKey(ph), w); add(near, nearKey(ph), w); add(vowel, vowelKey(ph), w); }
  }
  return { dict, perfect, near, vowel };
}

export type Rhymes = { word: string; found: boolean; perfect: string[]; near: string[]; syllables: number | null };

export function normalise(word: string): string { return word.toLowerCase().replace(/[^a-z']/g, '').replace(/^'+|'+$/g, ''); }

/** Rhymes for a word. Perfect rhymes share the sounds from the last stressed vowel; near rhymes share the stressed vowel and the last consonant's type, or all the vowel sounds. */
export function findRhymes(idx: Index, input: string): Rhymes {
  const word = normalise(input);
  const variants = idx.dict.get(word);
  if (!variants) return { word, found: false, perfect: [], near: [], syllables: null };
  const perfect = new Set<string>(), near = new Set<string>();
  for (const ph of variants) for (const w of idx.perfect.get(perfectKey(ph)) || []) if (w !== word) perfect.add(w);
  for (const ph of variants) {
    for (const w of idx.near.get(nearKey(ph)) || []) if (w !== word && !perfect.has(w)) near.add(w);
    for (const w of idx.vowel.get(vowelKey(ph)) || []) if (w !== word && !perfect.has(w)) near.add(w);
  }
  return { word, found: true, perfect: [...perfect].sort(), near: [...near].sort(), syllables: syllablesOf(variants[0]) };
}

/** Group words by their syllable count (first pronunciation). */
export function groupBySyllables(dict: Dict, words: string[]): Map<number, string[]> {
  const g = new Map<number, string[]>();
  for (const w of words) {
    const v = dict.get(w);
    if (!v) continue;
    const n = syllablesOf(v[0]);
    const l = g.get(n);
    if (l) l.push(w); else g.set(n, [w]);
  }
  return new Map([...g.entries()].sort((a, b) => a[0] - b[0]));
}

/** Simple estimate for words not in the dictionary: vowel groups, minus a silent final "e". */
export function estimateSyllables(word: string): number {
  let w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length > 2) {
    if (/[^aeiouy]es$/.test(w) && !/(s|x|z|ch|sh|c|g)es$/.test(w)) w = w.slice(0, -2);
    else if (/[^aeiouyl]e$/.test(w)) w = w.slice(0, -1);
    else if (/ed$/.test(w) && !/[td]ed$/.test(w)) w = w.slice(0, -2);
  }
  const groups = w.match(/[aeiouy]+/g);
  return Math.max(1, groups ? groups.length : 1);
}

export type CountedWord = { word: string; syllables: number; estimated: boolean };
export type CountedLine = { text: string; words: CountedWord[]; syllables: number };

export function countLines(dict: Dict, text: string): { lines: CountedLine[]; total: number; words: number; estimated: number } {
  const lines: CountedLine[] = [];
  let total = 0, words = 0, estimated = 0;
  for (const raw of text.split(/\r?\n/)) {
    const ws: CountedWord[] = [];
    for (const m of raw.match(/[A-Za-z][A-Za-z']*/g) || []) {
      const w = normalise(m);
      if (!w) continue;
      let v = dict.get(w);
      if (!v && w.includes("'")) v = dict.get(w.replace(/'/g, ''));
      if (v) ws.push({ word: m, syllables: syllablesOf(v[0]), estimated: false });
      else { ws.push({ word: m, syllables: estimateSyllables(w), estimated: true }); estimated++; }
    }
    const s = ws.reduce((a, b) => a + b.syllables, 0);
    total += s; words += ws.length;
    lines.push({ text: raw, words: ws, syllables: s });
  }
  return { lines, total, words, estimated };
}
