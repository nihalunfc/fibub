// Graph spectra: adjacency and Laplacian eigenvalues, Fiedler vector, spectral cut, Cheeger bounds,
// spanning trees (matrix-tree theorem), heat and random-walk diffusion. Plain maths, no DOM.

export type Edge = [number, number];
export type Graph = { n: number; edges: Edge[]; names: string[] };

export const MAX_N = 60;

// ---------- reading an edge list ----------
/** "1-2, 2-3" or "a b" per line. Names are numbered in order of first appearance. A lone name (no partner) is an isolated vertex. */
export function parseEdgeList(text: string, extraIsolated = 0): { graph: Graph | null; error: string } {
  const names: string[] = []; const idx = new Map<string, number>(); const edges: Edge[] = []; const seen = new Set<string>();
  const id = (s: string) => { if (!idx.has(s)) { idx.set(s, names.length); names.push(s); } return idx.get(s)!; };
  const lines = text.split(/[\n;,]+/).map((s) => s.trim()).filter(Boolean);
  for (const ln of lines) {
    const toks = ln.split(/\s*(?:-|–|—|>|<|~|\s)\s*/).map((s) => s.trim()).filter(Boolean);
    if (toks.length === 1) { id(toks[0]); continue; }
    if (toks.length !== 2) return { graph: null, error: `"${ln}" should be two vertices, like 1-2.` };
    if (toks[0] === toks[1]) return { graph: null, error: `"${ln}" joins a vertex to itself; loops are left out here.` };
    const a = id(toks[0]), b = id(toks[1]); const k = a < b ? `${a},${b}` : `${b},${a}`;
    if (!seen.has(k)) { seen.add(k); edges.push(a < b ? [a, b] : [b, a]); }
    if (names.length > MAX_N) return { graph: null, error: `At most ${MAX_N} vertices, please.` };
  }
  for (let i = 0; i < extraIsolated; i++) id(String(names.length + 1));
  if (names.length === 0) return { graph: null, error: 'Type at least one edge, like 1-2.' };
  if (names.length > MAX_N) return { graph: null, error: `At most ${MAX_N} vertices, please.` };
  return { graph: { n: names.length, edges, names }, error: '' };
}

export function edgesToText(g: Graph): string {
  const used = new Set<number>(); g.edges.forEach(([a, b]) => { used.add(a); used.add(b); });
  const parts = g.edges.map(([a, b]) => `${g.names[a]}-${g.names[b]}`);
  for (let i = 0; i < g.n; i++) if (!used.has(i)) parts.push(g.names[i]);
  return parts.join(', ');
}

const mk = (n: number, edges: Edge[]): Graph => ({ n, edges, names: Array.from({ length: n }, (_, i) => String(i + 1)) });
export const pathGraph = (n: number) => mk(n, Array.from({ length: n - 1 }, (_, i) => [i, i + 1] as Edge));
export const cycleGraph = (n: number) => mk(n, Array.from({ length: n }, (_, i) => [Math.min(i, (i + 1) % n), Math.max(i, (i + 1) % n)] as Edge));
export function completeGraph(n: number) { const e: Edge[] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([i, j]); return mk(n, e); }
export const starGraph = (n: number) => mk(n, Array.from({ length: n - 1 }, (_, i) => [0, i + 1] as Edge));
export function gridGraph(r: number, c: number) { const e: Edge[] = []; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) { const v = i * c + j; if (j + 1 < c) e.push([v, v + 1]); if (i + 1 < r) e.push([v, v + c]); } return mk(r * c, e); }
export function petersenGraph() { const e: Edge[] = []; for (let i = 0; i < 5; i++) { e.push([i, (i + 1) % 5].sort((a, b) => a - b) as Edge); e.push([i, i + 5]); e.push([5 + i, 5 + (i + 2) % 5].sort((a, b) => a - b) as Edge); } return mk(10, e); }
/** Two complete graphs K_k joined by one bridge (the barbell). */
export function barbellGraph(k: number) { const a = completeGraph(k).edges; const b = a.map(([x, y]) => [x + k, y + k] as Edge); return mk(2 * k, [...a, ...b, [k - 1, k]]); }
/** Tiny seeded random numbers so "random" graphs can be shared and tested. */
export function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
export function randomGraph(n: number, p: number, seed: number) { const r = rng(seed); const e: Edge[] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r() < p) e.push([i, j]); return mk(n, e); }
export function disjointUnion(a: Graph, b: Graph): Graph { return mk(a.n + b.n, [...a.edges, ...b.edges.map(([x, y]) => [x + a.n, y + a.n] as Edge)]); }

// ---------- matrices ----------
export function adjacency(g: Graph): number[][] { const A = Array.from({ length: g.n }, () => new Array(g.n).fill(0)); for (const [a, b] of g.edges) { A[a][b] = 1; A[b][a] = 1; } return A; }
export const degrees = (g: Graph) => { const d = new Array(g.n).fill(0); for (const [a, b] of g.edges) { d[a]++; d[b]++; } return d as number[]; };
export function laplacian(g: Graph): number[][] { const A = adjacency(g), d = degrees(g); return A.map((row, i) => row.map((v, j) => (i === j ? d[i] : -v))); }

