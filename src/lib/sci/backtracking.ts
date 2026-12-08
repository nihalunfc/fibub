// Backtracking: a generic depth-first search with pruning that records the tree of tries, plus n-queens, subset sum,
// graph colouring and the knight's tour (plain, Warnsdorff). No DOM.

export type Cand<S> = { label: string; ok: boolean; next?: S };
export interface Problem<S> {
  root: S;
  cands(s: S, depth: number): Cand<S>[];
  goal(s: S, depth: number): boolean;
  stack(s: S): number[]; // a small picture of the state for replays
}
export type TNode = { label: string; status: 'root' | 'ok' | 'dead' | 'pruned' | 'goal'; kids: TNode[] };
export type Ev = { kind: 0 | 1 | 2; stack: number[] }; // placed, taken back, solution
export type Found = { stack: number[]; path: string[] };
export type SearchResult = {
  placements: number; tests: number; pruned: number; deadEnds: number; expanded: number; solutions: number; first: Found | null;
  capped: boolean; tree: TNode | null; treeComplete: boolean; events: Ev[]; eventsComplete: boolean; ms: number;
};

export function search<S>(p: Problem<S>, o: { all: boolean; maxNodes?: number; treeCap?: number; maxEvents?: number; onSolution?: (s: S) => void }): SearchResult {
  const t0 = Date.now(), maxNodes = o.maxNodes ?? 3e6, treeCap = o.treeCap ?? 700, maxEvents = o.maxEvents ?? 3000;
  const res: SearchResult = { placements: 0, tests: 0, pruned: 0, deadEnds: 0, expanded: 0, solutions: 0, first: null, capped: false, tree: { label: 'start', status: 'root', kids: [] }, treeComplete: true, events: [], eventsComplete: true, ms: 0 };
  let treeN = 1; const labels: string[] = [];
  const addEv = (kind: 0 | 1 | 2, st: number[]) => { if (res.events.length < maxEvents) res.events.push({ kind, stack: st }); else res.eventsComplete = false; };
  const addKid = (tn: TNode | null, label: string, status: TNode['status']): TNode | null => {
    if (!tn) return null; if (treeN >= treeCap) { res.treeComplete = false; return null; } const k: TNode = { label, status, kids: [] }; tn.kids.push(k); treeN++; return k;
  };
  const rec = (s: S, depth: number, tn: TNode | null): boolean => {
    if (p.goal(s, depth)) { res.solutions++; o.onSolution?.(s); if (tn) tn.status = 'goal'; if (!res.first) res.first = { stack: p.stack(s), path: labels.slice() }; addEv(2, p.stack(s)); return !o.all; }
    const cs = p.cands(s, depth); res.expanded++; res.tests += cs.length; let any = false;
    for (const c of cs) {
      if (!c.ok) { res.pruned++; addKid(tn, c.label, 'pruned'); continue; }
      any = true; res.placements++; if (res.placements > maxNodes) { res.capped = true; return true; }
      const k = addKid(tn, c.label, 'ok'); labels.push(c.label); addEv(0, p.stack(c.next!));
      const stop = rec(c.next!, depth + 1, k); labels.pop(); if (stop) return true; addEv(1, p.stack(s));
    }
    if (!any) { res.deadEnds++; if (tn && tn.status === 'ok') tn.status = 'dead'; }
    return false;
  };
  rec(p.root, 0, res.tree);
  res.ms = Date.now() - t0; return res;
}
/** Mark the nodes on the first solution's path (by following labels). */
export function pathNodes(tree: TNode, path: string[]): Set<TNode> { const s = new Set<TNode>([tree]); let cur = tree; for (const l of path) { const k = cur.kids.find((x) => x.label === l && x.status !== 'pruned'); if (!k) break; s.add(k); cur = k; } return s; }

