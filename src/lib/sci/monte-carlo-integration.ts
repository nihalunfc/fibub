// Monte Carlo integration and its relatives (plain TypeScript, no DOM). Integrals of a typed f over a box in 1, 2 or 3
// dimensions by plain, hit-or-miss, stratified, antithetic, control-variate and importance sampling, and by quasi-random
// Halton and Sobol points; a tanh-sinh reference integral; the volume of the unit ball in d dimensions.
import { parse, compile, variables } from './expr.ts';

export function rng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const gauss = (u: () => number) => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());

export type Box = { lo: number[]; hi: number[] };
export type Fn = (v: ArrayLike<number>) => number;
export type Est = { est: number; se: number; n: number; evals: number };
export const volume = (b: Box) => b.lo.reduce((p, l, i) => p * (b.hi[i] - l), 1);
export const AXES = ['x', 'y', 'z'];

/** Read a typed formula in x (and y, z) into a function of a point; unknown names give a friendly message. */
export function makeIntegrand(src: string, dims: number): { f: Fn } | { error: string } {
  try {
    const tree = parse(src), names = AXES.slice(0, dims), bad = variables(tree).filter((n) => !names.includes(n));
    if (bad.length) return { error: `I do not know "${bad[0]}". With ${dims} dimension${dims > 1 ? 's' : ''} use ${names.join(', ')} (pi is known; for e type exp(1)).` };
    return { f: compile(tree, names) };
  } catch (e: any) { return { error: e?.message || 'That formula could not be read.' }; }
}

// ---------- quasi-random points ----------
const PRIMES = [2, 3, 5, 7, 11, 13];
/** Radical inverse of n in the given base (the van der Corput sequence): 1/2, 1/4, 3/4, 1/8 ... for base 2. */
export function radical(n: number, base: number): number { let f = 1, r = 0; while (n > 0) { f /= base; r += f * (n % base); n = Math.floor(n / base); } return r; }
/** Halton point number n (n >= 1) in d dimensions. */
export function halton(n: number, d: number, out: Float64Array) { for (let j = 0; j < d; j++) out[j] = radical(n, PRIMES[j]); }

// Sobol direction numbers (Joe and Kuo): [degree s, polynomial code a, initial m values] for dimensions 2 and 3; dimension 1 is van der Corput.
const SOBOL_INIT: [number, number, number[]][] = [[1, 0, [1]], [2, 1, [1, 3]]];
function directions(dim: number): Uint32Array {
  const V = new Uint32Array(32);
  if (dim === 0) { for (let k = 0; k < 32; k++) V[k] = (1 << (31 - k)) >>> 0; return V; }
  const [s, a, m] = SOBOL_INIT[dim - 1];
  for (let k = 0; k < s; k++) V[k] = (m[k] << (31 - k)) >>> 0;
  for (let k = s; k < 32; k++) { let v = V[k - s] ^ (V[k - s] >>> s); for (let j = 1; j < s; j++) if ((a >>> (s - 1 - j)) & 1) v ^= V[k - j]; V[k] = v >>> 0; }
  return V;
}
export const MAX_SOBOL_DIM = 3;
/** A Sobol sequence in Gray-code order, starting at the origin; `shift` (one 32-bit word per dimension) is an optional random digital shift. */
export function sobolStream(d: number, shift?: Uint32Array) {
  const V = Array.from({ length: d }, (_, j) => directions(j)), x = new Uint32Array(d); let i = 0;
  return (out: Float64Array) => {
    if (i > 0) { let c = 0, k = i - 1; while (k & 1) { k >>>= 1; c++; } for (let j = 0; j < d; j++) x[j] ^= V[j][c]; }
    i++; for (let j = 0; j < d; j++) out[j] = ((x[j] ^ (shift ? shift[j] : 0)) >>> 0) / 4294967296;
  };
}

// ---------- estimators ----------
const mapPt = (box: Box, un: ArrayLike<number>, p: Float64Array) => { for (let j = 0; j < box.lo.length; j++) p[j] = box.lo[j] + un[j] * (box.hi[j] - box.lo[j]); };

