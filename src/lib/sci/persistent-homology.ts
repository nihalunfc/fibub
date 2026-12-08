// Persistent homology of a Vietoris-Rips filtration (diameter = edge length convention, as in Ripser and GUDHI) over Z/2.
// H0 by union-find; H1, H2 and H3 by cohomology column reduction in decreasing filtration order with clearing and an implicit
// reduction matrix (the Ripser scheme; H3 uses the same code with 4-simplices, meant for up to 60 points); representative H1 cycles by explicit homology reduction. Also point-cloud generators,
// Betti curves, persistence landscapes and images, and bottleneck and Wasserstein distances between diagrams.
import { num, parseTable } from './num.ts';

export type Bar = { dim: number; birth: number; death: number }; // death = Infinity for a class alive at the end of the filtration

// ---------------------------------------------------------------- input
export function distFromPoints(pts: number[][]): Float64Array {
  const n = pts.length, d = pts[0]?.length ?? 0, D = new Float64Array(n * n);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { let s = 0; for (let k = 0; k < d; k++) { const t = pts[i][k] - pts[j][k]; s += t * t; } D[i * n + j] = D[j * n + i] = Math.sqrt(s); }
  return D;
}
/** Graph (edge list) input: each line is "a b" or "a b w" (names are any words; w is a positive length, default 1). The metric is the shortest-path distance; two vertices in different components are infinitely far apart. */
export function parseGraph(text: string): Parsed & { labels?: string[]; edges?: number; weighted?: boolean } {
  const bad = (error: string): Parsed => ({ n: 0, dim: 0, D: new Float64Array(0), kind: 'graph', error });
  const idx = new Map<string, number>(), labels: string[] = [], E: [number, number, number][] = [];
  const id = (s: string) => { let k = idx.get(s); if (k === undefined) { k = labels.length; idx.set(s, k); labels.push(s); } return k; };
  const lines = text.split(/\r?\n/); let weighted = false;
  for (let li = 0; li < lines.length; li++) {
    const t = lines[li].replace(/#.*$/, '').trim(); if (!t) continue;
    const w = t.split(/[\s,;]+/).filter(Boolean); if (li === 0 && /^(source|src|from|node|vertex|u)$/i.test(w[0] ?? '') && w.length >= 2) continue; // header
    if (w.length < 2 || w.length > 3) return bad(`Line ${li + 1}: write one edge as "a b" or "a b length".`);
    let len = 1; if (w.length === 3) { len = num(w[2]); if (!(len > 0) || !Number.isFinite(len)) return bad(`Line ${li + 1}: the edge length must be a positive number.`); weighted = true; }
    const a = id(w[0]), b = id(w[1]); if (a !== b) E.push([a, b, len]);
  }
  const n = labels.length; if (n < 3) return bad('Give at least 3 vertices (one edge per line, for example "a b").');
  if (n > 400) return bad(`Use at most 400 vertices (this has ${n}).`);
  const adj: [number, number][][] = Array.from({ length: n }, () => []); for (const [a, b, w] of E) { adj[a].push([b, w]); adj[b].push([a, w]); }
  const D = new Float64Array(n * n).fill(Infinity);
  for (let s = 0; s < n; s++) { // Dijkstra with a simple array (n <= 400)
    const dist = D.subarray(s * n, s * n + n), done = new Uint8Array(n); dist[s] = 0;
    for (let it = 0; it < n; it++) { let u = -1, m = Infinity; for (let v = 0; v < n; v++) if (!done[v] && dist[v] < m) { m = dist[v]; u = v; } if (u < 0) break; done[u] = 1; for (const [v, w] of adj[u]) if (m + w < dist[v]) dist[v] = m + w; }
  }
  return { n, dim: 0, D, kind: 'graph', labels, edges: E.length, weighted };
}
export type Parsed = { n: number; dim: number; points?: number[][]; D: Float64Array; kind: 'points' | 'matrix' | 'graph'; error?: string };
/** Read pasted text: rows of numbers are points (columns = coordinates) unless the table is a square symmetric matrix with zero diagonal, which is a distance matrix. */
export function parseCloud(text: string, mode: 'auto' | 'points' | 'matrix' = 'auto'): Parsed {
  const bad = (error: string): Parsed => ({ n: 0, dim: 0, D: new Float64Array(0), kind: 'points', error });
  const rows = parseTable(text); if (!rows.length) return bad('Paste or type some points: one point per line, coordinates separated by spaces, commas or tabs.');
  let body = rows; if (rows[0].some((c) => c !== '' && Number.isNaN(num(c)))) body = rows.slice(1);
  const w = body[0]?.length ?? 0; if (!body.length || !w) return bad('No numbers found.');
  const M: number[][] = [];
  for (let i = 0; i < body.length; i++) { if (body[i].length !== w) return bad(`Line ${i + 1} has ${body[i].length} numbers but the first has ${w}.`); const r = body[i].map(num); if (r.some((v) => !Number.isFinite(v))) return bad(`Line ${i + 1} contains something that is not a number.`); M.push(r); }
  const n = M.length, square = w === n && n >= 3 && M.every((r, i) => Math.abs(r[i]) < 1e-12 && r.every((v, j) => Math.abs(v - M[j][i]) < 1e-9 * (1 + Math.abs(v)) && v >= 0));
  if (mode === 'matrix' || (mode === 'auto' && square)) {
    if (!square) return bad('A distance matrix must be square, symmetric, with zeros on the diagonal and no negative entries.');
    const D = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i * n + j] = M[i][j]; return { n, dim: 0, D, kind: 'matrix' };
  }
  if (n < 3) return bad('Use at least 3 points.');
  return { n, dim: w, points: M, D: distFromPoints(M), kind: 'points' };
}

