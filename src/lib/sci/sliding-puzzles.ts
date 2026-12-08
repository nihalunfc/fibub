// Sliding puzzles (8-puzzle, 15-puzzle, m x n): solvability by parity, BFS, A* and IDA* with three heuristics. No DOM.
// A board is an array of m*n numbers read row by row; 0 is the blank; the goal is 1, 2, ..., m*n-1, 0.

export type Board = number[];
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const goal = (m: number, n: number): Board => Array.from({ length: m * n }, (_, i) => (i + 1) % (m * n));
export const isGoal = (b: Board) => b.every((v, i) => v === (i + 1) % b.length);

export function validate(b: Board, m: number, n: number): string | null {
  if (b.length !== m * n) return `A ${m} by ${n} board needs ${m * n} numbers (use 0 for the blank); you gave ${b.length}.`;
  const seen = new Set<number>();
  for (const v of b) { if (!Number.isInteger(v) || v < 0 || v >= m * n) return `Every number must be a whole number from 0 to ${m * n - 1}.`; if (seen.has(v)) return `The number ${v} appears twice.`; seen.add(v); }
  return null;
}
export function parseBoard(s: string): Board { const t = s.trim(); if (!t) return []; return t.split(/[\s,]+/).map((x) => (x === '_' || x === '.' || x.toLowerCase() === 'b' ? 0 : Number(x))); }

export const inversions = (b: Board): number => { let c = 0; for (let i = 0; i < b.length; i++) if (b[i]) for (let j = i + 1; j < b.length; j++) if (b[j] && b[i] > b[j]) c++; return c; };
export type Solvability = { solvable: boolean; inversions: number; blankRowFromBottom: number; width: number; rule: string; invariant: number };
/** Inversions among the tiles (blank ignored), plus the blank's row counted from the bottom when the width is even. */
export function solvability(b: Board, m: number, n: number): Solvability {
  const inv = inversions(b), pos = b.indexOf(0), rowBottom = m - Math.floor(pos / n);
  let solvable: boolean, invariant: number, rule: string;
  if (n % 2 === 1) { solvable = inv % 2 === 0; invariant = inv % 2; rule = `The width ${n} is odd, so a sideways move changes nothing and an up or down move jumps a tile over ${n - 1} others, an even number. The number of inversions therefore keeps its parity for ever. The goal has 0 inversions (even), so only boards with an even count can be solved. Yours has ${inv}.`; }
  else { solvable = (inv + rowBottom) % 2 === 1 || false; // goal: 0 inversions, blank on the bottom row (row 1 from the bottom), sum odd
    invariant = (inv + rowBottom) % 2; rule = `The width ${n} is even. A sideways move changes nothing, but an up or down move jumps a tile over ${n - 1} others (an odd number), flipping the inversion parity, and also moves the blank one row. So inversions + blank row (counted from the bottom) keeps its parity. The goal has 0 + 1 = 1 (odd). Yours has ${inv} + ${rowBottom} = ${inv + rowBottom}.`; }
  return { solvable, inversions: inv, blankRowFromBottom: rowBottom, width: n, rule, invariant };
}
export const solvable = (b: Board, m: number, n: number) => solvability(b, m, n).solvable;
export function reachableStates(m: number, n: number): bigint { let f = 1n; for (let i = 2n; i <= BigInt(m * n); i++) f *= i; return f / 2n; }

