// Keyword density: word and phrase counts as plain functions (no DOM).
// Density = how many times the word or phrase appears, divided by the total number of words in the text, x 100.
export const STOP_WORDS = new Set((
  'a about above after again against all am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself yourselves'
).split(' '));

/** Splits text into lower-case words: letters and digits from any language, with inner apostrophes and hyphens kept. */
export const tokenize = (text: string): string[] =>
  (text.toLowerCase().normalize('NFC').replace(/[’‘]/g, "'").match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu) ?? []);

/** The same words, grouped by sentence or line, so a phrase never runs across a full stop or a line break. */
export const segments = (text: string): string[][] => text.split(/[.!?;:\n\r\u2026]+/).map(tokenize).filter((s) => s.length);

export type Row = { phrase: string; count: number; pct: number };
export const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

/** Counts phrases of n words. With skipStop, one-word stop words are left out and longer phrases may not start or end with one. */
export const countPhrases = (segs: string[][], n: number, skipStop = true, minCount = 1): Row[] => {
  const total = segs.reduce((s, w) => s + w.length, 0), m = new Map<string, number>();
  for (const words of segs) for (let i = 0; i + n <= words.length; i++) {
    const g = words.slice(i, i + n);
    if (skipStop && (STOP_WORDS.has(g[0]) || STOP_WORDS.has(g[n - 1]))) continue;
    const k = g.join(' ');
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m.entries()].filter(([, c]) => c >= minCount)
    .map(([phrase, count]) => ({ phrase, count, pct: total ? round((count / total) * 100) : 0 }))
    .sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase));
};

export type Target = { phrase: string; words: number; count: number; pct: number; level: 'none' | 'low' | 'ok' | 'high' | 'empty' };
/** How often a chosen phrase appears. The bands are a rule of thumb, not a search-engine rule. */
export const checkTarget = (segs: string[][], phrase: string): Target => {
  const total = segs.reduce((s, w) => s + w.length, 0);
  const t = tokenize(phrase);
  if (!t.length) return { phrase: '', words: 0, count: 0, pct: 0, level: 'empty' };
  let count = 0;
  for (const words of segs) for (let i = 0; i + t.length <= words.length; i++) if (t.every((w, j) => words[i + j] === w)) count++;
  const pct = total ? round((count / total) * 100) : 0;
  const level = count === 0 ? 'none' : pct < 0.5 ? 'low' : pct <= 3 ? 'ok' : 'high';
  return { phrase: t.join(' '), words: t.length, count, pct, level };
};

export const toCsv = (rows: { n: number; rows: Row[] }[]) => {
  const cell = (v: string | number) => { let s = String(v); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const out = [['Words in phrase', 'Phrase', 'Count', 'Density %']];
  for (const g of rows) for (const r of g.rows) out.push([String(g.n), r.phrase, String(r.count), String(r.pct)]);
  return out.map((r) => r.map(cell).join(',')).join('\n');
};