/** All eigenvalues (ascending) and unit eigenvectors (vectors[k][i] = i-th entry of the k-th eigenvector) of a symmetric matrix, by cyclic Jacobi rotations. */
export function symEigen(M: number[][]): { values: number[]; vectors: number[][] } {
  const n = M.length; const a = M.map((r) => r.slice()); const V = Array.from({ length: n }, (_, i) => { const r = new Array(n).fill(0); r[i] = 1; return r; });
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] * a[i][j];
    if (off < 1e-26) break;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]); const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)); const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i][i] - a[j][j]);
  const values = order.map((i) => a[i][i]); const vectors = order.map((i) => { const v = V.map((r) => r[i]); let big = 0; for (let k = 0; k < n; k++) if (Math.abs(v[k]) > Math.abs(v[big]) + 1e-9) big = k; if (v[big] < 0) for (let k = 0; k < n; k++) v[k] = -v[k]; return v; });
  return { values, vectors };
}

export function components(g: Graph): number[] {
  const par = Array.from({ length: g.n }, (_, i) => i); const f = (x: number): number => (par[x] === x ? x : (par[x] = f(par[x])));
  for (const [a, b] of g.edges) par[f(a)] = f(b);
  const lab = new Map<number, number>(); return par.map((_, i) => { const r = f(i); if (!lab.has(r)) lab.set(r, lab.size); return lab.get(r)!; });
}

// ---------- cuts ----------
export function cutSize(g: Graph, inS: boolean[]): number { let c = 0; for (const [a, b] of g.edges) if (inS[a] !== inS[b]) c++; return c; }