// ---------- heuristics ----------
export const misplaced = (b: Board): number => { let c = 0; for (let i = 0; i < b.length; i++) if (b[i] && b[i] !== i + 1) c++; return c; };
export function manhattan(b: Board, m: number, n: number): number { let d = 0; for (let i = 0; i < b.length; i++) { const v = b[i]; if (!v) continue; const g = v - 1; d += Math.abs(Math.floor(g / n) - Math.floor(i / n)) + Math.abs((g % n) - (i % n)); } return d; }
/** Linear conflict (Hansson, Mayer and Yung, 1992): two tiles in their goal row but in the wrong order cost two extra moves. */
export function linearConflict(b: Board, m: number, n: number): number {
  let extra = 0;
  for (let r = 0; r < m; r++) { const col: number[] = []; for (let c = 0; c < n; c++) { const v = b[r * n + c]; if (v && Math.floor((v - 1) / n) === r) col.push((v - 1) % n); else col.push(-1); } extra += conflicts(col); }
  for (let c = 0; c < n; c++) { const row: number[] = []; for (let r = 0; r < m; r++) { const v = b[r * n + c]; if (v && (v - 1) % n === c) row.push(Math.floor((v - 1) / n)); else row.push(-1); } extra += conflicts(row); }
  return manhattan(b, m, n) + 2 * extra;
}
/** line[i] is the goal position of the tile at i within this line, or -1. Minimum tiles to remove so the rest are increasing, times 1. */
function conflicts(line: number[]): number {
  const idx = line.map((g, i) => (g >= 0 ? i : -1)).filter((i) => i >= 0), vals = idx.map((i) => line[i]); const k = vals.length; if (k < 2) return 0;
  // longest increasing subsequence; tiles to remove = k - LIS
  const lis: number[] = []; for (const v of vals) { let lo = 0, hi = lis.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (lis[mid] < v) lo = mid + 1; else hi = mid; } lis[lo] = v; }
  return k - lis.length;
}
export type Heur = 'misplaced' | 'manhattan' | 'linear';
export const hfun = (h: Heur, m: number, n: number) => (b: Board) => (h === 'misplaced' ? misplaced(b) : h === 'manhattan' ? manhattan(b, m, n) : linearConflict(b, m, n));

// ---------- moves ----------
export type Dir = 'U' | 'D' | 'L' | 'R'; // the blank moves up, down, left or right
const DX: Record<Dir, number> = { U: 0, D: 0, L: -1, R: 1 }, DY: Record<Dir, number> = { U: -1, D: 1, L: 0, R: 0 };
export const DIRS: Dir[] = ['U', 'D', 'L', 'R'];
export const opposite = (d: Dir): Dir => (d === 'U' ? 'D' : d === 'D' ? 'U' : d === 'L' ? 'R' : 'L');
export function canMove(b: Board, m: number, n: number, d: Dir): boolean { const p = b.indexOf(0), x = (p % n) + DX[d], y = Math.floor(p / n) + DY[d]; return x >= 0 && x < n && y >= 0 && y < m; }
export function move(b: Board, m: number, n: number, d: Dir): Board | null {
  if (!canMove(b, m, n, d)) return null; const p = b.indexOf(0), q = p + DX[d] + DY[d] * n, c = b.slice(); c[p] = c[q]; c[q] = 0; return c;
}
/** Slide the tile at index i into the blank if they are neighbours; returns the new board or null. */
export function slideTile(b: Board, m: number, n: number, i: number): Board | null {
  const p = b.indexOf(0), dx = (i % n) - (p % n), dy = Math.floor(i / n) - Math.floor(p / n);
  if (Math.abs(dx) + Math.abs(dy) !== 1) return null; const c = b.slice(); c[p] = c[i]; c[i] = 0; return c;
}
export function applyMoves(b: Board, m: number, n: number, ds: Dir[]): Board { let c = b; for (const d of ds) { const x = move(c, m, n, d); if (!x) throw new Error('illegal move ' + d); c = x; } return c; }