/** Plain Monte Carlo: V times the mean of f at N uniform points. `vals` (the f values) is kept for diagnostics. */
export function plain(f: Fn, box: Box, N: number, u: () => number, keep = false): Est & { vals?: Float64Array } {
  const d = box.lo.length, V = volume(box), p = new Float64Array(d), vals = keep ? new Float64Array(N) : undefined; let s = 0, s2 = 0;
  for (let i = 0; i < N; i++) { for (let j = 0; j < d; j++) p[j] = box.lo[j] + u() * (box.hi[j] - box.lo[j]); const y = f(p); s += y; s2 += y * y; if (vals) vals[i] = y; }
  const m = s / N, v = Math.max(0, (s2 - N * m * m) / (N - 1));
  return { est: V * m, se: V * Math.sqrt(v / N), n: N, evals: N, vals };
}
/** Hit-or-miss: throw points into the box up to a ceiling M; the share that fall under the curve gives the area. Needs f below M (taken as 1.05 times the largest of a scan). */
export function hitMiss(f: Fn, box: Box, N: number, u: () => number, ceil?: number): Est & { m: number; M: number; hits: number } {
  const d = box.lo.length, V = volume(box), p = new Float64Array(d), s = rng(12345);
  let mn = 0, mx = -Infinity; if (ceil === undefined) { for (let i = 0; i < 20000; i++) { for (let j = 0; j < d; j++) p[j] = box.lo[j] + s() * (box.hi[j] - box.lo[j]); const y = f(p); if (Number.isFinite(y)) { mn = Math.min(mn, y); mx = Math.max(mx, y); } } }
  const M = ceil ?? (mx > 0 ? mx * 1.05 : 1), m = mn < 0 ? mn * 1.05 : 0, range = Math.max(1e-300, M - m); let hits = 0;
  for (let i = 0; i < N; i++) { for (let j = 0; j < d; j++) p[j] = box.lo[j] + u() * (box.hi[j] - box.lo[j]); const y = f(p), t = m + u() * range; if (t < y) hits++; }
  const ph = hits / N, pt = (hits + 1) / (N + 2);
  return { est: V * (m + range * ph), se: V * range * Math.sqrt((pt * (1 - pt)) / N), n: N, evals: N, m, M, hits };
}
/** Stratified: cut the box into k^d equal cells and put m >= 2 random points in each, so no part of the box is left unvisited. */
export function stratified(f: Fn, box: Box, N: number, u: () => number): Est & { cells: number; per: number } {
  const d = box.lo.length, V = volume(box); let k = Math.max(1, Math.floor(Math.pow(N / 2, 1 / d) + 1e-9)); const K = k ** d, m = Math.max(2, Math.floor(N / K));
  const p = new Float64Array(d), idx = new Array(d).fill(0); let meanSum = 0, varSum = 0;
  for (let c = 0; c < K; c++) {
    let r = c; for (let j = 0; j < d; j++) { idx[j] = r % k; r = Math.floor(r / k); }
    let s = 0, s2 = 0;
    for (let i = 0; i < m; i++) { for (let j = 0; j < d; j++) p[j] = box.lo[j] + ((idx[j] + u()) / k) * (box.hi[j] - box.lo[j]); const y = f(p); s += y; s2 += y * y; }
    const mu = s / m; meanSum += mu; varSum += Math.max(0, (s2 - m * mu * mu) / (m - 1)) / m;
  }
  return { est: (V * meanSum) / K, se: (V * Math.sqrt(varSum)) / K, n: K * m, evals: K * m, cells: K, per: m };
}
/** Antithetic: pair every point with its mirror image through the centre of the box and average each pair. */
export function antithetic(f: Fn, box: Box, N: number, u: () => number): Est {
  const d = box.lo.length, V = volume(box), P = Math.floor(N / 2), a = new Float64Array(d), b = new Float64Array(d); let s = 0, s2 = 0;
  for (let i = 0; i < P; i++) { for (let j = 0; j < d; j++) { const t = u(); a[j] = box.lo[j] + t * (box.hi[j] - box.lo[j]); b[j] = box.lo[j] + (1 - t) * (box.hi[j] - box.lo[j]); } const y = 0.5 * (f(a) + f(b)); s += y; s2 += y * y; }
  const m = s / P, v = Math.max(0, (s2 - P * m * m) / (P - 1));
  return { est: V * m, se: V * Math.sqrt(v / P), n: 2 * P, evals: 2 * P };
}
/** Control variate: subtract a multiple beta of (h - its known mean); beta is fitted from the same samples. */
export function controlVariate(f: Fn, h: Fn, hIntegral: number, box: Box, N: number, u: () => number): Est & { beta: number; rho: number } {
  const d = box.lo.length, V = volume(box), p = new Float64Array(d), ys = new Float64Array(N), hs = new Float64Array(N); let sy = 0, sh = 0;
  for (let i = 0; i < N; i++) { for (let j = 0; j < d; j++) p[j] = box.lo[j] + u() * (box.hi[j] - box.lo[j]); ys[i] = f(p); hs[i] = h(p); sy += ys[i]; sh += hs[i]; }
  const my = sy / N, mh = sh / N; let cyh = 0, chh = 0, cyy = 0;
  for (let i = 0; i < N; i++) { cyh += (ys[i] - my) * (hs[i] - mh); chh += (hs[i] - mh) ** 2; cyy += (ys[i] - my) ** 2; }
  const beta = chh > 0 ? cyh / chh : 0, hm = hIntegral / V; let s = 0, s2 = 0;
  for (let i = 0; i < N; i++) { const y = ys[i] - beta * (hs[i] - hm); s += y; s2 += y * y; }
  const m = s / N, v = Math.max(0, (s2 - N * m * m) / (N - 1));
  return { est: V * m, se: V * Math.sqrt(v / N), n: N, evals: N, beta, rho: chh > 0 && cyy > 0 ? cyh / Math.sqrt(chh * cyy) : 0 };
}
/** A density on [a, b] known only up to a constant: its normaliser, and an inverse-CDF sampler (4000 table points). */
export function makeDensity(g: Fn, f: Fn, a: number, b: number): { error: string } | { Z: number; pdf: (x: number) => number; sample: (u: number) => number } {
  const S = 4000, xs = new Float64Array(S + 1), cdf = new Float64Array(S + 1), buf = new Float64Array(1); let acc = 0, prev = 0;
  for (let i = 0; i <= S; i++) {
    const x = a + ((b - a) * i) / S; buf[0] = x; let y = g(buf); if (y < 0 && y > -1e-9) y = 0; xs[i] = x; buf[0] = x; const fy = f(buf);
    if (!Number.isFinite(y)) return { error: `The density is not a number at x = ${x.toPrecision(4)}. Check the formula.` };
    if (y < 0) return { error: `A density cannot be negative; yours is below 0 at x = ${x.toPrecision(4)}.` };
    if (y === 0 && Number.isFinite(fy) && Math.abs(fy) > 1e-9) return { error: `The density is 0 at x = ${x.toPrecision(4)} where f is not 0, so that part of the interval can never be sampled and the answer would be wrong.` };
    if (i > 0) acc += 0.5 * (y + prev) * ((b - a) / S); cdf[i] = acc; prev = y;
  }
  if (!(acc > 0)) return { error: 'The density is 0 everywhere on this interval.' };
  const Z = acc;
  const sample = (r: number) => { const t = r * Z; let lo = 0, hi = S; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cdf[m] <= t) lo = m; else hi = m; } const dc = cdf[hi] - cdf[lo]; return xs[lo] + (dc > 0 ? (t - cdf[lo]) / dc : 0) * (xs[hi] - xs[lo]); };
  return { Z, pdf: (x) => { buf[0] = x; return g(buf) / Z; }, sample };
}
/** Importance sampling in one dimension: draw x from the density, average f / density. */
export function importance(f: Fn, dens: { pdf: (x: number) => number; sample: (u: number) => number }, N: number, u: () => number): Est {
  const buf = new Float64Array(1); let s = 0, s2 = 0;
  for (let i = 0; i < N; i++) { const x = dens.sample(u()); buf[0] = x; const w = f(buf) / dens.pdf(x); s += w; s2 += w * w; }
  const m = s / N, v = Math.max(0, (s2 - N * m * m) / (N - 1));
  return { est: m, se: Math.sqrt(v / N), n: N, evals: N };
}
/** Randomly shifted quasi-random points, split into R independent replicates so an error bar exists (N is rounded down to a power of two). */
export function quasi(f: Fn, box: Box, N: number, kind: 'halton' | 'sobol', seed: number, R = 8): Est {
  const d = box.lo.length, V = volume(box), u = rng(seed), per = Math.max(2, 2 ** Math.floor(Math.log2(Math.max(2, N / R)))), p = new Float64Array(d), q = new Float64Array(d), means: number[] = [];
  for (let r = 0; r < R; r++) {
    const sh = Float64Array.from({ length: d }, () => u()), sw = Uint32Array.from({ length: d }, () => Math.floor(u() * 4294967296)), nxt = kind === 'sobol' ? sobolStream(d, sw) : null; let s = 0;
    for (let i = 0; i < per; i++) { if (nxt) nxt(q); else { halton(i + 1, d, q); for (let j = 0; j < d; j++) q[j] = (q[j] + sh[j]) % 1; } mapPt(box, q, p); s += f(p); }
    means.push(s / per);
  }
  const m = means.reduce((a, b) => a + b, 0) / R, v = means.reduce((a, b) => a + (b - m) ** 2, 0) / (R - 1);
  return { est: V * m, se: V * Math.sqrt(v / R), n: R * per, evals: R * per };
}

