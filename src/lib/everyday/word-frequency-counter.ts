// Word frequency counter: counts of words and 2 or 3 word phrases. Plain functions, no DOM.
export const STOP_WORDS = new Set((
  'a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your'
).split(' '));

export type Options = { stop: boolean; minLen: number; numbers: boolean; matchCase: boolean; n: 1 | 2 | 3; minCount: number };
export const DEFAULTS: Options = { stop: false, minLen: 1, numbers: true, matchCase: false, n: 1, minCount: 1 };
export type Row = { phrase: string; count: number; pct: number };

/** Words: letters and digits from any language, inner apostrophes and hyphens kept. */
export const tokenize = (text: string, matchCase = false): string[] => {
  const t = text.normalize('NFC').replace(/[’‘]/g, "'");
  return t.match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu)?.map((w) => (matchCase ? w : w.toLowerCase())) ?? [];
};
/** Words grouped by sentence or line, so a phrase never crosses a full stop. */
export const segments = (text: string, matchCase = false): string[][] => text.split(/[.!?;:\n\r…]+/).map((s) => tokenize(s, matchCase)).filter((s) => s.length);

const isNum = (w: string) => /^[\p{N}]+$/u.test(w);
const keep = (w: string, o: Options) => !(o.stop && STOP_WORDS.has(w.toLowerCase())) && w.length >= o.minLen && !(!o.numbers && isNum(w));
export const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

export function count(text: string, o: Options = DEFAULTS) {
  const segs = segments(text, o.matchCase), total = segs.reduce((s, w) => s + w.length, 0), m = new Map<string, number>();
  for (const words of segs) for (let i = 0; i + o.n <= words.length; i++) {
    const g = words.slice(i, i + o.n);
    // For phrases the first and last word must pass the filters, so "of the" style edges drop out with stop words on.
    if (!keep(g[0], o) || !keep(g[o.n - 1], o)) continue;
    const k = g.join(' ');
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  const rows: Row[] = [...m.entries()].filter(([, c]) => c >= o.minCount).map(([phrase, count]) => ({ phrase, count, pct: total ? round((count / total) * 100) : 0 }));
  const uniqueWords = new Set(segs.flat()).size;
  return { rows, total, uniqueWords };
}
export type Sort = 'count' | 'alpha' | 'length';
export const sortRows = (rows: Row[], by: Sort): Row[] => [...rows].sort((a, b) =>
  by === 'alpha' ? a.phrase.localeCompare(b.phrase) : by === 'length' ? b.phrase.length - a.phrase.length || b.count - a.count || a.phrase.localeCompare(b.phrase) : b.count - a.count || a.phrase.localeCompare(b.phrase));

/** CSV with a rank column; cells that start with = + - @ get a leading apostrophe so spreadsheets do not run them. */
export const toCsv = (rows: Row[]): string => {
  const cell = (s: string) => { const t = /^[=+\-@\t\r]/.test(s) ? "'" + s : s; return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
  return ['rank,phrase,count,percent_of_words', ...rows.map((r, i) => [i + 1, cell(r.phrase), r.count, r.pct].join(','))].join('\n');
};
