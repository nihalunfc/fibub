// Optimal transport between two small weighted point sets: exact assignment (Hungarian), exact transport with any masses
// (min-cost flow), entropic Sinkhorn (plain and log-domain), Wasserstein distances, 1D by quantiles, displacement interpolation.
// Plain TypeScript, no DOM.

export type Pt = [number, number];
export type Plan = number[][];

export const dist = (a: Pt, b: Pt, p: 1 | 2) => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); return p === 1 ? d : d * d; };
export const costMatrix = (A: Pt[], B: Pt[], p: 1 | 2): number[][] => A.map((a) => B.map((b) => dist(a, b, p)));
/** Scale non-negative masses so they add up to 1 (balanced transport needs equal totals). Returns null if the total is not positive. */
export function normalise(w: number[]): number[] | null { const s = w.reduce((a, b) => a + b, 0); return s > 0 && isFinite(s) ? w.map((x) => x / s) : null; }
export const planCost = (P: Plan, C: number[][]) => { let s = 0; for (let i = 0; i < P.length; i++) for (let j = 0; j < P[i].length; j++) s += P[i][j] * C[i][j]; return s; };
export const rowSums = (P: Plan) => P.map((r) => r.reduce((a, b) => a + b, 0));
export const colSums = (P: Plan) => (P.length ? P[0].map((_, j) => P.reduce((s, r) => s + r[j], 0)) : []);

