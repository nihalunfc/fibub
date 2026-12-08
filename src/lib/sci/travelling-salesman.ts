// Travelling salesman: constructions, local search, annealing, exact Held-Karp and lower bounds. Pure maths, no DOM.
// Cities live in the unit square; distance is Euclidean.

export type Pts = { x: number[]; y: number[] };
export const count = (P: Pts) => P.x.length;
export const dist = (P: Pts, i: number, j: number) => Math.hypot(P.x[i] - P.x[j], P.y[i] - P.y[j]);
export function tourLength(P: Pts, t: ArrayLike<number>): number {
  const n = t.length; if (n < 2) return 0; let s = 0;
  for (let i = 0; i < n; i++) s += dist(P, t[i], t[(i + 1) % n]);
  return s;
}
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

export type Kind = 'random' | 'clustered' | 'circle' | 'grid' | 'line';
export function makePoints(kind: Kind, n: number, seed = 1): Pts {
  const r = seeded(seed), x: number[] = [], y: number[] = [];
  if (kind === 'random') for (let i = 0; i < n; i++) { x.push(r()); y.push(r()); }
  else if (kind === 'clustered') {
    const k = Math.max(2, Math.min(7, Math.round(Math.sqrt(n) / 1.6))), cs = Array.from({ length: k }, () => [0.15 + 0.7 * r(), 0.15 + 0.7 * r()]);
    for (let i = 0; i < n; i++) { const c = cs[i % k]; x.push(Math.min(0.99, Math.max(0.01, c[0] + 0.055 * gauss(r)))); y.push(Math.min(0.99, Math.max(0.01, c[1] + 0.055 * gauss(r)))); }
  } else if (kind === 'circle') for (let i = 0; i < n; i++) { const a = (2 * Math.PI * i) / n; x.push(0.5 + 0.44 * Math.cos(a)); y.push(0.5 + 0.44 * Math.sin(a)); }
  else if (kind === 'grid') { const m = Math.ceil(Math.sqrt(n)); for (let i = 0; i < n; i++) { x.push(0.08 + (0.84 * (i % m)) / Math.max(1, m - 1)); y.push(0.08 + (0.84 * Math.floor(i / m)) / Math.max(1, m - 1)); } }
  else for (let i = 0; i < n; i++) { x.push(0.06 + (0.88 * i) / Math.max(1, n - 1)); y.push(0.5); }
  return { x, y };
}

// ---------- minimum spanning tree, 1-tree and the Held-Karp ascent ----------
export function mst(P: Pts, w?: (i: number, j: number) => number, skip = -1): { edges: [number, number][]; length: number } {
  const n = count(P), d = w ?? ((i: number, j: number) => dist(P, i, j));
  const nodes = Array.from({ length: n }, (_, i) => i).filter((i) => i !== skip);
  if (nodes.length < 2) return { edges: [], length: 0 };
  const best = new Array(n).fill(Infinity), from = new Array(n).fill(-1), done = new Array(n).fill(false);
  best[nodes[0]] = 0; const edges: [number, number][] = []; let length = 0;
  for (let it = 0; it < nodes.length; it++) {
    let u = -1; for (const v of nodes) if (!done[v] && (u < 0 || best[v] < best[u])) u = v;
    done[u] = true; if (from[u] >= 0) { edges.push([from[u], u]); length += best[u]; }
    for (const v of nodes) if (!done[v]) { const c = d(u, v); if (c < best[v]) { best[v] = c; from[v] = u; } }
  }
  return { edges, length };
}
/** Plain 1-tree bound: MST of all cities except city 0, plus the two cheapest edges at city 0. Never above the best tour. */
export function oneTree(P: Pts): number {
  const n = count(P); if (n < 2) return 0; if (n === 2) return 2 * dist(P, 0, 1);
  const m = mst(P, undefined, 0).length, ds = []; for (let j = 1; j < n; j++) ds.push(dist(P, 0, j)); ds.sort((a, b) => a - b);
  return m + ds[0] + ds[1];
}
/** Held-Karp ascent: push city weights (pi) up or down until every city has two tour edges in the 1-tree. Returns the best lower bound found. */
export function heldKarpBound(P: Pts, upper: number, iters = 60): number {
  const n = count(P); if (n < 3) return oneTree(P);
  const pi = new Array(n).fill(0), D = new Float64Array(n * n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i * n + j] = dist(P, i, j);
  let best = -Infinity, lam = 2, stale = 0;
  for (let it = 0; it < iters; it++) {
    const w = (i: number, j: number) => D[i * n + j] + pi[i] + pi[j], T = mst(P, w, 0), deg = new Array(n).fill(0);
    T.edges.forEach(([a, b]) => { deg[a]++; deg[b]++; });
    const c = []; for (let j = 1; j < n; j++) c.push([w(0, j), j]); c.sort((a, b) => a[0] - b[0]);
    deg[0] = 2; deg[c[0][1]]++; deg[c[1][1]]++;
    const val = T.length + c[0][0] + c[1][0] - 2 * pi.reduce((a, b) => a + b, 0);
    if (val > best + 1e-12) { best = val; stale = 0; } else if (++stale >= 4) { lam /= 2; stale = 0; }
    const g = deg.map((d) => d - 2), norm = g.reduce((a, b) => a + b * b, 0);
    if (norm === 0) break;
    const step = (lam * Math.max(upper - val, 1e-9)) / norm;
    for (let i = 0; i < n; i++) pi[i] += step * g[i];
  }
  return Math.min(best, upper);
}