// ---------- reference integral (tanh-sinh) ----------
/** High-accuracy 1-D integral by the tanh-sinh rule, which copes with endpoint singularities such as 1/sqrt(x). `converged` is false when the value keeps growing (the integral diverges). */
export function tanhSinh(f: (x: number) => number, a: number, b: number): { value: number; converged: boolean } {
  const run = (T: number, h: number) => { let s = 0; for (let t = -T; t <= T + 1e-12; t += h) { const sh = Math.PI * Math.sinh(t), uu = 1 / (1 + Math.exp(-sh)), x = a + (b - a) * uu, w = (b - a) * uu * (1 - uu) * Math.PI * Math.cosh(t), y = f(x); if (Number.isFinite(y) && Number.isFinite(w * y)) s += w * y; } return s * h; };
  const v1 = run(4.5, 1 / 32), v2 = run(3.2, 1 / 32), v3 = run(4.5, 1 / 16);
  const scale = Math.max(1e-12, Math.abs(v1)); return { value: v1, converged: Math.abs(v1 - v2) < 1e-7 * scale + 1e-12 && Math.abs(v1 - v3) < 1e-7 * scale + 1e-12 };
}
/** A reference value for the integral: tanh-sinh in 1-D, a midpoint grid in 2-D and 3-D (accurate to a few digits at best). */
export function reference(f: Fn, box: Box): { value: number; converged: boolean; method: string } {
  const d = box.lo.length;
  if (d === 1) { const buf = new Float64Array(1), r = tanhSinh((x) => { buf[0] = x; return f(buf); }, box.lo[0], box.hi[0]); return { ...r, method: 'tanh-sinh quadrature' }; }
  const k = d === 2 ? 1200 : 110, p = new Float64Array(d), idx = new Array(d).fill(0), K = k ** d; let s = 0;
  for (let c = 0; c < K; c++) { let r = c; for (let j = 0; j < d; j++) { idx[j] = r % k; r = Math.floor(r / k); p[j] = box.lo[j] + ((idx[j] + 0.5) / k) * (box.hi[j] - box.lo[j]); } const y = f(p); if (Number.isFinite(y)) s += y; }
  return { value: (volume(box) * s) / K, converged: true, method: `${k}${d === 2 ? '×' + k : '×' + k + '×' + k} midpoint grid` };
}

