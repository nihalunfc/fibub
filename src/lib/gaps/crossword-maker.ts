// Pure logic for the crossword maker (#T1496): greedy placement with crossing letters, tries several word orders, keeps the best.
export type Entry = { word: string; clue: string };
export type Slot = { word: string; clue: string; r: number; c: number; across: boolean; num: number };
export type Layout = { rows: number; cols: number; cells: string[][]; slots: Slot[]; unplaced: Entry[] };
type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** One entry per line: "word: clue" or "word, clue" or "word - clue". Words are letters only, upper case. */
export function parseEntries(text: string): Entry[] {
  const out: Entry[] = [], seen = new Set<string>();
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([^:,\-–]+?)\s*[:,\-–]\s*(.*)$/) || line.match(/^\s*(\S.*?)\s*$/) && [line, line.trim(), ''];
    if (!m) continue;
    const word = String(m[1]).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
    if (word.length < 2 || seen.has(word)) continue;
    seen.add(word); out.push({ word, clue: String(m[2] || '').trim() });
  }
  return out;
}

type Grid = Map<string, string>; // "r,c" -> letter
type Pl = { e: Entry; r: number; c: number; across: boolean };

function fits(g: Grid, w: string, r: number, c: number, across: boolean): number {
  const dr = across ? 0 : 1, dc = across ? 1 : 0;
  const at = (rr: number, cc: number) => g.get(rr + ',' + cc);
  if (at(r - dr, c - dc) !== undefined || at(r + dr * w.length, c + dc * w.length) !== undefined) return -1;
  let cross = 0;
  for (let i = 0; i < w.length; i++) {
    const rr = r + dr * i, cc = c + dc * i, v = at(rr, cc);
    if (v !== undefined) { if (v !== w[i]) return -1; cross++; continue; }
    // empty cell: its sideways neighbours must be empty, or this would touch another word
    if (at(rr + dc, cc + dr) !== undefined || at(rr - dc, cc - dr) !== undefined) return -1;
  }
  return cross; // 0 means no crossing at all (floating word)
}
function put(g: Grid, w: string, r: number, c: number, across: boolean) { for (let i = 0; i < w.length; i++) g.set((r + (across ? 0 : i)) + ',' + (c + (across ? i : 0)), w[i]); }

function attempt(entries: Entry[]): { placed: Pl[]; left: Entry[] } {
  const g: Grid = new Map(); const placed: Pl[] = []; let left = entries.slice();
  const first = left.shift()!; put(g, first.word, 0, 0, true); placed.push({ e: first, r: 0, c: 0, across: true });
  let progress = true;
  while (progress && left.length) {
    progress = false;
    for (let k = 0; k < left.length; k++) {
      const e = left[k]; let best: Pl | null = null, bs = -1;
      for (const p of placed) for (let i = 0; i < p.e.word.length; i++) for (let j = 0; j < e.word.length; j++) {
        if (p.e.word[i] !== e.word[j]) continue;
        const across = !p.across;
        const r = p.across ? p.r - j : p.r + i, c = p.across ? p.c + i : p.c - j;
        const x = fits(g, e.word, r, c, across); if (x < 1) continue;
        // score: more crossings is better; then a smaller bounding box
        const b = bounds(g, e.word, r, c, across); const s = x * 1000 - b;
        if (s > bs) { bs = s; best = { e, r, c, across }; }
      }
      if (best) { put(g, best.e.word, best.r, best.c, best.across); placed.push(best); left.splice(k, 1); progress = true; break; }
    }
  }
  return { placed, left };
}
function bounds(g: Grid, w: string, r: number, c: number, across: boolean): number {
  let r0 = r, r1 = r + (across ? 0 : w.length - 1), c0 = c, c1 = c + (across ? w.length - 1 : 0);
  for (const k of g.keys()) { const [a, b] = k.split(',').map(Number); r0 = Math.min(r0, a); r1 = Math.max(r1, a); c0 = Math.min(c0, b); c1 = Math.max(c1, b); }
  return (r1 - r0 + 1) * (c1 - c0 + 1);
}