// ---------------------------------------------------------------- generators (seeded)
export function rng(seed: number) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() || 1e-12)) * Math.cos(2 * Math.PI * r());
export type Shape = 'circle' | 'two-circles' | 'figure-eight' | 'sphere' | 'torus' | 'clusters' | 'square' | 'line-noise';
export function generate(shape: Shape, n: number, noise: number, seed: number, evenly = false): number[][] {
  const r = rng(seed), P: number[][] = [], tau = 2 * Math.PI, ang = (i: number, m: number) => (evenly ? (tau * i) / m : tau * r());
  const add = (p: number[]) => P.push(p.map((v) => v + noise * gauss(r)));
  if (shape === 'circle') for (let i = 0; i < n; i++) { const a = ang(i, n); add([Math.cos(a), Math.sin(a)]); }
  else if (shape === 'two-circles') for (let i = 0; i < n; i++) { const a = ang(i, Math.ceil(n / 2)), c = i % 2 ? 2.6 : 0; add([c + Math.cos(a), Math.sin(a)]); }
  else if (shape === 'figure-eight') for (let i = 0; i < n; i++) { const a = ang(i, n), c = i % 2 ? 1 : -1; add([c + Math.cos(a), Math.sin(a)]); }
  else if (shape === 'sphere') for (let i = 0; i < n; i++) { const x = gauss(r), y = gauss(r), z = gauss(r), l = Math.hypot(x, y, z) || 1; add([x / l, y / l, z / l]); }
  else if (shape === 'torus') for (let i = 0; i < n; i++) { const u = tau * r(), v = tau * r(); add([(2 + Math.cos(v)) * Math.cos(u), (2 + Math.cos(v)) * Math.sin(u), Math.sin(v)]); }
  else if (shape === 'clusters') for (let i = 0; i < n; i++) { const c = i % 3, cx = [0, 4, 2][c], cy = [0, 0, 3.5][c]; P.push([cx + 0.35 * gauss(r) + noise * gauss(r), cy + 0.35 * gauss(r) + noise * gauss(r)]); }
  else if (shape === 'square') for (let i = 0; i < n; i++) add([r(), r()]);
  else for (let i = 0; i < n; i++) add([(2 * i) / Math.max(1, n - 1) - 1, 0]);
  return P;
}
/** Flat torus: the s x s grid with wrap-around and the l-infinity metric (spacing 1). Returns a distance matrix: its Rips complex has Betti numbers (1, 2, 1) at scale 1. */
export function flatTorusMatrix(s: number): { n: number; D: Float64Array } {
  const n = s * s, D = new Float64Array(n * n), w = (a: number, b: number) => { const d = Math.abs(a - b); return Math.min(d, s - d); };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i * n + j] = Math.max(w(i % s, j % s), w(Math.floor(i / s), Math.floor(j / s)));
  return { n, D };
}