/** Hungarian algorithm (Kuhn-Munkres, potentials form, O(n^3)) for an n x m cost matrix with n <= m. Returns row -> column and the total cost. */
export function hungarian(C: number[][]): { assign: number[]; cost: number } {
  const n = C.length, m = n ? C[0].length : 0;
  if (n > m) throw new Error('needs at most as many rows as columns');
  const INF = Infinity;
  const u = new Array(n + 1).fill(0), v = new Array(m + 1).fill(0), p = new Array(m + 1).fill(0), way = new Array(m + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0;
    const minv = new Array(m + 1).fill(INF), used = new Array(m + 1).fill(false);
    do {
      used[j0] = true; const i0 = p[j0]; let delta = INF, j1 = 0;
      for (let j = 1; j <= m; j++) if (!used[j]) {
        const cur = C[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= m; j++) { if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; }
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const assign = new Array(n).fill(-1);
  for (let j = 1; j <= m; j++) if (p[j]) assign[p[j] - 1] = j - 1;
  let cost = 0; for (let i = 0; i < n; i++) cost += C[i][assign[i]];
  return { assign, cost };
}

/** Exact optimal plan for any masses a, b (each adding to 1) by successive shortest paths (min-cost flow). Fine for up to about 60 + 60 points. */
export function exactPlan(a: number[], b: number[], C: number[][]): { plan: Plan; cost: number } {
  const n = a.length, m = b.length;
  const plan: Plan = Array.from({ length: n }, () => new Array(m).fill(0));
  const ra = a.slice(), rb = b.slice();
  const EPS = 1e-13;
  // nodes: 0..n-1 sources, n..n+m-1 sinks. Residual: forward i->j always (cost C), backward j->i if plan[i][j] > 0 (cost -C).
  for (let guard = 0; guard < 20 * (n + m) + 100; guard++) {
    // Bellman-Ford from every source with remaining supply
    const N = n + m, d = new Array(N).fill(Infinity), prev = new Array(N).fill(-1);
    for (let i = 0; i < n; i++) if (ra[i] > EPS) d[i] = 0;
    for (let pass = 0; pass < N + 1; pass++) {
      let ch = false;
      for (let i = 0; i < n; i++) if (d[i] < Infinity) for (let j = 0; j < m; j++) { const nd = d[i] + C[i][j]; if (nd < d[n + j] - 1e-15) { d[n + j] = nd; prev[n + j] = i; ch = true; } }
      for (let j = 0; j < m; j++) if (d[n + j] < Infinity) for (let i = 0; i < n; i++) if (plan[i][j] > EPS) { const nd = d[n + j] - C[i][j]; if (nd < d[i] - 1e-15) { d[i] = nd; prev[i] = n + j; ch = true; } }
      if (!ch) break;
    }
    // best sink with remaining demand
    let best = -1;
    for (let j = 0; j < m; j++) if (rb[j] > EPS && d[n + j] < Infinity && (best < 0 || d[n + j] < d[n + best])) best = j;
    if (best < 0) break;
    // walk back to find the path and its bottleneck
    const path: number[] = [n + best]; let cur = n + best;
    for (let s = 0; s < 4 * N && prev[cur] >= 0; s++) { cur = prev[cur]; path.push(cur); if (cur < n && prev[cur] < 0) break; if (cur < n && ra[cur] > EPS && d[cur] === 0) break; }
    path.reverse();
    const src = path[0];
    if (src >= n) break;
    let f = Math.min(ra[src], rb[best]);
    for (let k = 0; k + 1 < path.length; k++) { const x = path[k], y = path[k + 1]; if (x >= n && y < n) f = Math.min(f, plan[y][x - n]); }
    if (!(f > 0)) break;
    for (let k = 0; k + 1 < path.length; k++) { const x = path[k], y = path[k + 1]; if (x < n) plan[x][y - n] += f; else plan[y][x - n] -= f; }
    ra[src] -= f; rb[best] -= f;
  }
  for (const r of plan) for (let j = 0; j < r.length; j++) if (r[j] < 1e-13) r[j] = 0;
  return { plan, cost: planCost(plan, C) };
}

/** The exact plan used by the tool: one-to-one (Hungarian) when both sets have the same number of equal masses, otherwise the min-cost flow. */
export function solveExact(a: number[], b: number[], C: number[][]): { plan: Plan; cost: number; method: 'hungarian' | 'flow'; assign?: number[] } {
  const n = a.length, m = b.length;
  const equal = n === m && n > 0 && a.every((x) => Math.abs(x - 1 / n) < 1e-12) && b.every((x) => Math.abs(x - 1 / n) < 1e-12);
  if (equal) {
    const h = hungarian(C);
    const plan: Plan = Array.from({ length: n }, () => new Array(m).fill(0));
    h.assign.forEach((j, i) => { plan[i][j] = 1 / n; });
    return { plan, cost: h.cost / n, method: 'hungarian', assign: h.assign };
  }
  const f = exactPlan(a, b, C);
  return { ...f, method: 'flow' };
}

export type SinkhornResult = { plan: Plan; cost: number; iterations: number; error: number; converged: boolean; underflow: boolean; entropy: number };
/**
 * Entropic optimal transport: minimise <P, C> - eps H(P). `log` = log-domain updates (stable for small eps, but slow to converge).
 * The plain version works with K = exp(-C / eps) and fails (underflow) when eps is small compared with the costs.
 */
export function sinkhorn(a: number[], b: number[], C: number[][], eps: number, opts: { maxIter?: number; tol?: number; log?: boolean } = {}): SinkhornResult {
  const n = a.length, m = b.length, maxIter = opts.maxIter ?? 5000, tol = opts.tol ?? 1e-9;
  const zero = (): Plan => Array.from({ length: n }, () => new Array(m).fill(0));
  let plan = zero(), it = 0, err = Infinity, underflow = false;
  if (!opts.log) {
    const K = C.map((r) => r.map((c) => Math.exp(-c / eps)));
    if (K.some((r) => r.every((x) => x === 0)) || (m && K[0].map((_, j) => K.every((r) => r[j] === 0)).some(Boolean))) underflow = true;
    let u = new Array(n).fill(1), v = new Array(m).fill(1);
    if (!underflow) {
      for (it = 1; it <= maxIter; it++) {
        for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < m; j++) s += K[i][j] * v[j]; u[i] = a[i] / s; }
        for (let j = 0; j < m; j++) { let s = 0; for (let i = 0; i < n; i++) s += K[i][j] * u[i]; v[j] = b[j] / s; }
        if (u.some((x) => !isFinite(x)) || v.some((x) => !isFinite(x))) { underflow = true; break; }
        if (it % 5 === 0 || it === maxIter) {
          err = 0; for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < m; j++) s += u[i] * K[i][j] * v[j]; err += Math.abs(s - a[i]); }
          if (err < tol) break;
        }
      }
      if (!underflow) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) plan[i][j] = u[i] * K[i][j] * v[j];
    }
  } else {
    const f = new Array(n).fill(0), g = new Array(m).fill(0);
    const la = a.map((x) => Math.log(x)), lb = b.map((x) => Math.log(x));
    const lse = (xs: number[]) => { let mx = -Infinity; for (const x of xs) if (x > mx) mx = x; if (mx === -Infinity) return -Infinity; let s = 0; for (const x of xs) s += Math.exp(x - mx); return mx + Math.log(s); };
    for (it = 1; it <= maxIter; it++) {
      for (let i = 0; i < n; i++) f[i] = eps * la[i] - eps * lse(g.map((gj, j) => (gj - C[i][j]) / eps));
      for (let j = 0; j < m; j++) g[j] = eps * lb[j] - eps * lse(f.map((fi, i) => (fi - C[i][j]) / eps));
      if (it % 5 === 0 || it === maxIter) {
        err = 0; for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < m; j++) s += Math.exp((f[i] + g[j] - C[i][j]) / eps); err += Math.abs(s - a[i]); }
        if (err < tol) break;
      }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) plan[i][j] = Math.exp((f[i] + g[j] - C[i][j]) / eps);
  }
  if (it > maxIter) it = maxIter;
  if (underflow) { plan = zero(); err = Infinity; }
  else { err = 0; const rs = rowSums(plan), cs = colSums(plan); for (let i = 0; i < n; i++) err += Math.abs(rs[i] - a[i]); for (let j = 0; j < m; j++) err += Math.abs(cs[j] - b[j]); }
  let H = 0; for (const r of plan) for (const x of r) if (x > 0) H -= x * Math.log(x);
  return { plan, cost: underflow ? NaN : planCost(plan, C), iterations: it, error: err, converged: !underflow && err < Math.max(tol * 10, 1e-8), underflow, entropy: H };
}

