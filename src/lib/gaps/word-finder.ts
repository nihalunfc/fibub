// Pure word-finder logic. Every function takes the word array (lowercase a-z words).
const TILE: Record<string, number> = {
  a: 1, e: 1, i: 1, o: 1, u: 1, l: 1, n: 1, s: 1, t: 1, r: 1,
  d: 2, g: 2, b: 3, c: 3, m: 3, p: 3, f: 4, h: 4, v: 4, w: 4, y: 4,
  k: 5, j: 8, x: 8, q: 10, z: 10,
};

/** Word game points with standard English tile values. Letters in `blanks` (indexes) score 0. */
export function wordScore(word: string, blankIdx: number[] = []): number {
  let s = 0;
  for (let i = 0; i < word.length; i++) if (!blankIdx.includes(i)) s += TILE[word[i]] || 0;
  return s;
}

export type Hit = { word: string; score: number };

export function cleanLetters(s: string): string {
  return s.toLowerCase().replace(/[^a-z?]/g, '');
}

/** Words that can be built from the letters ('?' is a blank that stands for any letter). */
export function unscramble(
  words: string[],
  letters: string,
  opts: { minLen?: number; maxLen?: number; contains?: string; useAll?: boolean } = {},
): Hit[] {
  const L = cleanLetters(letters);
  const have: Record<string, number> = {};
  let blanks = 0;
  for (const ch of L) { if (ch === '?') blanks++; else have[ch] = (have[ch] || 0) + 1; }
  const minLen = opts.minLen ?? 2;
  const maxLen = opts.maxLen ?? 99;
  const must = (opts.contains || '').toLowerCase().replace(/[^a-z]/g, '');
  const out: Hit[] = [];
  for (const w of words) {
    if (w.length < minLen || w.length > maxLen || w.length > L.length) continue;
    if (opts.useAll && w.length !== L.length) continue;
    if (must && !w.includes(must)) continue;
    const used: Record<string, number> = {};
    let need = 0;
    const blankIdx: number[] = [];
    for (let i = 0; i < w.length; i++) {
      const c = w[i];
      used[c] = (used[c] || 0) + 1;
      if (used[c] > (have[c] || 0)) { need++; blankIdx.push(i); }
      if (need > blanks) break;
    }
    if (need <= blanks) out.push({ word: w, score: wordScore(w, blankIdx) });
  }
  return out;
}

/** Crossword pattern: ? is one letter, * is any run of letters (also none). */
export function patternRegex(p: string): RegExp | null {
  const c = p.toLowerCase().replace(/[^a-z?*.]/g, '');
  if (!c) return null;
  const re = c.replace(/[?.]/g, '[a-z]').replace(/\*+/g, '[a-z]*');
  return new RegExp('^' + re + '$');
}
export function crossword(words: string[], pattern: string): Hit[] {
  const re = patternRegex(pattern);
  if (!re) return [];
  return words.filter((w) => re.test(w)).map((w) => ({ word: w, score: wordScore(w) }));
}

export type WordleClue = { green: string; yellow: string[]; grey: string };
/** Candidates for a 5-letter puzzle. green: 5 chars, '.' or ' ' for unknown. yellow[i]: letters known to be in the word but not at position i. */
export function wordleFilter(words: string[], clue: WordleClue, len = 5): string[] {
  const g = (clue.green || '').toLowerCase().padEnd(len, '.').slice(0, len);
  const yel = Array.from({ length: len }, (_, i) => ((clue.yellow || [])[i] || '').toLowerCase().replace(/[^a-z]/g, ''));
  const must = new Set<string>();
  for (const y of yel) for (const c of y) must.add(c);
  for (const c of g) if (/[a-z]/.test(c)) must.add(c);
  const grey = new Set((clue.grey || '').toLowerCase().replace(/[^a-z]/g, ''));
  for (const c of must) grey.delete(c);
  return words.filter((w) => {
    if (w.length !== len) return false;
    for (let i = 0; i < len; i++) {
      if (/[a-z]/.test(g[i]) && w[i] !== g[i]) return false;
      if (yel[i].includes(w[i])) return false;
      if (grey.has(w[i])) return false;
    }
    for (const c of must) if (!w.includes(c)) return false;
    return true;
  });
}
/** Rank candidates: letters that appear in many candidates score higher; repeated letters count once. */
export function wordleRank(cands: string[]): { word: string; score: number }[] {
  const freq: Record<string, number> = {};
  for (const w of cands) for (const c of new Set(w)) freq[c] = (freq[c] || 0) + 1;
  return cands
    .map((w) => ({ word: w, score: [...new Set(w)].reduce((a, c) => a + freq[c], 0) }))
    .sort((a, b) => b.score - a.score || a.word.localeCompare(b.word));
}
export function wordleHelper(words: string[], clue: WordleClue) {
  return wordleRank(wordleFilter(words, clue));
}

/** Group hits by length (longest first), each group sorted by points then alphabet. */
export function groupByLength(hits: Hit[]): { len: number; hits: Hit[] }[] {
  const m = new Map<number, Hit[]>();
  for (const h of hits) { const a = m.get(h.word.length) || []; a.push(h); m.set(h.word.length, a); }
  return [...m.entries()].sort((a, b) => b[0] - a[0]).map(([len, hs]) => ({ len, hits: hs.sort((a, b) => b.score - a.score || a.word.localeCompare(b.word)) }));
}