// ---------------------------------------------------------------- persistent homology
const binom: Float64Array[] = []; // binom[v][k] = C(v, k) for v up to 1024, k up to 5
function ensureBinom(n: number) { for (let v = binom.length; v <= n; v++) { const row = new Float64Array(6); row[0] = 1; for (let k = 1; k < 6; k++) row[k] = v === 0 ? 0 : binom[v - 1][k - 1] + binom[v - 1][k]; binom.push(row); } }
/** Index of a simplex from its vertices in decreasing order (combinatorial number system). */
function simplexIdx(vs: ArrayLike<number>, m: number): number { let s = 0; for (let i = 0; i < m; i++) s += binom[vs[i]][m - i]; return s; }

class Heap { // min-heap on (diam, idx)
  d: number[] = []; ix: number[] = [];
  get size() { return this.d.length; }
  private less(a: number, b: number) { return this.d[a] < this.d[b] || (this.d[a] === this.d[b] && this.ix[a] < this.ix[b]); }
  private swap(a: number, b: number) { let t = this.d[a]; this.d[a] = this.d[b]; this.d[b] = t; t = this.ix[a]; this.ix[a] = this.ix[b]; this.ix[b] = t; }
  push(d: number, i: number) { this.d.push(d); this.ix.push(i); let c = this.d.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (this.less(c, p)) { this.swap(c, p); c = p; } else break; } }
  heapify() { const n = this.d.length; for (let s = (n >> 1) - 1; s >= 0; s--) this.down(s); }
  private down(s: number) { const n = this.d.length; for (;;) { let m = s; const l = 2 * s + 1, r = l + 1; if (l < n && this.less(l, m)) m = l; if (r < n && this.less(r, m)) m = r; if (m === s) break; this.swap(s, m); s = m; } }
  pop() { const n = this.d.length - 1; this.swap(0, n); this.d.pop(); this.ix.pop(); if (n > 0) this.down(0); }
}

export type PHOptions = { maxDim: 0 | 1 | 2 | 3; thresh?: number; onProgress?: (frac: number, label: string) => void; shouldStop?: () => boolean };
export type PHResult = { bars: Bar[]; thresh: number; enclosing: number; counts: number[]; n: number; stopped: boolean };
export const LIMITS = { h1: 400, h2: 150, h3: 60 };