/** Wasserstein-p distance from a plan and the p-cost matrix: (sum P C)^(1/p). */
export const wasserstein = (cost: number, p: 1 | 2) => (p === 1 ? cost : Math.sqrt(Math.max(0, cost)));

/** 1D: weights on points x_i (sorted) -> quantile function pieces. W_p^p = integral |F^-1(s) - G^-1(s)|^p ds, computed exactly on the merged breakpoints. */
export function w1d(x: number[], a: number[], y: number[], b: number[], p: number): number {
  const sa = x.map((xx, i) => ({ x: xx, w: a[i] })).filter((o) => o.w > 0).sort((u, v) => u.x - v.x);
  const sb = y.map((yy, j) => ({ x: yy, w: b[j] })).filter((o) => o.w > 0).sort((u, v) => u.x - v.x);
  let i = 0, j = 0, ra = sa[0]?.w ?? 0, rb = sb[0]?.w ?? 0, tot = 0;
  while (i < sa.length && j < sb.length) {
    const f = Math.min(ra, rb);
    tot += f * Math.pow(Math.abs(sa[i].x - sb[j].x), p);
    ra -= f; rb -= f;
    if (ra <= 1e-15) { i++; ra = sa[i]?.w ?? 0; }
    if (rb <= 1e-15) { j++; rb = sb[j]?.w ?? 0; }
  }
  return Math.pow(tot, 1 / p);
}
/** W1 in 1D by the CDF formula: integral |F(t) - G(t)| dt (independent check of w1d). */
export function w1Cdf(x: number[], a: number[], y: number[], b: number[]): number {
  const xs = Array.from(new Set([...x, ...y])).sort((u, v) => u - v);
  let Fa = 0, Fb = 0, tot = 0;
  for (let k = 0; k < xs.length - 1; k++) {
    for (let i = 0; i < x.length; i++) if (x[i] === xs[k]) Fa += a[i];
    for (let j = 0; j < y.length; j++) if (y[j] === xs[k]) Fb += b[j];
    tot += Math.abs(Fa - Fb) * (xs[k + 1] - xs[k]);
  }
  return tot;
}

export type Blob = { x: number; y: number; w: number };
/** Displacement (McCann) interpolation: every piece of mass P_ij moves along the straight line from A_i to B_j; at time t it sits at (1-t) A_i + t B_j. */
export function displacement(A: Pt[], B: Pt[], P: Plan, t: number, min = 1e-9): Blob[] {
  const out: Blob[] = [];
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) if (P[i][j] > min) out.push({ x: (1 - t) * A[i][0] + t * B[j][0], y: (1 - t) * A[i][1] + t * B[j][1], w: P[i][j] });
  return out;
}
/** Linear blend (1-t) mu + t nu: the same masses fade out where they were and fade in where they go; nothing moves. */
export function linearBlend(A: Pt[], a: number[], B: Pt[], b: number[], t: number): Blob[] {
  return [...A.map((p, i) => ({ x: p[0], y: p[1], w: (1 - t) * a[i] })), ...B.map((p, j) => ({ x: p[0], y: p[1], w: t * b[j] }))].filter((o) => o.w > 1e-12);
}

