// Quantum annealing basics, simulated on a classical computer (the first jobs people open D-Wave Ocean for):
// build a QUBO / Ising problem from max-cut, number partitioning, graph colouring, vertex cover or a pasted matrix;
// exact ground state by enumeration; simulated annealing and parallel tempering; the transverse-field annealing
// spectrum, minimum gap and Landau-Zener estimate; and real-time Schrodinger evolution of small instances.
// QUBO convention: E(x) = sum_i Q[i][i] x_i + sum_{i<j} Q[i][j] x_i x_j + offset, x in {0,1}; Ising: E(s) = sum h_i s_i + sum_{i<j} J_ij s_i s_j + offset, s = 2x - 1.
export interface Qubo { n: number; Q: number[][]; offset: number; labels?: string[] }
export interface Graph { n: number; edges: [number, number, number][] }

export function emptyQubo(n: number): Qubo { return { n, Q: Array.from({ length: n }, () => new Array(n).fill(0)), offset: 0 }; }
const addQ = (q: Qubo, i: number, j: number, v: number) => { if (i === j) q.Q[i][i] += v; else if (i < j) q.Q[i][j] += v; else q.Q[j][i] += v; };

export function maxCut(g: Graph): Qubo {
  const q = emptyQubo(g.n);
  for (const [u, v, w] of g.edges) { addQ(q, u, u, -w); addQ(q, v, v, -w); addQ(q, u, v, 2 * w); } // minimise minus the cut weight
  return q;
}
export function numberPartition(a: number[]): Qubo {
  const n = a.length, q = emptyQubo(n), c = a.reduce((s, v) => s + v, 0);
  for (let i = 0; i < n; i++) { addQ(q, i, i, 4 * a[i] * a[i] - 4 * c * a[i]); for (let j = i + 1; j < n; j++) addQ(q, i, j, 8 * a[i] * a[j]); }
  q.offset = c * c; return q; // (sum a_i (2 x_i - 1))^2
}
export function graphColouring(g: Graph, k: number, A = 1): Qubo {
  const q = emptyQubo(g.n * k), id = (v: number, c: number) => v * k + c;
  q.labels = Array.from({ length: g.n * k }, (_, i) => `v${Math.floor(i / k)}c${i % k}`);
  for (let v = 0; v < g.n; v++) { for (let c = 0; c < k; c++) { addQ(q, id(v, c), id(v, c), -A); for (let d = c + 1; d < k; d++) addQ(q, id(v, c), id(v, d), 2 * A); } q.offset += A; }
  for (const [u, v] of g.edges) for (let c = 0; c < k; c++) addQ(q, id(u, c), id(v, c), A);
  return q;
}
export function vertexCover(g: Graph, P = 2): Qubo {
  const q = emptyQubo(g.n);
  for (let v = 0; v < g.n; v++) addQ(q, v, v, 1);
  for (const [u, v] of g.edges) { q.offset += P; addQ(q, u, u, -P); addQ(q, v, v, -P); addQ(q, u, v, P); }
  return q;
}
/** A pasted square matrix: as a QUBO x^T M x, or as an Ising matrix (diagonal = fields h_i, off-diagonal pairs summed to J). */
export function fromMatrix(M: number[][], kind: 'qubo' | 'ising'): Qubo {
  const n = M.length, q = emptyQubo(n);
  if (kind === 'qubo') { for (let i = 0; i < n; i++) { q.Q[i][i] = M[i][i]; for (let j = i + 1; j < n; j++) q.Q[i][j] = M[i][j] + M[j][i]; } return q; }
  for (let i = 0; i < n; i++) { addQ(q, i, i, 2 * M[i][i]); q.offset -= M[i][i]; for (let j = i + 1; j < n; j++) { const J = M[i][j] + M[j][i]; addQ(q, i, j, 4 * J); addQ(q, i, i, -2 * J); addQ(q, j, j, -2 * J); q.offset += J; } }
  return q;
}
export interface Ising { n: number; h: number[]; J: number[][]; offset: number }
export function toIsing(q: Qubo): Ising {
  const n = q.n, h = new Array(n).fill(0), J = Array.from({ length: n }, () => new Array(n).fill(0)); let off = q.offset;
  for (let i = 0; i < n; i++) { h[i] += q.Q[i][i] / 2; off += q.Q[i][i] / 2; for (let j = i + 1; j < n; j++) { const v = q.Q[i][j]; if (!v) continue; J[i][j] = v / 4; h[i] += v / 4; h[j] += v / 4; off += v / 4; } }
  return { n, h, J, offset: off };
}
export const quboEnergy = (q: Qubo, x: ArrayLike<number>) => { let e = q.offset; for (let i = 0; i < q.n; i++) if (x[i]) { e += q.Q[i][i]; for (let j = i + 1; j < q.n; j++) if (x[j]) e += q.Q[i][j]; } return e; };
export const isingEnergy = (m: Ising, s: ArrayLike<number>) => { let e = m.offset; for (let i = 0; i < m.n; i++) { e += m.h[i] * s[i]; for (let j = i + 1; j < m.n; j++) e += m.J[i][j] * s[i] * s[j]; } return e; };