export function computePH(D: Float64Array, n: number, o: PHOptions): PHResult {
  if (n < 2) throw new Error('Need at least 2 points.');
  if (D.length !== n * n) throw new Error('The distance matrix has the wrong size.');
  ensureBinom(n + 2);
  let enclosing = Infinity; for (let i = 0; i < n; i++) { let m = 0; for (let j = 0; j < n; j++) m = Math.max(m, D[i * n + j]); enclosing = Math.min(enclosing, m); }
  if (!Number.isFinite(enclosing)) { enclosing = 0; for (let i = 0; i < n * n; i++) if (Number.isFinite(D[i]) && D[i] > enclosing) enclosing = D[i]; } // disconnected graph: stop at the longest finite distance
  const thresh = Math.min(o.thresh && o.thresh > 0 ? o.thresh : Infinity, enclosing), bars: Bar[] = [], counts = [n];
  // H0: Kruskal with union-find; the edges that merge components are cleared from the H1 columns
  const edges: { d: number; i: number; j: number; idx: number }[] = [];
  for (let i = 1; i < n; i++) for (let j = 0; j < i; j++) { const d = D[i * n + j]; if (d <= thresh) edges.push({ d, i, j, idx: binom[i][2] + j }); }
  edges.sort((a, b) => a.d - b.d || a.idx - b.idx); counts.push(edges.length);
  const par = Int32Array.from({ length: n }, (_, i) => i), find = (x: number) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  const cleared = new Set<number>(); let comps = n;
  for (const e of edges) { const a = find(e.i), b = find(e.j); if (a !== b) { par[a] = b; comps--; cleared.add(e.idx); if (e.d > 0) bars.push({ dim: 0, birth: 0, death: e.d }); } }
  for (let c = 0; c < comps; c++) bars.push({ dim: 0, birth: 0, death: Infinity });
  let stopped = false, prevCleared = cleared;
  for (let d = 1; d <= o.maxDim && !stopped; d++) {
    // columns: all d-simplices with diameter <= thresh, not cleared, latest first
    const m = d + 1, verts: number[][] = [], diam: number[] = [], idxs: number[] = [];
    const vs = new Array<number>(m);
    const rec = (pos: number, maxv: number, curD: number) => {
      if (pos === m) { verts.push(vs.slice()); diam.push(curD); idxs.push(simplexIdx(vs, m)); return; }
      for (let v = maxv - 1; v >= m - 1 - pos; v--) { let dd = curD, okv = true; for (let t = 0; t < pos; t++) { const x = D[v * n + vs[t]]; if (x > thresh) { okv = false; break; } if (x > dd) dd = x; } if (!okv) continue; vs[pos] = v; rec(pos + 1, v, dd); }
    };
    rec(0, n, 0);
    const cols: number[] = []; for (let c = 0; c < verts.length; c++) if (!prevCleared.has(idxs[c])) cols.push(c);
    cols.sort((a, b) => diam[b] - diam[a] || idxs[b] - idxs[a]); counts.push(verts.length);
    const owner = new Map<number, number[]>(), newCleared = new Set<number>(), tmpV = new Array<number>(m + 1);
    const cofaces = (c: number, h: Heap, bulk: boolean) => {
      const s = verts[c], dc = diam[c];
      for (let v = 0; v < n; v++) {
        let mx = dc, okv = true; for (let t = 0; t < m; t++) { if (s[t] === v) { okv = false; break; } const x = D[v * n + s[t]]; if (x > thresh) { okv = false; break; } if (x > mx) mx = x; }
        if (!okv) continue;
        // insert v into the decreasing vertex list
        let p = 0; while (p < m && s[p] > v) p++;
        for (let t = 0; t < p; t++) tmpV[t] = s[t]; tmpV[p] = v; for (let t = p; t < m; t++) tmpV[t + 1] = s[t];
        const id = simplexIdx(tmpV, m + 1);
        if (bulk) { h.d.push(mx); h.ix.push(id); } else h.push(mx, id);
      }
    };
    const pivot = (h: Heap): boolean => { for (;;) { if (!h.size) return false; const td = h.d[0], ti = h.ix[0]; h.pop(); if (h.size && h.d[0] === td && h.ix[0] === ti) { h.pop(); continue; } h.push(td, ti); return true; } };
    let done = 0;
    for (const c of cols) {
      if ((done++ & 255) === 0) { o.onProgress?.(done / cols.length, `H${d}`); if (o.shouldStop?.()) { stopped = true; break; } }
      const h = new Heap(); cofaces(c, h, true); h.heapify();
      let V: number[] = [c];
      for (;;) {
        if (!pivot(h)) { bars.push({ dim: d, birth: diam[c], death: Infinity }); break; }
        const pd = h.d[0], pi = h.ix[0], ow = owner.get(pi);
        if (!ow) { owner.set(pi, V); newCleared.add(pi); if (pd > diam[c]) bars.push({ dim: d, birth: diam[c], death: pd }); break; }
        const set = new Set(V); for (const s of ow) { cofaces(s, h, false); if (set.has(s)) set.delete(s); else set.add(s); } V = Array.from(set);
      }
    }
    prevCleared = newCleared;
  }
  bars.sort((a, b) => a.dim - b.dim || b.death - b.birth - (a.death - a.birth) || a.birth - b.birth);
  return { bars, thresh, enclosing, counts, n, stopped };
}