/** Small seeded random numbers for the presets. */
export function rng(seed: number) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Equal-width histogram bins on [0,1]: bin centres. */
export const binCentres = (n: number) => Array.from({ length: n }, (_, i) => (i + 0.5) / n);

// ---------- A cost matrix typed or pasted in ----------
export type CostProblem =
  | { ok: true; C: number[][]; s: number[]; d: number[]; a: number[]; b: number[]; total: number; maxC: number; notes: string[] }
  | { ok: false; error: string };
export const MAX_COST_SIDE = 50;
/**
 * Read a pasted cost matrix (rows on lines, cells split by spaces, commas, semicolons or tabs) with optional supplies (one per row) and demands (one per column).
 * Rules: the matrix must be rectangular, every cost a finite number at least 0, at most 50 x 50. A blank supply or demand list means equal amounts.
 * If only one list is given the other is equal amounts with the same total. If both are given and their totals differ, the demands are scaled by
 * (supply total / demand total) so the problem balances, and a note says so. `a` and `b` are the masses scaled to add to 1 (what the solvers take);
 * multiply a plan by `total` to get it back in the pasted units.
 */
export function parseCostProblem(cText: string, sText = '', dText = '', max = MAX_COST_SIDE): CostProblem {
  const rows = cText.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length);
  if (!rows.length) return { ok: false, error: 'Paste the cost matrix: one row per line, one number per column.' };
  const C: number[][] = [];
  for (let i = 0; i < rows.length; i++) {
    const cells = rows[i].split(/[\s,;]+/).filter((c) => c.length);
    const r: number[] = [];
    for (const c of cells) { const v = Number(c); if (!Number.isFinite(v)) return { ok: false, error: `Row ${i + 1} has "${c}", which is not a number.` }; if (v < 0) return { ok: false, error: `Row ${i + 1} has a negative cost (${c}). Costs must be 0 or more.` }; r.push(v); }
    C.push(r);
  }
  const n = C.length, m = C[0].length;
  for (let i = 1; i < n; i++) if (C[i].length !== m) return { ok: false, error: `The matrix is not rectangular: row 1 has ${m} numbers but row ${i + 1} has ${C[i].length}.` };
  if (n > max || m > max) return { ok: false, error: `The matrix is ${n} x ${m}; the limit is ${max} x ${max}.` };
  const list = (t: string, len: number, what: string): number[] | null | string => {
    const cells = t.split(/[\s,;]+/).filter((c) => c.length);
    if (!cells.length) return null;
    if (cells.length !== len) return `${what} has ${cells.length} numbers but the matrix has ${len} ${what === 'Supplies' ? 'rows' : 'columns'}.`;
    const v = cells.map(Number);
    if (v.some((x) => !Number.isFinite(x))) return `${what} must all be numbers.`;
    if (v.some((x) => x < 0)) return `${what} must be 0 or more.`;
    if (!(v.reduce((x, y) => x + y, 0) > 0)) return `${what} add to 0: there is nothing to move.`;
    return v;
  };
  const sv = list(sText, n, 'Supplies'), dv = list(dText, m, 'Demands');
  if (typeof sv === 'string') return { ok: false, error: sv };
  if (typeof dv === 'string') return { ok: false, error: dv };
  const notes: string[] = [];
  const sum = (v: number[]) => v.reduce((x, y) => x + y, 0);
  let s: number[], d: number[];
  if (sv && dv) {
    s = sv; d = dv;
    const ts = sum(s), td = sum(d);
    if (Math.abs(ts - td) > 1e-9 * Math.max(ts, td)) { d = d.map((x) => (x * ts) / td); notes.push(`Supplies add to ${+ts.toPrecision(8)} but demands to ${+td.toPrecision(8)}. The demands were scaled by ${+(ts / td).toPrecision(6)} so that both match; check this is what you meant.`); }
  } else if (sv) { s = sv; d = new Array(m).fill(sum(sv) / m); notes.push('No demands given: every column asks for the same amount.'); }
  else if (dv) { d = dv; s = new Array(n).fill(sum(dv) / n); notes.push('No supplies given: every row offers the same amount.'); }
  else { s = new Array(n).fill(1 / n); d = new Array(m).fill(1 / m); notes.push('No supplies or demands given: all equal, adding to 1.'); }
  const total = sum(s);
  return { ok: true, C, s, d, a: s.map((x) => x / total), b: d.map((x) => x / sum(d)), total, maxC: Math.max(0, ...C.flat()), notes };
}