// ---------- diagnostics ----------
export function convergence(f: Fn, box: Box, N: number, seed: number, points = 40) {
  const d = box.lo.length, V = volume(box), u = rng(seed), p = new Float64Array(d), ns: number[] = [], est: number[] = [], se: number[] = [];
  const marks = new Set<number>(); for (let i = 0; i <= points; i++) marks.add(Math.max(2, Math.round(10 ** (Math.log10(4) + ((Math.log10(N) - Math.log10(4)) * i) / points)))); let s = 0, s2 = 0, big = 0, sumAbs = 0;
  for (let i = 1; i <= N; i++) { for (let j = 0; j < d; j++) p[j] = box.lo[j] + u() * (box.hi[j] - box.lo[j]); const y = f(p); s += y; s2 += y * y; big = Math.max(big, Math.abs(y)); sumAbs += Math.abs(y); if (marks.has(i)) { const m = s / i, v = Math.max(0, (s2 - i * m * m) / (i - 1)); ns.push(i); est.push(V * m); se.push(V * Math.sqrt(v / i)); } }
  return { ns, est, se, maxShare: sumAbs > 0 ? big / sumAbs : 0, biggest: big };
}
/** Root-mean-square error against the exact value at N = 2^4 ... 2^kmax, over `runs` independent repeats, for four sampling schemes. */
export function errorScaling(f: Fn, box: Box, exact: number, kmax: number, runs: number, seed: number) {
  const d = box.lo.length, V = volume(box), ks = Array.from({ length: kmax - 3 }, (_, i) => i + 4), ns = ks.map((k) => 2 ** k);
  const out = { ns, plain: new Array(ks.length).fill(0), anti: new Array(ks.length).fill(0), halton: new Array(ks.length).fill(0), sobol: (d <= MAX_SOBOL_DIM ? new Array(ks.length).fill(0) : null) as number[] | null };
  const p = new Float64Array(d), q = new Float64Array(d), r = new Float64Array(d), top = 2 ** kmax;
  for (let run = 0; run < runs; run++) {
    const u = rng(seed * 7919 + run + 1), sh = Float64Array.from({ length: d }, () => u()), sw = Uint32Array.from({ length: d }, () => Math.floor(u() * 4294967296)), nxt = d <= MAX_SOBOL_DIM ? sobolStream(d, sw) : null;
    let sP = 0, sA = 0, sH = 0, sS = 0, kk = 0;
    for (let i = 1; i <= top; i++) {
      for (let j = 0; j < d; j++) p[j] = box.lo[j] + u() * (box.hi[j] - box.lo[j]); sP += f(p);
      if (i % 2 === 1) { for (let j = 0; j < d; j++) { const t = u(); q[j] = box.lo[j] + t * (box.hi[j] - box.lo[j]); r[j] = box.lo[j] + (1 - t) * (box.hi[j] - box.lo[j]); } sA += f(q) + f(r); }
      halton(i, d, q); for (let j = 0; j < d; j++) q[j] = box.lo[j] + ((q[j] + sh[j]) % 1) * (box.hi[j] - box.lo[j]); sH += f(q);
      if (nxt) { nxt(q); for (let j = 0; j < d; j++) q[j] = box.lo[j] + q[j] * (box.hi[j] - box.lo[j]); sS += f(q); }
      if (i === ns[kk]) { const sq = (e: number) => (V * e - exact) ** 2; out.plain[kk] += sq(sP / i) / runs; out.anti[kk] += sq(sA / (2 * Math.ceil(i / 2))) / runs; out.halton[kk] += sq(sH / i) / runs; if (out.sobol) out.sobol[kk] += sq(sS / i) / runs; kk++; }
    }
  }
  const rt = (a: number[]) => a.map(Math.sqrt);
  return { ns, plain: rt(out.plain), anti: rt(out.anti), halton: rt(out.halton), sobol: out.sobol ? rt(out.sobol) : null };
}
/** Share of 95% error bars (plain Monte Carlo, N points) that contain the exact value over `runs` repeats. Should be about 0.95. */
export function coverage(f: Fn, box: Box, exact: number, N: number, runs: number, seed: number): number {
  let ok = 0; for (let r = 0; r < runs; r++) { const e = plain(f, box, N, rng(seed * 104729 + r + 1)); if (Math.abs(e.est - exact) <= 1.96 * e.se) ok++; } return ok / runs;
}
/** Slope of log(error) against log(N): -0.5 for plain Monte Carlo. */
export function slope(ns: number[], err: number[]): number {
  const x = ns.map(Math.log), y = err.map(Math.log), n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
  let a = 0, b = 0; for (let i = 0; i < n; i++) { a += (x[i] - mx) * (y[i] - my); b += (x[i] - mx) ** 2; } return a / b;
}