// ---------------------------------------------------------------- representative H1 cycle (explicit homology reduction)
/** An edge cycle (pairs of vertex indices) representing the H1 class that is born at bar.birth and dies at bar.death. Null if not found or too large. */
export function representativeCycle(D: Float64Array, n: number, bar: Bar, thresh: number): { cycle: [number, number][] } | { error: string } {
  if (bar.dim !== 1 || !Number.isFinite(bar.death)) return { error: 'A representative cycle is available for finite H1 bars only.' };
  if (n > 160) return { error: 'Representative cycles are computed for up to 160 points.' };
  ensureBinom(n + 2);
  const lim = Math.min(thresh, bar.death), eps = 1e-12 * (1 + lim);
  const E: { d: number; i: number; j: number; idx: number }[] = [];
  for (let i = 1; i < n; i++) for (let j = 0; j < i; j++) { const d = D[i * n + j]; if (d <= lim + eps) E.push({ d, i, j, idx: binom[i][2] + j }); }
  E.sort((a, b) => a.d - b.d || a.idx - b.idx); const rank = new Map<number, number>(); E.forEach((e, r) => rank.set(e.idx, r));
  const T: { d: number; e: [number, number, number] }[] = [];
  for (let i = 2; i < n; i++) for (let j = 1; j < i; j++) { if (D[i * n + j] > lim + eps) continue; for (let k = 0; k < j; k++) { const d = Math.max(D[i * n + j], D[i * n + k], D[j * n + k]); if (d <= lim + eps) T.push({ d, e: [rank.get(binom[i][2] + j)!, rank.get(binom[i][2] + k)!, rank.get(binom[j][2] + k)!] }); } }
  if (T.length > 600000) return { error: 'Too many triangles for a representative cycle (use fewer points).' };
  T.sort((a, b) => a.d - b.d);
  const R: Int32Array[] = [], low = new Map<number, number>();
  const sym = (a: Int32Array, b: Int32Array) => { const out: number[] = []; let x = 0, y = 0; while (x < a.length || y < b.length) { if (y >= b.length || (x < a.length && a[x] < b[y])) out.push(a[x++]); else if (x >= a.length || b[y] < a[x]) out.push(b[y++]); else { x++; y++; } } return Int32Array.from(out); };
  for (let t = 0; t < T.length; t++) {
    let col = Int32Array.from(T[t].e.slice().sort((a, b) => a - b));
    while (col.length) { const p = col[col.length - 1], o = low.get(p); if (o === undefined) break; col = sym(col, R[o]); }
    R.push(col);
    if (col.length) { const p = col[col.length - 1]; low.set(p, t); if (Math.abs(E[p].d - bar.birth) <= eps && Math.abs(T[t].d - bar.death) <= eps) return { cycle: Array.from(col, (r) => [E[r].i, E[r].j] as [number, number]) }; }
  }
  return { error: 'No representative found for this bar.' };
}

// ---------------------------------------------------------------- summaries of diagrams
export const finite = (bars: Bar[], dim: number) => bars.filter((b) => b.dim === dim && Number.isFinite(b.death));
export const bettiAt = (bars: Bar[], dim: number, eps: number) => bars.filter((b) => b.dim === dim && b.birth <= eps && eps < b.death).length;
export function bettiCurve(bars: Bar[], dim: number, grid: number[]) { return grid.map((e) => bettiAt(bars, dim, e)); }
/** The first k persistence landscape functions on a grid. */
export function landscape(bars: Bar[], dim: number, k: number, grid: number[]): number[][] {
  const fb = finite(bars, dim), out: number[][] = Array.from({ length: k }, () => new Array(grid.length).fill(0));
  grid.forEach((t, gi) => { const v = fb.map((b) => Math.min(t - b.birth, b.death - t)).filter((x) => x > 0).sort((a, b) => b - a); for (let j = 0; j < k; j++) out[j][gi] = v[j] ?? 0; });
  return out;
}
/** Persistence image (Adams et al. 2017): Gaussian bumps at (birth, persistence) weighted by persistence; res x res, row 0 = lowest persistence. */
export function persistenceImage(bars: Bar[], dim: number, res: number, sigma: number, maxBirth: number, maxPers: number): Float64Array {
  const img = new Float64Array(res * res), fb = finite(bars, dim);
  for (const b of fb) { const p = b.death - b.birth, w = p / maxPers; if (w <= 0) continue; for (let r = 0; r < res; r++) { const py = ((r + 0.5) / res) * maxPers; for (let c = 0; c < res; c++) { const px = ((c + 0.5) / res) * maxBirth, dx = px - b.birth, dy = py - p; img[r * res + c] += w * Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma)) / (2 * Math.PI * sigma * sigma); } } }
  return img;
}
export const totalPersistence = (bars: Bar[], dim: number, p = 1) => finite(bars, dim).reduce((a, b) => a + Math.pow(b.death - b.birth, p), 0);