/** Tries `tries` orders (longest first, then shuffled) and keeps the layout with the most words, then the smallest box. */
export function build(entries: Entry[], seed = 1, tries = 30): Layout {
  if (!entries.length) return { rows: 0, cols: 0, cells: [], slots: [], unplaced: [] };
  const rng = mulberry32(seed); let best: { placed: Pl[]; left: Entry[] } | null = null, bScore = -Infinity;
  for (let t = 0; t < tries; t++) {
    let order = entries.slice().sort((a, b) => b.word.length - a.word.length);
    if (t > 0) { order = order.map((e) => [e, rng() * (t % 2 ? 1 : 3) + e.word.length * (t % 2 ? 0 : 1)] as [Entry, number]).sort((a, b) => b[1] - a[1]).map((x) => x[0]); }
    const res = attempt(order);
    const g: Grid = new Map(); for (const p of res.placed) put(g, p.e.word, p.r, p.c, p.across);
    let r0 = 1e9, r1 = -1e9, c0 = 1e9, c1 = -1e9; for (const k of g.keys()) { const [a, b] = k.split(',').map(Number); r0 = Math.min(r0, a); r1 = Math.max(r1, a); c0 = Math.min(c0, b); c1 = Math.max(c1, b); }
    const area = (r1 - r0 + 1) * (c1 - c0 + 1), s = res.placed.length * 100000 - area;
    if (s > bScore) { bScore = s; best = res; }
  }
  return finish(best!);
}

function finish(res: { placed: Pl[]; left: Entry[] }): Layout {
  let r0 = 1e9, c0 = 1e9, r1 = -1e9, c1 = -1e9;
  for (const p of res.placed) { r0 = Math.min(r0, p.r); c0 = Math.min(c0, p.c); r1 = Math.max(r1, p.r + (p.across ? 0 : p.e.word.length - 1)); c1 = Math.max(c1, p.c + (p.across ? p.e.word.length - 1 : 0)); }
  const rows = r1 - r0 + 1, cols = c1 - c0 + 1;
  const cells: string[][] = Array.from({ length: rows }, () => Array(cols).fill(''));
  const slots: Slot[] = res.placed.map((p) => ({ word: p.e.word, clue: p.e.clue, r: p.r - r0, c: p.c - c0, across: p.across, num: 0 }));
  for (const s of slots) for (let i = 0; i < s.word.length; i++) cells[s.r + (s.across ? 0 : i)][s.c + (s.across ? i : 0)] = s.word[i];
  // number the starting cells in reading order; an across and a down word starting in one cell share a number
  let n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const here = slots.filter((s) => s.r === r && s.c === c); if (!here.length) continue;
    n++; for (const s of here) s.num = n;
  }
  slots.sort((a, b) => a.num - b.num);
  return { rows, cols, cells, slots, unplaced: res.left };
}

/** Number shown in each cell (0 = none). */
export function numberGrid(l: Layout): number[][] {
  const g = Array.from({ length: l.rows }, () => Array(l.cols).fill(0));
  for (const s of l.slots) g[s.r][s.c] = s.num;
  return g;
}

/** Checks a finished layout: every run of 2+ letters is exactly one placed word, every word reads back, numbering follows reading order. */
export function validate(l: Layout): string[] {
  const errs: string[] = [];
  for (const s of l.slots) for (let i = 0; i < s.word.length; i++) if (l.cells[s.r + (s.across ? 0 : i)][s.c + (s.across ? i : 0)] !== s.word[i]) errs.push('mismatch ' + s.word);
  const runs: string[] = [];
  for (let r = 0; r < l.rows; r++) { let w = ''; for (let c = 0; c <= l.cols; c++) { const v = c < l.cols ? l.cells[r][c] : ''; if (v) w += v; else { if (w.length > 1) runs.push('A' + r + ':' + w); w = ''; } } }
  for (let c = 0; c < l.cols; c++) { let w = ''; for (let r = 0; r <= l.rows; r++) { const v = r < l.rows ? l.cells[r][c] : ''; if (v) w += v; else { if (w.length > 1) runs.push('D' + c + ':' + w); w = ''; } } }
  const want = l.slots.map((s) => (s.across ? 'A' + s.r : 'D' + s.c) + ':' + s.word).sort(), got = runs.sort();
  if (JSON.stringify(want) !== JSON.stringify(got)) errs.push('runs differ from words: ' + got.join(',') + ' vs ' + want.join(','));
  let last = 0; for (const s of l.slots) { if (s.num < last) errs.push('numbering order'); last = s.num; }
  return errs;
}