// ---------- n queens ----------
const COLS = 'abcdefghijklmnopqrstuvwxyz';
export function queensProblem(n: number, prune: boolean): Problem<number[]> {
  const safe = (s: number[], c: number) => { const r = s.length; for (let i = 0; i < r; i++) if (s[i] === c || Math.abs(s[i] - c) === r - i) return false; return true; };
  const valid = (s: number[]) => { for (let r = 0; r < s.length; r++) for (let i = 0; i < r; i++) if (s[i] === s[r] || Math.abs(s[i] - s[r]) === r - i) return false; return true; };
  return {
    root: [],
    cands: (s) => (s.length >= n ? [] : Array.from({ length: n }, (_, c) => ({ label: `${COLS[c] ?? c}${s.length + 1}`, ok: prune ? safe(s, c) : true, next: [...s, c] }))),
    goal: (s) => s.length === n && (prune || valid(s)),
    stack: (s) => s.slice(),
  };
}
/** Fast bitmask count. placements = safe placements made (tree nodes below the root); expanded = nodes with fewer than n queens. */
export function queensCount(n: number): { solutions: number; placements: number; expanded: number; ms: number } {
  const t0 = Date.now(), all = (1 << n) - 1; let sol = 0, pl = 0, ex = 0;
  const go = (cols: number, d1: number, d2: number, row: number) => {
    if (row === n) { sol++; return; } ex++;
    let free = all & ~(cols | d1 | d2);
    while (free) { const bit = free & -free; free ^= bit; pl++; go(cols | bit, ((d1 | bit) << 1) & all, (d2 | bit) >> 1, row + 1); }
  };
  if (n >= 1) go(0, 0, 0, 0); else sol = 1;
  return { solutions: sol, placements: pl, expanded: ex, ms: Date.now() - t0 };
}
/** Solutions that are different once rotations and reflections are treated as the same (OEIS A002562). */
export function queensUnique(n: number): number {
  const all = (1 << n) - 1, cur = new Array<number>(n); let uniq = 0;
  const canon = (): boolean => { // true when cur is the smallest among its 8 images
    const imgs: number[][] = [cur];
    let a = cur; for (let k = 0; k < 3; k++) { const b = new Array<number>(n); for (let r = 0; r < n; r++) b[a[r]] = n - 1 - r; imgs.push(b); a = b; }
    const flip = (x: number[]) => x.map((c) => n - 1 - c); const base = imgs.slice(); for (const x of base) imgs.push(flip(x));
    for (const x of imgs) for (let r = 0; r < n; r++) { if (x[r] < cur[r]) return false; if (x[r] > cur[r]) break; }
    return true;
  };
  const go = (cols: number, d1: number, d2: number, row: number) => {
    if (row === n) { if (canon()) uniq++; return; }
    let free = all & ~(cols | d1 | d2);
    while (free) { const bit = free & -free; free ^= bit; cur[row] = 31 - Math.clz32(bit); go(cols | bit, ((d1 | bit) << 1) & all, (d2 | bit) >> 1, row + 1); }
  };
  if (n === 0) return 1; go(0, 0, 0, 0); return uniq;
}
export const QUEENS_A000170 = [1, 1, 0, 0, 2, 10, 4, 40, 92, 352, 724, 2680, 14200, 73712, 365596]; // n = 0..14
export const QUEENS_A002562 = [1, 1, 0, 0, 1, 2, 1, 6, 12, 46, 92, 341, 1787, 9233, 45752];