// ---------- graphs ----------
export const PRESET_GRAPHS: Record<string, Graph> = {
  petersen: { n: 10, edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9], [5, 7], [7, 9], [9, 6], [6, 8], [8, 5]].map(([a, b]) => [a, b, 1] as [number, number, number]) },
  cube: { n: 8, edges: [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]].map(([a, b]) => [a, b, 1] as [number, number, number]) },
  k5: { n: 5, edges: completeEdges(5) },
  c5: { n: 5, edges: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 0, 1]] },
  k6: { n: 6, edges: completeEdges(6) },
};
function completeEdges(n: number) { const e: [number, number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([i, j, 1]); return e; }
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function randomGraph(n: number, p: number, seed: number): Graph { const r = rng(seed), edges: [number, number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r() < p) edges.push([i, j, 1]); return { n, edges }; }
/** Parse "u v [w]" lines (0- or 1-based decided by the smallest label); returns an error string for bad input. */
export function parseEdges(text: string): Graph | string {
  const rows = text.split(/\n|;/).map((l) => l.replace(/#.*/, '').trim()).filter(Boolean).map((l) => l.split(/[\s,]+/));
  const ed: [number, number, number][] = []; let lo = Infinity, hi = -1;
  for (const [i, r] of rows.entries()) {
    const a = Number(r[0]), b = Number(r[1]), w = r.length > 2 ? Number(r[2]) : 1;
    if (r.length < 2 || !Number.isInteger(a) || !Number.isInteger(b) || !Number.isFinite(w) || a < 0 || b < 0) return `Line ${i + 1}: write an edge as two vertex numbers and an optional weight, like "0 1" or "2 5 3".`;
    if (a === b) return `Line ${i + 1}: an edge needs two different vertices.`;
    ed.push([a, b, w]); lo = Math.min(lo, a, b); hi = Math.max(hi, a, b);
  }
  if (!ed.length) return 'Add at least one edge.';
  const shift = lo >= 1 ? 1 : 0, n = hi - shift + 1;
  if (n > 400) return 'Keep the graph below 400 vertices.';
  return { n, edges: ed.map(([a, b, w]) => [a - shift, b - shift, w] as [number, number, number]) };
}
export function parseMatrix(text: string): number[][] | string {
  const rows = text.split(/\n|;/).map((l) => l.trim()).filter(Boolean).map((l) => l.split(/[\s,]+/).map(Number));
  if (!rows.length) return 'Paste a square matrix, one row per line.';
  const n = rows.length;
  for (const [i, r] of rows.entries()) { if (r.length !== n) return `Row ${i + 1} has ${r.length} numbers but the matrix has ${n} rows: it must be square.`; if (r.some((v) => !Number.isFinite(v))) return `Row ${i + 1} has something that is not a number.`; }
  return rows;
}

// ---------- exact enumeration ----------
export interface Exact { n: number; emin: number; degeneracy: number; ground: number[][]; levels: { e: number; count: number }[]; energies: Float64Array; emax: number }
/** All 2^n energies by Gray-code updates (bit i of the index is x_i), then the lowest levels. n up to 22. */
export function enumerate(q: Qubo, maxLevels = 6): Exact {
  const n = q.n, N = 2 ** n, E = new Float64Array(N), S = q.Q.map((r, i) => r.map((v, j) => (j > i ? v : 0))); // upper
  const sym = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => (i === j ? 0 : i < j ? q.Q[i][j] : q.Q[j][i])));
  void S;
  const field = new Float64Array(n); // field_i = Q_ii + sum_j Q_ij x_j
  for (let i = 0; i < n; i++) field[i] = q.Q[i][i];
  let e = q.offset; E[0] = e; let gray = 0;
  for (let k = 1; k < N; k++) {
    const i = 31 - Math.clz32(k & -k); // bit that flips
    const on = (gray >> i) & 1; // currently set?
    e += (on ? -1 : 1) * field[i]; gray ^= 1 << i;
    const d = on ? -1 : 1, row = sym[i]; for (let j = 0; j < n; j++) field[j] += d * row[j];
    E[gray] = e;
  }
  let emin = Infinity, emax = -Infinity; for (let k = 0; k < N; k++) { if (E[k] < emin) emin = E[k]; if (E[k] > emax) emax = E[k]; }
  const tol = 1e-9 * Math.max(1, Math.abs(emin), Math.abs(emax));
  // lowest distinct levels: scan with a running list
  const levels: { e: number; count: number }[] = [];
  const cand: number[] = []; const cut = emin + (emax - emin) * 0.5;
  for (let k = 0; k < N; k++) if (E[k] <= cut) cand.push(E[k]);
  cand.sort((a, b) => a - b);
  for (const v of cand) { const last = levels[levels.length - 1]; if (last && Math.abs(v - last.e) <= tol) last.count++; else { if (levels.length >= maxLevels) break; levels.push({ e: v, count: 1 }); } }
  const ground: number[][] = [];
  for (let k = 0; k < N && ground.length < 8; k++) if (Math.abs(E[k] - emin) <= tol) ground.push(Array.from({ length: n }, (_, i) => (k >> i) & 1));
  return { n, emin, degeneracy: levels[0].count, ground, levels, energies: E, emax };
}
export function histogram(E: Float64Array, bins = 40) {
  let lo = Infinity, hi = -Infinity; for (const v of E) { if (v < lo) lo = v; if (v > hi) hi = v; }
  const c = new Array(bins).fill(0), w = (hi - lo) / bins || 1; for (const v of E) c[Math.min(bins - 1, Math.floor((v - lo) / w))]++;
  return { lo, hi, counts: c, width: w };
}

// ---------- simulated annealing and parallel tempering (on the Ising form, local fields kept up to date) ----------
export interface SAOpts { reads: number; sweeps: number; betaMin?: number; betaMax?: number; seed: number; schedule?: 'geometric' | 'linear' }
export interface SAResult { energies: Float64Array; best: number; bestState: number[]; betaMin: number; betaMax: number; success?: number }
function adj(m: Ising) { const nb: { j: number; w: number }[][] = Array.from({ length: m.n }, () => []); for (let i = 0; i < m.n; i++) for (let j = i + 1; j < m.n; j++) if (m.J[i][j]) { nb[i].push({ j, w: m.J[i][j] }); nb[j].push({ j: i, w: m.J[i][j] }); } return nb; }
/** Default temperature range like dwave-neal: hot enough to accept the largest single flip half the time, cold enough to freeze the smallest. */
export function betaRange(m: Ising): [number, number] {
  const nb = adj(m); let maxD = 0, minD = Infinity;
  for (let i = 0; i < m.n; i++) { const a = Math.abs(m.h[i]) + nb[i].reduce((s, e) => s + Math.abs(e.w), 0); maxD = Math.max(maxD, 2 * a); for (const v of [Math.abs(m.h[i]), ...nb[i].map((e) => Math.abs(e.w))]) if (v > 0) minD = Math.min(minD, 2 * v); }
  if (!(maxD > 0)) return [0.1, 10];
  if (!Number.isFinite(minD)) minD = maxD;
  return [Math.log(2) / maxD, Math.log(100) / minD];
}
function makeState(m: Ising, nb: { j: number; w: number }[][], r: () => number) { const s = new Int8Array(m.n), f = new Float64Array(m.n); for (let i = 0; i < m.n; i++) s[i] = r() < 0.5 ? -1 : 1; for (let i = 0; i < m.n; i++) { let v = m.h[i]; for (const e of nb[i]) v += e.w * s[e.j]; f[i] = v; } return { s, f }; }
function sweep(st: { s: Int8Array; f: Float64Array }, nb: { j: number; w: number }[][], beta: number, r: () => number, E: { v: number }) {
  const { s, f } = st;
  for (let i = 0; i < s.length; i++) { const d = -2 * s[i] * f[i]; if (d <= 0 || r() < Math.exp(-beta * d)) { E.v += d; const si = s[i]; s[i] = -si; for (const e of nb[i]) f[e.j] -= 2 * e.w * si; } }
}
const stateEnergy = (m: Ising, s: Int8Array) => { let e = m.offset; for (let i = 0; i < m.n; i++) { e += m.h[i] * s[i]; for (let j = i + 1; j < m.n; j++) e += m.J[i][j] * s[i] * s[j]; } return e; };
export function simulatedAnnealing(m: Ising, o: SAOpts, target?: number): SAResult {
  const nb = adj(m), [b0, b1] = betaRange(m), bmin = o.betaMin ?? b0, bmax = o.betaMax ?? b1, r = rng(o.seed), out = new Float64Array(o.reads);
  let best = Infinity, bestState: number[] = [], hits = 0;
  for (let k = 0; k < o.reads; k++) {
    const st = makeState(m, nb, r), E = { v: stateEnergy(m, st.s) }; let eb = E.v, sb = Int8Array.from(st.s);
    for (let t = 0; t < o.sweeps; t++) {
      const u = o.sweeps > 1 ? t / (o.sweeps - 1) : 1, beta = o.schedule === 'linear' ? bmin + u * (bmax - bmin) : bmin * Math.pow(bmax / bmin, u);
      sweep(st, nb, beta, r, E); if (E.v < eb - 1e-12) { eb = E.v; sb = Int8Array.from(st.s); }
    }
    out[k] = eb; if (eb < best) { best = eb; bestState = Array.from(sb, (v) => (v + 1) / 2); }
    if (target !== undefined && eb <= target + 1e-9 * Math.max(1, Math.abs(target))) hits++;
  }
  return { energies: out, best, bestState, betaMin: bmin, betaMax: bmax, success: target !== undefined ? hits / o.reads : undefined };
}
export function parallelTempering(m: Ising, o: SAOpts & { replicas: number }, target?: number): SAResult {
  const nb = adj(m), [b0, b1] = betaRange(m), bmin = o.betaMin ?? b0, bmax = o.betaMax ?? b1, r = rng(o.seed), R = Math.max(2, o.replicas), out = new Float64Array(o.reads);
  const betas = Array.from({ length: R }, (_, i) => bmin * Math.pow(bmax / bmin, i / (R - 1)));
  let best = Infinity, bestState: number[] = [], hits = 0;
  for (let k = 0; k < o.reads; k++) {
    const reps = betas.map(() => { const st = makeState(m, nb, r); return { st, E: { v: stateEnergy(m, st.s) } }; });
    let eb = Infinity, sb = new Int8Array(m.n);
    for (let t = 0; t < o.sweeps; t++) {
      for (let i = 0; i < R; i++) { sweep(reps[i].st, nb, betas[i], r, reps[i].E); if (reps[i].E.v < eb - 1e-12) { eb = reps[i].E.v; sb = Int8Array.from(reps[i].st.s); } }
      for (let i = t % 2; i + 1 < R; i += 2) { const d = (betas[i] - betas[i + 1]) * (reps[i].E.v - reps[i + 1].E.v); if (d >= 0 || r() < Math.exp(d)) { const tmp = reps[i]; reps[i] = reps[i + 1]; reps[i + 1] = tmp; } }
    }
    out[k] = eb; if (eb < best) { best = eb; bestState = Array.from(sb, (v) => (v + 1) / 2); }
    if (target !== undefined && eb <= target + 1e-9 * Math.max(1, Math.abs(target))) hits++;
  }
  return { energies: out, best, bestState, betaMin: bmin, betaMax: bmax, success: target !== undefined ? hits / o.reads : undefined };
}

// ---------- transverse-field annealing ----------
export interface Schedule { gamma: number; kappa: number } // H(s) = -gamma (1 - s) sum X_i + kappa s H_P / c_max
export function scaleOf(m: Ising): number { let c = 0; for (let i = 0; i < m.n; i++) { c = Math.max(c, Math.abs(m.h[i])); for (let j = i + 1; j < m.n; j++) c = Math.max(c, Math.abs(m.J[i][j])); } return c || 1; }
/** Problem Hamiltonian diagonal in the computational basis, in units of the largest Ising coefficient: index bit i = x_i, energies without the constant offset. */
export function problemDiagonal(q: Qubo): { d: Float64Array; scale: number } {
  const m = toIsing(q), sc = scaleOf(m), ex = enumerate({ ...q, offset: 0 }, 1), d = new Float64Array(ex.energies.length);
  // enumerate() gave the QUBO energies; the Ising Hamiltonian differs only by the constant, so use them shifted by the Ising offset
  for (let k = 0; k < d.length; k++) d[k] = (ex.energies[k] - (m.offset - q.offset)) / sc;
  return { d, scale: sc };
}
function applyH(n: number, d: Float64Array, a: number, b: number, v: Float64Array, out: Float64Array) {
  const N = 1 << n; for (let k = 0; k < N; k++) out[k] = b * d[k] * v[k];
  for (let i = 0; i < n; i++) { const bit = 1 << i; for (let k = 0; k < N; k++) if (!(k & bit)) { const k2 = k | bit; out[k] -= a * v[k2]; out[k2] -= a * v[k]; } }
}
/** Lowest eigenvalues of H(s) in the sector reached from the uniform state (Lanczos with full reorthogonalisation, then Sturm bisection). */
export function lowestLevels(n: number, d: Float64Array, a: number, b: number, count = 4): number[] {
  const N = 1 << n, m = Math.min(N, 90), V: Float64Array[] = [], al: number[] = [], be: number[] = [];
  let v = new Float64Array(N).fill(1 / Math.sqrt(N)); // symmetric start (also weights every basis state)
  // break exact degeneracy artefacts with a tiny deterministic wiggle that keeps the global-flip symmetry
  for (let k = 0; k < N; k++) v[k] *= 1 + 1e-3 * Math.cos(k * 0.7137 + Math.cos(((N - 1) ^ k) * 0.7137) * 0);
  { const sym = new Float64Array(N); for (let k = 0; k < N; k++) sym[k] = v[k] + v[(N - 1) ^ k]; v = sym; let nn = 0; for (const x of v) nn += x * x; nn = Math.sqrt(nn); for (let k = 0; k < N; k++) v[k] /= nn; }
  const w = new Float64Array(N);
  for (let j = 0; j < m; j++) {
    V.push(v); applyH(n, d, a, b, v, w);
    let aj = 0; for (let k = 0; k < N; k++) aj += w[k] * v[k]; al.push(aj);
    for (let k = 0; k < N; k++) w[k] -= aj * v[k] + (j ? be[j - 1] * V[j - 1][k] : 0);
    for (const u of V) { let p = 0; for (let k = 0; k < N; k++) p += w[k] * u[k]; for (let k = 0; k < N; k++) w[k] -= p * u[k]; }
    let bj = 0; for (let k = 0; k < N; k++) bj += w[k] * w[k]; bj = Math.sqrt(bj);
    const scale = Math.abs(aj) + (j ? be[j - 1] : 0) + 1e-3;
    if (bj < 1e-8 * scale || j === m - 1) break;
    be.push(bj); v = new Float64Array(N); for (let k = 0; k < N; k++) v[k] = w[k] / bj;
  }
  return tridiagLowest(al, be, count);
}
function tridiagLowest(al: number[], be: number[], count: number): number[] {
  const n = al.length; let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < n; i++) { const r = (i ? Math.abs(be[i - 1]) : 0) + (i < n - 1 ? Math.abs(be[i]) : 0); lo = Math.min(lo, al[i] - r); hi = Math.max(hi, al[i] + r); }
  const below = (x: number) => { let c = 0, q = al[0] - x; if (q < 0) c++; for (let i = 1; i < n; i++) { if (q === 0) q = 1e-300; q = al[i] - x - be[i - 1] * be[i - 1] / q; if (q < 0) c++; } return c; };
  const out: number[] = [];
  for (let k = 1; k <= n && out.length < count; k++) { let a = lo, b = hi; for (let it = 0; it < 80; it++) { const mid = (a + b) / 2; if (below(mid) >= k) b = mid; else a = mid; } const v = (a + b) / 2; if (!out.length || v - out[out.length - 1] > 1e-7 * Math.max(1, hi - lo)) out.push(v); }
  return out;
}
export interface Spectrum { s: number[]; levels: number[][]; gap: number[]; minGap: number; sMin: number; sMax?: number }
/** sMax: search the minimum gap only up to this s (near s = 1 the levels of a degenerate optimum split by tiny amounts that do not matter). */
export function spectrum(q: Qubo, sch: Schedule, points = 61, levels = 4, sMax = 1): Spectrum {
  const n = q.n; if (n > 14) throw new Error('The spectrum needs 14 or fewer variables.');
  const { d } = problemDiagonal(q), s: number[] = [], L: number[][] = [], gap: number[] = [];
  for (let i = 0; i < points; i++) { const u = i / (points - 1); s.push(u); const lv = lowestLevels(n, d, sch.gamma * (1 - u), sch.kappa * u, levels); L.push(lv); gap.push(lv[1] - lv[0]); }
  let mi = 0; for (let i = 1; i < points; i++) if (s[i] <= sMax + 1e-12 && gap[i] < gap[mi]) mi = i;
  // refine around the minimum by golden-section on the gap
  let a = s[Math.max(0, mi - 1)], b = Math.min(sMax, s[Math.min(points - 1, mi + 1)]);
  const g = (u: number) => { const lv = lowestLevels(n, d, sch.gamma * (1 - u), sch.kappa * u, 2); return lv[1] - lv[0]; };
  for (let it = 0; it < 30 && b - a > 1e-6; it++) { const c = a + (b - a) * 0.382, e = a + (b - a) * 0.618; if (g(c) < g(e)) b = e; else a = c; }
  const sMin = (a + b) / 2, minGap = Math.min(g(sMin), gap[mi]);
  return { s, levels: L, gap, minGap, sMin: minGap === gap[mi] ? s[mi] : sMin, sMax };
}
/** Fit gap^2 = D^2 + k^2 (s - s0)^2 near the minimum: returns the Landau-Zener parameters and the success probability for anneal time T. */
export function landauZener(sp: Spectrum, sch: Schedule) {
  const lim = sp.s.length ? sp.s.filter((x) => x <= (sp.sMax ?? 1) + 1e-12).length : 0, i0 = sp.gap.indexOf(Math.min(...sp.gap.slice(0, Math.max(lim, 1)))), lo = Math.max(0, i0 - 4), hi = Math.min(sp.s.length - 1, i0 + 4), xs: number[] = [], ys: number[] = [];
  for (let i = lo; i <= hi; i++) { xs.push(sp.s[i]); ys.push(sp.gap[i] ** 2); }
  // least squares parabola y = a x^2 + b x + c
  const m = xs.length; let S0 = m, S1 = 0, S2 = 0, S3 = 0, S4 = 0, T0 = 0, T1 = 0, T2 = 0;
  xs.forEach((x, i) => { S1 += x; S2 += x * x; S3 += x ** 3; S4 += x ** 4; T0 += ys[i]; T1 += x * ys[i]; T2 += x * x * ys[i]; });
  const M = [[S4, S3, S2, T2], [S3, S2, S1, T1], [S2, S1, S0, T0]];
  for (let i = 0; i < 3; i++) { let p = i; for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = i + 1; r < 3; r++) { const f = M[r][i] / M[i][i]; for (let c = i; c < 4; c++) M[r][c] -= f * M[i][c]; } }
  const c3 = M[2][3] / M[2][2], b3 = (M[1][3] - M[1][2] * c3) / M[1][1], a3 = (M[0][3] - M[0][2] * c3 - M[0][1] * b3) / M[0][0];
  const k = Math.sqrt(Math.max(a3, 1e-300)), s0 = -b3 / (2 * a3), D = Math.sqrt(Math.max(c3 - b3 * b3 / (4 * a3), 0));
  void sch;
  return { k, s0, delta: D, success: (T: number) => 1 - Math.exp(-Math.PI * D * D * T / (2 * k)) };
}