export function scramble(m: number, n: number, steps: number, r: () => number, from?: Board): Board {
  let b = from ?? goal(m, n), last: Dir | null = null;
  for (let i = 0; i < steps; i++) { const opts = DIRS.filter((d) => canMove(b, m, n, d) && (!last || d !== opposite(last))); const d = opts[Math.floor(r() * opts.length)]; b = move(b, m, n, d)!; last = d; }
  return b;
}
export function randomSolvable(m: number, n: number, r: () => number): Board {
  const b = goal(m, n); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  if (!solvable(b, m, n)) swapTwoTiles(b); return b;
}
/** Swap the first two non-blank tiles: this always flips solvability. */
export function swapTwoTiles(b: Board): Board { const idx = b.map((v, i) => (v ? i : -1)).filter((i) => i >= 0); const [i, j] = [idx[idx.length - 2], idx[idx.length - 1]]; [b[i], b[j]] = [b[j], b[i]]; return b; }

// ---------- solvers ----------
export type Method = 'bfs' | 'astar' | 'idastar';
export type Result = { found: boolean; moves: Dir[]; expanded: number; generated: number; capped: boolean; ms: number; method: string; unsolvable?: boolean };
const key = (b: Board) => String.fromCharCode(...b);

/** Breadth-first search; every state at distance d is expanded before any at d+1, so the first answer is shortest. */
export function solveBfs(b0: Board, m: number, n: number, maxNodes = 400000): Result {
  const t0 = Date.now(), res: Result = { found: false, moves: [], expanded: 0, generated: 1, capped: false, ms: 0, method: 'Breadth-first search' };
  if (!solvable(b0, m, n)) { res.unsolvable = true; return res; }
  const seen = new Map<string, { prev: string | null; d: Dir | null }>(); seen.set(key(b0), { prev: null, d: null });
  let frontier: Board[] = [b0];
  while (frontier.length) {
    const next: Board[] = [];
    for (const b of frontier) {
      if (isGoal(b)) { res.found = true; res.moves = trace(seen, key(b)); res.ms = Date.now() - t0; return res; }
      if (res.expanded >= maxNodes) { res.capped = true; res.ms = Date.now() - t0; return res; }
      res.expanded++; const kb = key(b);
      for (const d of DIRS) { const c = move(b, m, n, d); if (!c) continue; const kc = key(c); if (seen.has(kc)) continue; seen.set(kc, { prev: kb, d }); res.generated++; next.push(c); }
    }
    frontier = next;
  }
  res.ms = Date.now() - t0; return res;
}
function trace(seen: Map<string, { prev: string | null; d: Dir | null }>, k: string): Dir[] { const out: Dir[] = []; let cur: string | null = k; while (cur) { const e = seen.get(cur)!; if (e.d) out.push(e.d); cur = e.prev; } return out.reverse(); }

class Heap { a: { f: number; g: number; b: Board }[] = [];
  push(x: { f: number; g: number; b: Board }) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (this.lt(a[i], a[p])) { [a[i], a[p]] = [a[p], a[i]]; i = p; } else break; } }
  lt(x: { f: number; g: number }, y: { f: number; g: number }) { return x.f < y.f || (x.f === y.f && x.g > y.g); }
  pop() { const a = this.a, top = a[0], last = a.pop()!; if (a.length) { a[0] = last; let i = 0; for (;;) { let s = i; const l = 2 * i + 1, r = l + 1; if (l < a.length && this.lt(a[l], a[s])) s = l; if (r < a.length && this.lt(a[r], a[s])) s = r; if (s === i) break; [a[i], a[s]] = [a[s], a[i]]; i = s; } } return top; }
  get size() { return this.a.length; } }