// ---------- constructions ----------
export function nearestNeighbour(P: Pts, start = 0): number[] {
  const n = count(P), seen = new Array(n).fill(false), t = [start]; seen[start] = true;
  for (let k = 1; k < n; k++) { const a = t[k - 1]; let b = -1, bd = Infinity; for (let j = 0; j < n; j++) if (!seen[j]) { const d = dist(P, a, j); if (d < bd) { bd = d; b = j; } } seen[b] = true; t.push(b); }
  return t;
}
export function greedyEdge(P: Pts): number[] {
  const n = count(P); if (n < 3) return Array.from({ length: n }, (_, i) => i);
  const es: [number, number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) es.push([dist(P, i, j), i, j]);
  es.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  const par = Array.from({ length: n }, (_, i) => i), deg = new Array(n).fill(0), adj: number[][] = Array.from({ length: n }, () => []);
  const find = (a: number): number => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  let m = 0;
  for (const [, i, j] of es) { if (deg[i] < 2 && deg[j] < 2 && find(i) !== find(j)) { par[find(i)] = find(j); deg[i]++; deg[j]++; adj[i].push(j); adj[j].push(i); if (++m === n - 1) break; } }
  const ends = []; for (let i = 0; i < n; i++) if (deg[i] < 2) ends.push(i);
  const t = [ends[0]]; let prev = -1, cur = ends[0];
  while (t.length < n) { const nx = adj[cur].find((v) => v !== prev)!; t.push(nx); prev = cur; cur = nx; }
  return t;
}
/** Insertion heuristics: 'cheapest' adds the city whose cheapest insertion costs least; 'farthest' adds the city farthest from the tour. */
export function insertion(P: Pts, mode: 'cheapest' | 'farthest'): number[] {
  const n = count(P); if (n < 3) return Array.from({ length: n }, (_, i) => i);
  let a = 0, b = 1, bd = -1; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = dist(P, i, j); if (d > bd) { bd = d; a = i; b = j; } }
  const t = [a, b], inT = new Array(n).fill(false); inT[a] = inT[b] = true;
  while (t.length < n) {
    let pick = -1;
    if (mode === 'farthest') { let far = -1; for (let v = 0; v < n; v++) if (!inT[v]) { let md = Infinity; for (const u of t) md = Math.min(md, dist(P, u, v)); if (md > far) { far = md; pick = v; } } }
    let bestV = -1, bestPos = 0, bestC = Infinity;
    for (let v = 0; v < n; v++) { if (inT[v] || (pick >= 0 && v !== pick)) continue; for (let i = 0; i < t.length; i++) { const u = t[i], w = t[(i + 1) % t.length], c = dist(P, u, v) + dist(P, v, w) - dist(P, u, w); if (c < bestC) { bestC = c; bestV = v; bestPos = i + 1; } } }
    t.splice(bestPos, 0, bestV); inT[bestV] = true;
  }
  return t;
}
/** Walk round the minimum spanning tree and skip repeats: never longer than twice the tree, so never above twice the best tour. */
export function mstDoubling(P: Pts): number[] {
  const n = count(P); if (n < 3) return Array.from({ length: n }, (_, i) => i);
  const adj: number[][] = Array.from({ length: n }, () => []); mst(P).edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
  const t: number[] = [], seen = new Array(n).fill(false), st = [0];
  while (st.length) { const u = st.pop()!; if (seen[u]) continue; seen[u] = true; t.push(u); for (const v of adj[u].slice().reverse()) if (!seen[v]) st.push(v); }
  return t;
}
export function randomTour(P: Pts, seed = 1): number[] {
  const r = seeded(seed), t = Array.from({ length: count(P) }, (_, i) => i);
  for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  return t;
}