/** Real-time Schrodinger evolution with s = t / T (second-order split step: half phase, transverse rotations, half phase); returns the final probability in the ground manifold of H_P and the full final distribution. */
export function evolve(q: Qubo, sch: Schedule, T: number, steps?: number): { pGround: number; probs: Float64Array } {
  const n = q.n; if (n > 12) throw new Error('Real-time evolution needs 12 or fewer variables.');
  const { d } = problemDiagonal(q), N = 1 << n, re = new Float64Array(N).fill(1 / Math.sqrt(N)), im = new Float64Array(N);
  const nSteps = steps ?? Math.max(50, Math.ceil(T / 0.02)), dt = T / nSteps;
  let emin = Infinity; for (const v of d) if (v < emin) emin = v;
  for (let t = 0; t < nSteps; t++) {
    const u = (t + 0.5) / nSteps, A = sch.gamma * (1 - u), B = sch.kappa * u;
    const ph = -B * dt / 2;
    const half = () => { for (let k = 0; k < N; k++) { const c = Math.cos(ph * d[k]), s = Math.sin(ph * d[k]), r = re[k]; re[k] = c * r - s * im[k]; im[k] = s * r + c * im[k]; } };
    half();
    const c = Math.cos(A * dt), s = Math.sin(A * dt); // exp(+i A dt X) = c + i s X
    for (let i = 0; i < n; i++) { const bit = 1 << i; for (let k = 0; k < N; k++) if (!(k & bit)) { const k2 = k | bit, r0 = re[k], i0 = im[k], r1 = re[k2], i1 = im[k2];
      re[k] = c * r0 - s * i1; im[k] = c * i0 + s * r1; re[k2] = c * r1 - s * i0; im[k2] = c * i1 + s * r0; } }
    half();
  }
  const probs = new Float64Array(N); let pg = 0;
  for (let k = 0; k < N; k++) { probs[k] = re[k] * re[k] + im[k] * im[k]; if (d[k] - emin < 1e-9) pg += probs[k]; }
  return { pGround: pg, probs };
}