export function solveAstar(b0: Board, m: number, n: number, heur: Heur, maxNodes = 300000): Result {
  const t0 = Date.now(), names = { misplaced: 'A* with misplaced tiles', manhattan: 'A* with Manhattan distance', linear: 'A* with linear conflict' };
  const res: Result = { found: false, moves: [], expanded: 0, generated: 1, capped: false, ms: 0, method: names[heur] };
  if (!solvable(b0, m, n)) { res.unsolvable = true; return res; }
  const h = hfun(heur, m, n), best = new Map<string, number>(), from = new Map<string, { prev: string | null; d: Dir | null }>(), heap = new Heap();
  best.set(key(b0), 0); from.set(key(b0), { prev: null, d: null }); heap.push({ f: h(b0), g: 0, b: b0 });
  const closed = new Set<string>();
  while (heap.size) {
    const { g, b } = heap.pop(), kb = key(b); if (closed.has(kb)) continue; closed.add(kb);
    if (isGoal(b)) { res.found = true; res.moves = trace(from, kb); res.ms = Date.now() - t0; return res; }
    if (res.expanded >= maxNodes) { res.capped = true; res.ms = Date.now() - t0; return res; }
    res.expanded++;
    for (const d of DIRS) { const c = move(b, m, n, d); if (!c) continue; const kc = key(c), g2 = g + 1; if (closed.has(kc) || (best.get(kc) ?? 1e9) <= g2) continue; best.set(kc, g2); from.set(kc, { prev: kb, d }); res.generated++; heap.push({ f: g2 + h(c), g: g2, b: c }); }
  }
  res.ms = Date.now() - t0; return res;
}

/** Iterative-deepening A* (Korf 1985): depth-first with a bound on g + h that grows each round; memory use is tiny. */
export function solveIdaStar(b0: Board, m: number, n: number, heur: Heur, maxNodes = 3000000): Result {
  const t0 = Date.now(), res: Result = { found: false, moves: [], expanded: 0, generated: 0, capped: false, ms: 0, method: heur === 'linear' ? 'IDA* with linear conflict' : 'IDA* with Manhattan distance' };
  if (!solvable(b0, m, n)) { res.unsolvable = true; return res; }
  const h = hfun(heur === 'misplaced' ? 'misplaced' : heur, m, n), b = b0.slice(), path: Dir[] = []; let bound = h(b), blank = b.indexOf(0), stop = false;
  const dfs = (g: number, last: Dir | null): number => {
    const f = g + h(b); if (f > bound) return f; if (isGoal(b)) return -1;
    if (res.expanded >= maxNodes) { stop = true; return 1e9; }
    res.expanded++; let min = 1e9;
    for (const d of DIRS) {
      if (last && d === opposite(last)) continue; const x = (blank % n) + DX[d], y = Math.floor(blank / n) + DY[d]; if (x < 0 || x >= n || y < 0 || y >= m) continue;
      const q = y * n + x, p = blank; b[p] = b[q]; b[q] = 0; blank = q; path.push(d); res.generated++;
      const t = dfs(g + 1, d); if (t === -1) return -1; b[q] = b[p]; b[p] = 0; blank = p; path.pop(); if (stop) return 1e9; if (t < min) min = t;
    }
    return min;
  };
  for (;;) { const t = dfs(0, null); if (t === -1) { res.found = true; res.moves = path.slice(); break; } if (stop || t >= 1e9) { res.capped = stop; break; } bound = t; }
  res.ms = Date.now() - t0; return res;
}
export function solve(b: Board, m: number, n: number, how: string, maxNodes?: number): Result {
  if (how === 'bfs') return solveBfs(b, m, n, maxNodes);
  if (how.startsWith('astar-')) return solveAstar(b, m, n, how.slice(6) as Heur, maxNodes);
  return solveIdaStar(b, m, n, how.slice(8) as Heur, maxNodes);
}

/** Breadth-first from the goal: how many boards lie at each distance (the 8-puzzle has 181,440 in all, the farthest at 31 moves). */
export function distanceCounts(m: number, n: number): { counts: number[]; total: number } {
  const g = goal(m, n), seen = new Set<string>([key(g)]); let frontier = [g]; const counts = [1];
  while (frontier.length) { const next: Board[] = []; for (const b of frontier) for (const d of DIRS) { const c = move(b, m, n, d); if (!c) continue; const k = key(c); if (seen.has(k)) continue; seen.add(k); next.push(c); } if (next.length) counts.push(next.length); frontier = next; }
  return { counts, total: seen.size };
}