/** Edge expansion (Cheeger constant) h = min over S with |S| <= n/2 of |edges leaving S| / |S|, by trying every subset. Only for n <= 20. */
export function cheegerExact(g: Graph): { h: number; set: number[] } | null {
  const n = g.n; if (n < 2 || n > 20) return null;
  const adj = new Array(n).fill(0); for (const [a, b] of g.edges) { adj[a] |= 1 << b; adj[b] |= 1 << a; }
  const deg = degrees(g); let best = Infinity, bestMask = 0;
  const pc = (x: number) => { x -= (x >> 1) & 0x55555555; x = (x & 0x33333333) + ((x >> 2) & 0x33333333); return (((x + (x >> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
  for (let m = 1; m < 1 << n; m++) {
    const k = pc(m); if (k > n / 2) continue;
    let inside = 0; for (let v = 0; v < n; v++) if (m >> v & 1) inside += pc(adj[v] & m); // each inside edge counted twice
    let vol = 0; for (let v = 0; v < n; v++) if (m >> v & 1) vol += deg[v];
    const cut = vol - inside; const h = cut / k;
    if (h < best - 1e-12) { best = h; bestMask = m; }
  }
  return { h: best, set: Array.from({ length: n }, (_, v) => v).filter((v) => bestMask >> v & 1) };
}

/** Sweep cut: sort vertices by a vector, take the prefix with the smallest (edges leaving) / min(|S|, n-|S|). */
export function sweepCut(g: Graph, vec: number[]): { phi: number; set: number[]; cut: number } {
  const n = g.n; const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => vec[a] - vec[b] || a - b);
  const inS = new Array(n).fill(false); let best = Infinity, bestK = 1, bestCut = 0;
  for (let k = 1; k < n; k++) { inS[order[k - 1]] = true; const c = cutSize(g, inS); const phi = c / Math.min(k, n - k); if (phi < best - 1e-12) { best = phi; bestK = k; bestCut = c; } }
  return { phi: best, set: order.slice(0, bestK), cut: bestCut };
}

export type Analysis = {
  n: number; m: number; adjVals: number[]; lapVals: number[]; lapVecs: number[][]; adjVecs: number[][]; comps: number; comp: number[];
  lambda2: number; fiedler: number[]; dmax: number; spanningTrees: number | null; cheeger: { lower: number; upper: number; exact: number | null; sweep: number; set: number[]; cut: number };
};

export function analyse(g: Graph): Analysis {
  const n = g.n, m = g.edges.length; const A = adjacency(g), L = laplacian(g);
  const ea = symEigen(A), el = symEigen(L); const comp = components(g); const comps = Math.max(-1, ...comp) + 1;
  const dmax = Math.max(0, ...degrees(g)); const lambda2 = n >= 2 ? Math.max(0, el.values[1]) : 0;
  // A disconnected graph has a whole family of eigenvectors for eigenvalue 0; the natural "Fiedler vector" then just says which side each piece is on.
  const fiedler = n < 2 ? [0] : comps > 1 ? comp.map((c) => (c === 0 ? 1 : -1) / Math.sqrt(n)) : el.vectors[1];
  const sw = n >= 2 ? sweepCut(g, fiedler) : { phi: 0, set: [], cut: 0 };
  const ex = cheegerExact(g);
  // matrix-tree theorem: spanning trees = (product of the non-zero Laplacian eigenvalues) / n; only when connected
  let st: number | null = null; if (comps === 1 && n >= 1) { let p = 1; for (let i = 1; i < n; i++) p *= el.values[i]; st = Math.round(p / n * 1e6) / 1e6; if (Math.abs(st - Math.round(st)) < 1e-4 * Math.max(1, st)) st = Math.round(st); }
  const lower = lambda2 / 2, upper = Math.sqrt(Math.max(0, lambda2 * (2 * dmax - lambda2)));
  return { n, m, adjVals: ea.values, adjVecs: ea.vectors, lapVals: el.values, lapVecs: el.vectors, comps, comp, lambda2, fiedler, dmax, spanningTrees: st, cheeger: { lower, upper, exact: ex ? ex.h : null, sweep: sw.phi, set: sw.set, cut: sw.cut } };
}

// ---------- diffusion ----------
/** Heat diffusion u(t) = exp(-t L) u0 from the Laplacian's eigenpairs. */
export function heat(vals: number[], vecs: number[][], u0: number[], t: number): number[] {
  const n = u0.length; const out = new Array(n).fill(0);
  for (let k = 0; k < n; k++) { let c = 0; for (let i = 0; i < n; i++) c += vecs[k][i] * u0[i]; c *= Math.exp(-t * vals[k]); for (let i = 0; i < n; i++) out[i] += c * vecs[k][i]; }
  return out;
}
/** One step of the lazy random walk p <- p (I + D^-1 A) / 2 (isolated vertices stay put). */
export function walkStep(g: Graph, p: number[]): number[] {
  const d = degrees(g); const q = p.map((x) => x / 2);
  for (const [a, b] of g.edges) { q[b] += p[a] / (2 * d[a]); q[a] += p[b] / (2 * d[b]); }
  for (let i = 0; i < g.n; i++) if (d[i] === 0) q[i] += p[i] / 2;
  return q;
}
/** Total variation distance to the walk's long-run distribution (proportional to degree) on the start vertex's component. */
export function walkDistance(g: Graph, p: number[], start: number, comp: number[]): number {
  const d = degrees(g); let vol = 0; for (let i = 0; i < g.n; i++) if (comp[i] === comp[start]) vol += d[i] || 1; let tv = 0;
  for (let i = 0; i < g.n; i++) tv += Math.abs(p[i] - (comp[i] === comp[start] ? (d[i] || 1) / vol : 0));
  return tv / 2;
}

// ---------- layout ----------
export function circleLayout(n: number): [number, number][] { return Array.from({ length: n }, (_, i) => [Math.cos((2 * Math.PI * i) / n - Math.PI / 2), Math.sin((2 * Math.PI * i) / n - Math.PI / 2)]); }
/** Spectral layout: coordinates from the Laplacian eigenvectors for the 2nd and 3rd smallest eigenvalues, scaled to [-1, 1]. */
export function spectralLayout(a: Analysis): [number, number][] {
  const n = a.n; if (n < 3) return circleLayout(n);
  const sc = (v: number[]) => { const m = Math.max(1e-12, ...v.map(Math.abs)); return v.map((x) => x / m); };
  const x = sc(a.lapVecs[1]), y = sc(a.lapVecs[2]);
  return x.map((xi, i) => [xi, y[i]] as [number, number]);
}

// ---------- isomorphism (tiny graphs) and cospectral pairs ----------
export function isIsomorphic(a: Graph, b: Graph): boolean {
  if (a.n !== b.n || a.edges.length !== b.edges.length || a.n > 9) return false; // the search is only meant for tiny graphs
  const da = degrees(a).slice().sort().join(), db = degrees(b).slice().sort().join(); if (da !== db) return false;
  const A = adjacency(a), B = adjacency(b), n = a.n; const perm: number[] = []; const used = new Array(n).fill(false);
  const go = (i: number): boolean => { if (i === n) return true; for (let v = 0; v < n; v++) { if (used[v]) continue; let ok = true; for (let j = 0; j < i; j++) if (A[i][j] !== B[v][perm[j]]) { ok = false; break; } if (!ok) continue; used[v] = true; perm[i] = v; if (go(i + 1)) return true; used[v] = false; } return false; };
  return go(0);
}
export function sameSpectrum(x: number[], y: number[], tol = 1e-8) { return x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) <= tol); }

/** The classic smallest cospectral pair: the star K1,4 and the 4-cycle plus an isolated vertex (both have adjacency eigenvalues -2, 0, 0, 0, 2). */
export const COSPECTRAL_A = (): Graph => starGraph(5);
export const COSPECTRAL_B = (): Graph => mk(5, cycleGraph(4).edges);
/** The smallest connected cospectral pair (6 vertices, 7 edges), found by trying all 6-vertex graphs: same adjacency eigenvalues, different shapes. */
export const COSPECTRAL6_A = (): Graph => mk(6, [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 4], [2, 3]]);
export const COSPECTRAL6_B = (): Graph => mk(6, [[0, 2], [0, 3], [0, 5], [1, 2], [1, 3], [1, 4], [2, 3]]);