// ---------- the unit ball in d dimensions ----------
/** Exact volume of the unit ball: V(d) = pi^(d/2) / Gamma(d/2 + 1), by the recurrence V(d) = V(d-2) * 2 pi / d. */
export function ballVolume(d: number): number { let a = 1, b = 2; if (d === 0) return 1; if (d === 1) return 2; for (let k = 2; k <= d; k++) { const c = (a * 2 * Math.PI) / k; a = b; b = c; } return b; }
/** Throw N points into the cube [-1, 1]^d and count those inside the ball. */
export function ballHitMiss(d: number, N: number, u: () => number): Est & { hits: number } {
  let hits = 0; for (let i = 0; i < N; i++) { let r = 0; for (let j = 0; j < d; j++) { const x = 2 * u() - 1; r += x * x; if (r > 1) break; } if (r <= 1) hits++; }
  const cube = 2 ** d, p = hits / N, pt = (hits + 1) / (N + 2);
  return { est: cube * p, se: cube * Math.sqrt((pt * (1 - pt)) / N), n: N, evals: N, hits };
}
/** Importance sampling for the ball: draw from a bell of width sigma = 1/sqrt(d) and weight by 1 / (its density). */
export function ballGaussian(d: number, N: number, u: () => number): Est {
  const sig = 1 / Math.sqrt(d), lc = (d / 2) * Math.log(2 * Math.PI * sig * sig); let s = 0, s2 = 0;
  for (let i = 0; i < N; i++) { let r = 0; for (let j = 0; j < d; j++) { const x = sig * gauss(u); r += x * x; } if (r <= 1) { const w = Math.exp(lc + r / (2 * sig * sig)); s += w; s2 += w * w; } }
  const m = s / N, v = Math.max(0, (s2 - N * m * m) / (N - 1)); return { est: m, se: Math.sqrt(v / N), n: N, evals: N };
}
/** A midpoint grid with k points on each axis of [-1, 1]^d: the volume it reports for the ball, and how many grid points were used. */
export function ballGrid(d: number, k: number): { est: number; points: number; inside: number } {
  const points = k ** d; let inside = 0;
  if (d <= 3) { const m = Array.from({ length: k }, (_, i) => ((2 * i + 1 - k) / k) ** 2); const rec = (dim: number, r: number) => { if (dim === d) { inside++; return; } for (let i = 0; i < k; i++) { const t = r + m[i]; if (t <= 1 + 1e-12) rec(dim + 1, t); } }; rec(0, 0); }
  else { const cap = k * k, sq = Array.from({ length: k }, (_, i) => (2 * i + 1 - k) ** 2); let ways = new Float64Array(cap + 1); ways[0] = 1; for (let dim = 0; dim < d; dim++) { const nw = new Float64Array(cap + 1); for (let s = 0; s <= cap; s++) if (ways[s]) for (const q of sq) if (s + q <= cap) nw[s + q] += ways[s]; ways = nw; } for (let s = 0; s <= cap; s++) inside += ways[s]; }
  return { est: (2 ** d * inside) / points, points, inside };
}