// ---------------------------------------------------------------- bottleneck and Wasserstein distances (l-infinity ground metric, finite points only)
type Pt = [number, number];
const dpts = (bars: Bar[], dim: number): Pt[] => finite(bars, dim).filter((b) => b.death > b.birth).map((b) => [b.birth, b.death] as Pt);
const linf = (a: Pt, b: Pt) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
const toDiag = (a: Pt) => (a[1] - a[0]) / 2;
export function bottleneck(A: Bar[], B: Bar[], dim: number): number {
  const a = dpts(A, dim), b = dpts(B, dim), na = a.length, nb = b.length;
  if (!na && !nb) return 0;
  // left vertices: A (na) then diagonal images of B (nb); right: B (nb) then diagonal images of A (na)
  const L = na + nb;
  const cost = (u: number, v: number): number => { // distance between left u and right v
    if (u < na && v < nb) return linf(a[u], b[v]);
    if (u < na) return toDiag(a[u]) * (v - nb === u ? 1 : Infinity); // A point to its own diagonal copy
    if (v < nb) return toDiag(b[v]) * (u - na === v ? 1 : Infinity);
    return 0; // diagonal to diagonal
  };
  const cand = new Set<number>([0]); for (let u = 0; u < L; u++) for (let v = 0; v < L; v++) { const c = cost(u, v); if (Number.isFinite(c)) cand.add(c); }
  const vals = Array.from(cand).sort((x, y) => x - y);
  const feasible = (delta: number) => { // Hopcroft-Karp style augmenting paths (Kuhn with greedy init is enough at these sizes)
    const adj: number[][] = Array.from({ length: L }, (_, u) => { const r: number[] = []; for (let v = 0; v < L; v++) if (cost(u, v) <= delta + 1e-15) r.push(v); return r; });
    const mt = new Int32Array(L).fill(-1); let seen: Uint8Array;
    const tryK = (u: number): boolean => { for (const v of adj[u]) { if (seen[v]) continue; seen[v] = 1; if (mt[v] < 0 || tryK(mt[v])) { mt[v] = u; return true; } } return false; };
    for (let u = 0; u < L; u++) { seen = new Uint8Array(L); if (!tryK(u)) return false; }
    return true;
  };
  let lo = 0, hi = vals.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (feasible(vals[mid])) hi = mid; else lo = mid + 1; }
  return vals[lo];
}
/** Optimal assignment (Hungarian algorithm, O(n^3)) of a square cost matrix; returns the total cost. */
function hungarian(c: Float64Array, n: number): number {
  const u = new Float64Array(n + 1), v = new Float64Array(n + 1), p = new Int32Array(n + 1), way = new Int32Array(n + 1);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0; const minv = new Float64Array(n + 1).fill(Infinity), used = new Uint8Array(n + 1);
    do {
      used[j0] = 1; const i0 = p[j0]; let delta = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) if (!used[j]) { const cur = c[(i0 - 1) * n + (j - 1)] - u[i0] - v[j]; if (cur < minv[j]) { minv[j] = cur; way[j] = j0; } if (minv[j] < delta) { delta = minv[j]; j1 = j; } }
      for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  let tot = 0; for (let j = 1; j <= n; j++) tot += c[(p[j] - 1) * n + (j - 1)]; return tot;
}
/** p-Wasserstein distance between two diagrams (l-infinity ground metric, points may be matched to the diagonal). */
export function wasserstein(A: Bar[], B: Bar[], dim: number, p = 1): number {
  const a = dpts(A, dim), b = dpts(B, dim), na = a.length, nb = b.length, L = na + nb; if (!L) return 0;
  const c = new Float64Array(L * L);
  for (let u = 0; u < L; u++) for (let v = 0; v < L; v++) {
    let x = 0;
    if (u < na && v < nb) x = linf(a[u], b[v]); else if (u < na) x = toDiag(a[u]); else if (v < nb) x = toDiag(b[v]);
    c[u * L + v] = Math.pow(x, p);
  }
  return Math.pow(hungarian(c, L), 1 / p);
}
