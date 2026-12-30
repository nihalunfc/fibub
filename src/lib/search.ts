// Matching for the site-wide search, with no page code, so tests can run it (tests/search.mjs).
// A tool is found by its name, by the phrases people type for its job (`j`, from src/data/popular.ts), and by
// its summary, title and place on the site. Everything runs in the browser; what is typed goes nowhere.
// k: the tool's ID code (T12, L3); a: its old plain number, still found by "#12" and "12"; x: extra words
// from its title; w: how wanted it is (0 to 10).
export type Entry = { id: string; n: string; s: string; k?: string; a?: number; u: string; p: string; x?: string; w?: number; j?: string[] };
export type Cat = { n: string; u: string; t: number; w: string[] };
export type SearchData = { s: [phrase: string, id: string][]; c: Cat[] };
export type Found = { hits: Entry[]; fixed?: string; close?: boolean };

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const words = (q: string) => norm(q).split(/[\s,]+/).filter(Boolean);
const tokens = (s: string) => norm(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

// Words that say nothing about which tool is wanted ("how to convert my pdf to jpg for free online").
const STOP = new Set('a an the to for my me i how do in on of and or with from into is it can free online tool tools app website best make create get use need want'.split(' '));
const SAME: string[][] = [
  ['jpg', 'jpeg'], ['image', 'photo', 'picture', 'pic'], ['compress', 'shrink', 'reduce', 'smaller'], ['merge', 'combine', 'join'],
  ['cut', 'trim', 'clip'], ['split', 'separate'], ['docx', 'doc', 'word'], ['excel', 'xlsx', 'xls', 'spreadsheet'], ['cv', 'resume'],
  ['colour', 'color'], ['organise', 'organize'], ['tyre', 'tire'], ['calculator', 'calc', 'calculate'], ['background', 'bg'], ['wifi', 'internet'],
  ['remove', 'delete', 'erase'], ['convert', 'converter', 'change'], ['resize', 'resizer', 'size'], ['maths', 'math'], ['mic', 'microphone'], ['webcam', 'camera'],
  ['salary', 'paycheck', 'wage'], ['petrol', 'gas', 'fuel'], ['sign', 'signature', 'esign'], ['redact', 'censor'], ['transcribe', 'dictation', 'speech'], ['timer', 'stopwatch'],
];
const synonyms = new Map<string, string[]>();
for (const g of SAME) for (const w of g) synonyms.set(w, [...(synonyms.get(w) ?? []), ...g.filter((x) => x !== w)]);
// "doc" means Word files, but "word" (as in word counter) does not mean documents.
synonyms.delete('word');

/** The words that matter in a search; all of them when nothing else is left ("to do"). */
const keyWords = (q: string) => { const ws = tokens(q); const k = ws.filter((w) => !STOP.has(w)); return k.length ? k : ws; };

type Prep = { name: string; nt: string[]; jt: string[]; j: string[]; ht: string[] };
const prepared = new WeakMap<Entry, Prep>();
function prep(e: Entry): Prep {
  let p = prepared.get(e);
  if (!p) {
    const j = (e.j ?? []).map(norm);
    prepared.set(e, (p = { name: norm(e.n), nt: tokens(e.n), j, jt: j.flatMap(tokens), ht: tokens(`${e.s} ${e.p} ${e.x ?? ''}`) }));
  }
  return p;
}
const inTokens = (ts: string[], w: string, full: number, start: number) => {
  let best = 0;
  for (const t of ts) { if (t === w) return full; if (w.length > 1 && t.startsWith(w)) best = start; }
  return best;
};
function wordScore(p: Prep, w: string): number {
  let best = 0;
  for (const v of [w, ...(synonyms.get(w) ?? [])]) {
    const s = Math.max(inTokens(p.nt, v, 10, 7), v.length > 3 && p.name.includes(v) ? 3 : 0, inTokens(p.jt, v, 7, 5), inTokens(p.ht, v, 3, 2));
    best = Math.max(best, v === w ? s : s * 0.6);
  }
  return best;
}

/** Entries holding every word, best first; with `some`, entries missing words too, fewest missing first. */
function match(list: Entry[], ws: string[], q: string, some = false): Entry[] {
  const whole = tokens(q).join(' '), out: { e: Entry; score: number; miss: number }[] = [];
  for (const e of list) {
    const p = prep(e);
    let score = 0, miss = 0;
    for (const w of ws) { const s = wordScore(p, w); if (s) score += s; else if (++miss && !some) break; }
    if (miss && (!some || miss === ws.length || score < 5)) continue;
    if (p.nt[0]?.startsWith(ws[0])) score += 2;
    if (p.nt.join(' ') === whole || p.j.includes(whole)) score += 30;
    else if (p.j.some((x) => x.startsWith(whole))) score += 4;
    out.push({ e, score: score + (e.w ?? 0), miss });
  }
  return out.sort((a, b) => a.miss - b.miss || b.score - a.score || (a.e.a ?? 1e9) - (b.e.a ?? 1e9)).map((x) => x.e);
}

/** Letters to change, add, drop or swap to turn a into b, counted up to `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [], prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
    }
    prev2 = prev; prev = cur;
  }
  return prev[b.length];
}
let vocab: { list: Entry[]; names: Map<string, number>; all: Set<string> } | null = null;
function vocabulary(list: Entry[]) {
  if (vocab?.list === list) return vocab;
  const names = new Map<string, number>(), all = new Set<string>();
  for (const e of list) {
    const p = prep(e);
    for (const t of [...p.nt, ...p.jt]) if (t.length > 3) names.set(t, (names.get(t) ?? 0) + 1 + (e.w ?? 0));
    for (const t of [...p.nt, ...p.jt, ...p.ht]) all.add(t);
  }
  return (vocab = { list, names, all });
}
/** The search with misspelt words put right ("comprss pdf" gives "compress pdf"), or null if nothing changes. */
function fix(list: Entry[], ws: string[]): string[] | null {
  const { names, all } = vocabulary(list), known = [...all];
  let changed = false;
  const out = ws.map((w) => {
    if (w.length < 4 || /\d/.test(w) || known.some((t) => t.startsWith(w))) return w;
    const max = w.length > 7 ? 2 : 1;
    let best = w, d = max + 1, n = 0;
    for (const [t, count] of names) { const x = distance(w, t, max); if (x < d || (x === d && x <= max && count > n)) { best = t; d = x; n = count; } }
    if (d <= max) changed = true;
    return d <= max ? best : w;
  });
  return changed ? out : null;
}

/** An ID ("#T3", "T3") finds that tool only; "#3" the tool whose old number was 3; "3" puts that tool first. */
function byId(list: Entry[], q: string): Entry[] | null {
  const w = q.trim().toLowerCase();
  if (/^#?[a-z]+\d+$/.test(w)) { const e = list.find((x) => x.k?.toLowerCase() === w.replace('#', '')); return e ? [e] : w[0] === '#' ? [] : null; }
  if (/^#\d+$/.test(w)) return list.filter((x) => String(x.a) === w.slice(1));
  if (/^\d+$/.test(w)) { const e = list.find((x) => String(x.a) === w); return e ? [e, ...match(list, [w], w).filter((x) => x !== e)] : null; }
  return null;
}

/** Tools for a search, best first. Misspellings are put right, and close matches shown, only when nothing fits as typed. */
export function search(list: Entry[], q: string): Found {
  if (!q.trim()) return { hits: [] };
  const id = byId(list, q);
  if (id) return { hits: id };
  const ws = keyWords(q);
  if (!ws.length) return { hits: [] };
  const hits = match(list, ws, q);
  // A long request can hold a word no tool uses ("split a bill with friends"): add the closest tools after the full matches.
  if (hits.length) return { hits: hits.length < 3 && ws.length > 1 ? [...hits, ...match(list, ws, q, true).filter((e) => !hits.includes(e)).slice(0, 8)] : hits };
  const fixed = fix(list, ws);
  if (fixed) { const again = match(list, fixed, fixed.join(' ')); if (again.length) return { hits: again, fixed: fixed.join(' ') }; }
  return ws.length > 1 ? { hits: match(list, fixed ?? ws, q, true).slice(0, 12), close: true } : { hits: [] };
}
export const rank = (list: Entry[], q: string): Entry[] => search(list, q).hits;

/** Searches and categories to offer while typing: the last word may be unfinished ("pd" offers "merge pdf"). */
export function suggest(data: SearchData, q: string): { phrases: string[]; cats: Cat[] } {
  const ws = keyWords(q), whole = tokens(q).join(' ');
  if (!ws.length || whole.length < 2) return { phrases: [], cats: [] };
  const fits = (ts: string[], w: string) => ts.some((t) => t.startsWith(w)) || (synonyms.get(w) ?? []).some((s) => ts.includes(s));
  const phrases = data.s.map(([p]) => p).filter((p) => p !== whole && ws.every((w) => fits(tokens(p), w)));
  const cats = data.c.map((c) => ({ c, s: ws.reduce((n, w) => n + (c.w.includes(w) ? 2 : w.length > 2 && c.w.some((x) => x.startsWith(w)) ? 1 : 0), 0) }))
    .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.c);
  return { phrases: [...phrases.filter((p) => p.startsWith(whole)), ...phrases.filter((p) => !p.startsWith(whole))].slice(0, 8), cats: cats.slice(0, 2) };
}

/** The tool Enter should open: only when the search can mean one tool (its ID, its exact name, or a single match). */
export function sure(found: Found, q: string): Entry | null {
  const [e] = found.hits;
  if (!e || found.close || found.fixed) return null;
  return found.hits.length === 1 || /^#?[a-z]+\d+$/i.test(q.trim()) && e.k?.toLowerCase() === q.trim().toLowerCase().replace('#', '') || tokens(e.n).join(' ') === tokens(q).join(' ') ? e : null;
}

/** The phrase that explains why a tool with another name is in the results ("split pdf" for Organise PDF). */
export function jobFor(e: Entry, q: string): string | undefined {
  const ws = keyWords(q), p = prep(e);
  return ws.every((w) => inTokens(p.nt, w, 1, 1)) ? undefined : p.j.find((x) => ws.every((w) => inTokens(tokens(x), w, 1, 1)));
}