// ---------- improvement ----------
const EPS = 1e-10;
/** One improving 2-opt move (first found). Returns the gain, or 0 when the tour is 2-optimal. */
export function twoOptMove(P: Pts, t: number[]): number {
  const n = t.length; if (n < 4) return 0;
  for (let i = 0; i < n - 2; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const a = t[i], b = t[i + 1], c = t[j], d = t[(j + 1) % n];
    const delta = dist(P, a, c) + dist(P, b, d) - dist(P, a, b) - dist(P, c, d);
    if (delta < -EPS) { for (let l = i + 1, r = j; l < r; l++, r--) { const x = t[l]; t[l] = t[r]; t[r] = x; } return -delta; }
  }
  return 0;
}
/** One improving Or-opt move: take a run of 1 to 3 cities and drop it, either way round, between two other cities. */
export function orOptMove(P: Pts, t: number[]): number {
  const n = t.length; if (n < 5) return 0;
  for (let L = 1; L <= 3; L++) for (let i = 0; i + L <= n; i++) {
    const prev = t[(i - 1 + n) % n], first = t[i], last = t[i + L - 1], next = t[(i + L) % n];
    if (prev === next) continue;
    const rem = dist(P, prev, first) + dist(P, last, next) - dist(P, prev, next);
    for (let j = 0; j < n; j++) {
      const inSeg = (p: number) => { const q = (p - i + n) % n; return q < L; };
      if (inSeg(j) || inSeg((j + 1) % n)) continue;
      const a = t[j], b = t[(j + 1) % n], base = dist(P, a, b);
      const fwd = dist(P, a, first) + dist(P, last, b) - base, rev = dist(P, a, last) + dist(P, first, b) - base;
      const best = Math.min(fwd, rev);
      if (best < rem - EPS) {
        const seg = []; for (let q = 0; q < L; q++) seg.push(t[(i + q) % n]); if (rev < fwd) seg.reverse();
        const rest: number[] = []; for (let q = 0; q < n - L; q++) rest.push(t[(i + L + q) % n]);
        const at = rest.indexOf(a); rest.splice(at + 1, 0, ...seg);
        for (let q = 0; q < n; q++) t[q] = rest[q]; return rem - best;
      }
    }
  }
  return 0;
}
export function localSearch(P: Pts, t: number[], useOr = true): number[] {
  for (let guard = 0; guard < 100000; guard++) { if (twoOptMove(P, t) > 0) continue; if (useOr && orOptMove(P, t) > 0) continue; break; }
  return t;
}