// ---------- subset sum ----------
export type SSState = { i: number; sum: number; pick: number[] };
export function subsetProblem(nums: number[], target: number, prune: boolean): Problem<SSState> {
  const suffix = new Array(nums.length + 1).fill(0); for (let i = nums.length - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + nums[i];
  return {
    root: { i: 0, sum: 0, pick: [] },
    cands: (s) => {
      if (s.i >= nums.length) return [];
      const a = nums[s.i], inc = { label: `+${a}`, ok: !prune || s.sum + a <= target, next: { i: s.i + 1, sum: s.sum + a, pick: [...s.pick, s.i] } };
      const exc = { label: `skip ${a}`, ok: !prune || s.sum + suffix[s.i + 1] >= target, next: { i: s.i + 1, sum: s.sum, pick: s.pick } };
      return [inc, exc];
    },
    goal: (s) => s.sum === target && (prune || s.i === nums.length),
    stack: (s) => s.pick.slice(),
  };
}

// ---------- graph colouring ----------
export type Graph = { names: string[]; adj: number[][] };
export function parseGraph(text: string): Graph {
  const names: string[] = [], id = new Map<string, number>(), edges: [number, number][] = [];
  const get = (s: string) => { if (!id.has(s)) { id.set(s, names.length); names.push(s); } return id.get(s)!; };
  for (const part of text.split(/[,;\n]+/)) {
    const t = part.trim(); if (!t) continue; const m = t.match(/^([A-Za-z0-9_]+)\s*(?:-+|—|–)\s*([A-Za-z0-9_]+)$/);
    if (m) { if (m[1] === m[2]) throw new Error(`"${t}" joins a vertex to itself: no colouring can exist.`); edges.push([get(m[1]), get(m[2])]); }
    else if (/^[A-Za-z0-9_]+$/.test(t)) get(t); else throw new Error(`I could not read "${t}". Write edges like a-b, b-c, c-a (or a single name for a lone vertex).`);
  }
  if (!names.length) throw new Error('Type some edges, for example a-b, b-c, c-a.'); if (names.length > 14) throw new Error('Up to 14 vertices please.');
  const adj = names.map(() => [] as number[]); for (const [a, b] of edges) { if (!adj[a].includes(b)) { adj[a].push(b); adj[b].push(a); } }
  return { names, adj };
}
export function colouringProblem(g: Graph, k: number, prune: boolean): Problem<number[]> {
  const V = g.names.length, proper = (s: number[]) => { for (let v = 0; v < s.length; v++) for (const w of g.adj[v]) if (w < s.length && s[w] === s[v]) return false; return true; };
  return {
    root: [],
    cands: (s) => { if (s.length >= V) return []; const v = s.length; return Array.from({ length: k }, (_, c) => ({ label: `${g.names[v]}=${c + 1}`, ok: prune ? !g.adj[v].some((w) => w < v && s[w] === c) : true, next: [...s, c] })); },
    goal: (s) => s.length === V && (prune || proper(s)),
    stack: (s) => s.slice(),
  };
}
export const PETERSEN = 'a-b, b-c, c-d, d-e, e-a, a-f, b-g, c-h, d-i, e-j, f-h, h-j, j-g, g-i, i-f';

// ---------- knight's tour ----------
export const KMOVES: [number, number][] = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
export function knightNeighbours(m: number, n: number): number[][] {
  const out: number[][] = [];
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) { const l: number[] = []; for (const [dr, dc] of KMOVES) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < m && cc >= 0 && cc < n) l.push(rr * n + cc); } out.push(l); }
  return out;
}
export type TourResult = { found: boolean; path: number[]; steps: number; backtracks: number; capped: boolean; exhausted: boolean; events: Int16Array; nEvents: number; eventsComplete: boolean; ms: number };
/** method: plain (fixed move order), warnsdorff (fewest onward moves first, with backtracking), pure (Warnsdorff, never backtracks). */
export function knightTour(m: number, n: number, start: number, method: 'plain' | 'warnsdorff' | 'pure', closed: boolean, maxSteps = 2e6, maxEvents = 60000): TourResult {
  const t0 = Date.now(), N = m * n, nb = knightNeighbours(m, n), seen = new Uint8Array(N), path: number[] = [], ev = new Int16Array(maxEvents);
  const res: TourResult = { found: false, path: [], steps: 0, backtracks: 0, capped: false, exhausted: false, events: ev, nEvents: 0, eventsComplete: true, ms: 0 };
  const rec = (x: number) => { if (res.nEvents < maxEvents) ev[res.nEvents++] = x; else res.eventsComplete = false; };
  const deg = (v: number) => { let d = 0; for (const w of nb[v]) if (!seen[w]) d++; return d; };
  const visit = (v: number) => { seen[v] = 1; path.push(v); res.steps++; rec(v); };
  const leave = () => { const v = path.pop()!; seen[v] = 0; res.backtracks++; rec(-1); };
  if (start < 0 || start >= N) return res;
  visit(start);
  if (method === 'pure') {
    while (path.length < N) { const v = path[path.length - 1]; let best = -1, bd = 99; for (const w of nb[v]) if (!seen[w]) { const d = deg(w); if (d < bd) { bd = d; best = w; } } if (best < 0) break; visit(best); }
    res.found = path.length === N && (!closed || nb[path[N - 1]].includes(start)); res.path = path.slice(); res.ms = Date.now() - t0; return res;
  }
  const dfs = (): boolean => {
    const v = path[path.length - 1];
    if (path.length === N) return !closed || nb[v].includes(start);
    let cs = nb[v].filter((w) => !seen[w]); if (method === 'warnsdorff') cs = cs.map((w, i) => ({ w, d: deg(w), i })).sort((a, b) => a.d - b.d || a.i - b.i).map((x) => x.w);
    for (const w of cs) { if (res.steps >= maxSteps) { res.capped = true; return false; } visit(w); if (dfs()) return true; if (res.capped) return false; leave(); }
    return false;
  };
  res.found = dfs(); res.exhausted = !res.found && !res.capped; res.path = res.found ? path.slice() : []; res.ms = Date.now() - t0; return res;
}
/** Schwenk (1991): an m x n board (m <= n) has a closed knight's tour unless m and n are both odd, m is 1, 2 or 4, or m = 3 and n is 4, 6 or 8. */
export function closedTourExists(m: number, n: number): boolean { const a = Math.min(m, n), b = Math.max(m, n); if (a % 2 === 1 && b % 2 === 1) return false; if (a === 1 || a === 2 || a === 4) return false; if (a === 3 && (b === 4 || b === 6 || b === 8)) return false; return true; }
/** Cull and De Curtins (1978): an m x n board (m <= n) has an open tour unless m = 1 (n > 1), m = 2, m = 3 and n is 3, 5 or 6, or m = n = 4. */
export function openTourExists(m: number, n: number): boolean { const a = Math.min(m, n), b = Math.max(m, n); if (a === 1) return b === 1; if (a === 2) return false; if (a === 3 && (b === 3 || b === 5 || b === 6)) return false; if (a === 4 && b === 4) return false; return true; }