export type Anneal = { t: number[]; best: number[]; cur: number; bestLen: number; T: number; T0: number; Tend: number; alpha: number; it: number; total: number; rand: () => number };
export function annealStart(P: Pts, tour: number[], total: number, seed = 1, t0Factor = 0.5): Anneal {
  const n = tour.length, L = tourLength(P, tour), avg = Math.max(L / Math.max(n, 1), 1e-9), T0 = avg * t0Factor, Tend = avg * 0.002;
  return { t: tour.slice(), best: tour.slice(), cur: L, bestLen: L, T: T0, T0, Tend, alpha: Math.pow(Tend / T0, 1 / Math.max(1, total)), it: 0, total, rand: seeded(seed) };
}
/** Run `steps` random 2-opt proposals, accepting a worse tour with probability exp(-extra/T). Returns true while there is more to do. */
export function annealRun(P: Pts, s: Anneal, steps: number): boolean {
  const n = s.t.length; if (n < 4) { s.it = s.total; return false; }
  for (let k = 0; k < steps && s.it < s.total; k++, s.it++) {
    let i = Math.floor(s.rand() * n), j = Math.floor(s.rand() * n); if (i > j) [i, j] = [j, i]; if (j - i < 2 || (i === 0 && j === n - 1)) { s.T *= s.alpha; continue; }
    const a = s.t[i], b = s.t[i + 1], c = s.t[j], d = s.t[(j + 1) % n];
    const delta = dist(P, a, c) + dist(P, b, d) - dist(P, a, b) - dist(P, c, d);
    if (delta < 0 || s.rand() < Math.exp(-delta / s.T)) {
      for (let l = i + 1, r = j; l < r; l++, r--) { const x = s.t[l]; s.t[l] = s.t[r]; s.t[r] = x; }
      s.cur += delta; if (s.cur < s.bestLen - 1e-12) { s.bestLen = s.cur; s.best = s.t.slice(); }
    }
    s.T *= s.alpha;
  }
  return s.it < s.total;
}

// ---------- exact ----------
export const HK_MAX = 13;
/** Held-Karp dynamic programme over subsets: O(2^n n^2). */
export function heldKarp(P: Pts): { length: number; tour: number[] } {
  const n = count(P); if (n > HK_MAX) throw new Error(`exact search stops at ${HK_MAX} cities`);
  if (n < 4) { const t = Array.from({ length: n }, (_, i) => i); return { length: tourLength(P, t), tour: t }; }
  const m = n - 1, S = 1 << m, dp = new Float64Array(S * m).fill(Infinity), par = new Int8Array(S * m).fill(-1);
  for (let j = 0; j < m; j++) dp[(1 << j) * m + j] = dist(P, m, j);
  for (let s = 1; s < S; s++) for (let j = 0; j < m; j++) {
    if (!(s & (1 << j))) continue; const cur = dp[s * m + j]; if (cur === Infinity) continue;
    for (let k = 0; k < m; k++) { if (s & (1 << k)) continue; const ns = s | (1 << k), v = cur + dist(P, j, k); if (v < dp[ns * m + k]) { dp[ns * m + k] = v; par[ns * m + k] = j; } }
  }
  let best = Infinity, last = 0; for (let j = 0; j < m; j++) { const v = dp[(S - 1) * m + j] + dist(P, j, m); if (v < best) { best = v; last = j; } }
  const tour = [m]; let s = S - 1, j = last; const rev: number[] = [];
  while (j >= 0) { rev.push(j); const pj = par[s * m + j]; s &= ~(1 << j); j = pj; }
  return { length: best, tour: tour.concat(rev.reverse()) };
}
/** Number of different round trips through n cities: (n-1)!/2, as a string so it never overflows. */
export function tourCount(n: number): bigint { if (n < 3) return 1n; let f = 1n; for (let i = 2; i <= n - 1; i++) f *= BigInt(i); return f / 2n; }
/** Beardwood-Halton-Hammersley estimate for n uniform random points in area A: about 0.7124 sqrt(n A). */
export const bhh = (n: number, A = 1) => 0.7124 * Math.sqrt(n * A);
export const HEURISTIC_NOTE = 'Christofides (1976): a tour at most 1.5 times the best, using a minimum matching on the odd-degree cities of the spanning tree.';
