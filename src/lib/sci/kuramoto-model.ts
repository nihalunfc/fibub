// Kuramoto model: N coupled phase oscillators with Lorentzian, Gaussian, uniform, bimodal or two-point natural
// frequencies; all-to-all, ring, small-world, random, nonlocal (cosine kernel) or typed networks; phase lag
// (Sakaguchi), noise and inertia (second-order, power-grid form); RK4; order parameter; self-consistent theory.
// Plain TypeScript with no DOM. Checked against numpy and scipy in tests/research2/kuramoto-model.mjs.

function erf(x: number): number {
  const ax = Math.abs(x);
  if (ax < 2.5) { let sum = 0, term = ax; for (let n = 0; n < 80; n++) { sum += term / (2 * n + 1); term *= (-ax * ax) / (n + 1); if (Math.abs(term) < 1e-18) break; } const r = (2 / Math.sqrt(Math.PI)) * sum; return x < 0 ? -r : r; }
  let t = ax; for (let k = 70; k >= 1; k--) t = ax + k / 2 / t;
  const r = 1 - Math.exp(-ax * ax) / (Math.sqrt(Math.PI) * t); return x < 0 ? -r : r;
}

export function rng(seed: number) {
  let a = seed >>> 0 || 1;
  const u = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare: number | null = null;
  const normal = () => { if (spare !== null) { const s = spare; spare = null; return s; } let x = 0, y = 0, r = 0; do { x = 2 * u() - 1; y = 2 * u() - 1; r = x * x + y * y; } while (r >= 1 || r === 0); const f = Math.sqrt((-2 * Math.log(r)) / r); spare = y * f; return x * f; };
  return { u, normal };
}

// ---------- natural frequencies ----------
export type DistKind = 'lorentz' | 'gauss' | 'uniform' | 'parabola' | 'bimodal' | 'twopoint';
export type Dist = { kind: DistKind; width: number; centre: number; cap: number };
export const DIST_NAMES: Record<DistKind, string> = { lorentz: 'Lorentzian (width gamma)', gauss: 'Gaussian (sigma)', uniform: 'Uniform on [-w, w]', parabola: 'Parabola 3/(4w) (1 - (x/w)^2) on [-w, w]', bimodal: 'Bimodal: two Gaussians at +/- centre', twopoint: 'Two values +/- w (0 = identical)' };

/** Inverse of the standard normal distribution function (Acklam's rational approximation, refined by one Halley step). */
export function normInv(p: number): number {
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239], b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1],
    c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  let x: number;
  if (p < 0.02425) { const q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else if (p > 1 - 0.02425) { const q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else { const q = p - 0.5, r = q * q; x = ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
  const e = 0.5 * (1 + erf(x / Math.SQRT2)) - p, u = e * Math.sqrt(2 * Math.PI) * Math.exp((x * x) / 2);
  return x - u / (1 + (x * u) / 2);
}
const gaussCdf = (x: number, m: number, s: number) => 0.5 * (1 + erf((x - m) / (s * Math.SQRT2)));
const gaussPdf = (x: number, m: number, s: number) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
const lorentzMass = (d: Dist) => (2 / Math.PI) * Math.atan(d.cap / d.width); // share of a Lorentzian inside +-cap

/** Probability density of the natural frequencies (a Lorentzian is cut at +-cap and renormalised, so that no frequency is absurdly large). */
export function freqPdf(d: Dist, w: number): number {
  switch (d.kind) {
    case 'lorentz': return Math.abs(w) > d.cap ? 0 : d.width / (Math.PI * (w * w + d.width * d.width)) / lorentzMass(d);
    case 'gauss': return gaussPdf(w, 0, d.width);
    case 'uniform': return Math.abs(w) <= d.width ? 1 / (2 * d.width) : 0;
    case 'parabola': return Math.abs(w) <= d.width ? (3 / (4 * d.width)) * (1 - (w / d.width) ** 2) : 0;
    case 'bimodal': return 0.5 * gaussPdf(w, -d.centre, d.width) + 0.5 * gaussPdf(w, d.centre, d.width);
    default: return 0;
  }
}
const freqCdf = (d: Dist, w: number): number => {
  switch (d.kind) {
    case 'lorentz': return 0.5 + Math.atan(Math.max(-d.cap, Math.min(d.cap, w)) / d.width) / Math.PI / lorentzMass(d);
    case 'gauss': return gaussCdf(w, 0, d.width);
    case 'uniform': return Math.max(0, Math.min(1, (w + d.width) / (2 * d.width)));
    case 'parabola': { const u = Math.max(-1, Math.min(1, w / d.width)); return 0.5 + 0.75 * u - 0.25 * u ** 3; }
    default: return 0.5 * gaussCdf(w, -d.centre, d.width) + 0.5 * gaussCdf(w, d.centre, d.width);
  }
};
function quantile(d: Dist, p: number): number {
  switch (d.kind) {
    case 'lorentz': { const m = lorentzMass(d); return d.width * Math.tan(Math.PI * (p - 0.5) * m); }
    case 'gauss': return d.width * normInv(p);
    case 'uniform': return d.width * (2 * p - 1);
    case 'parabola': return 2 * d.width * Math.sin(Math.asin(Math.max(-1, Math.min(1, 2 * p - 1))) / 3);
    default: { let lo = -d.centre - 10 * d.width - 1, hi = d.centre + 10 * d.width + 1; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (freqCdf(d, m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  }
}
/** N natural frequencies. 'quantile' places them at evenly spaced probabilities (smooth, so finite-size noise is small); 'random' draws them; both are then shuffled by the seed. */
export function sampleFreqs(d: Dist, N: number, seed: number, mode: 'quantile' | 'random' = 'quantile'): Float64Array {
  const R = rng(seed), w = new Float64Array(N);
  if (d.kind === 'twopoint') { for (let i = 0; i < N; i++) w[i] = (i % 2 ? 1 : -1) * d.width; }
  else for (let i = 0; i < N; i++) w[i] = quantile(d, mode === 'quantile' ? (i + 0.5) / N : Math.min(1 - 1e-12, Math.max(1e-12, R.u())));
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(R.u() * (i + 1)); const t = w[i]; w[i] = w[j]; w[j] = t; }
  return w;
}
/** Density at zero and the critical coupling Kc = 2 / (pi g(0)) of a single-humped distribution. */
export const g0 = (d: Dist) => freqPdf(d, 0);
export function kcTheory(d: Dist): number { if (d.kind === 'bimodal' || d.kind === 'twopoint') return NaN; return 2 / (Math.PI * g0(d)); }

/** Long-time order parameter from the self-consistency r = K r int_{-pi/2}^{pi/2} cos^2(t) g(K r sin t) dt (largest root; 0 below Kc). NaN for bimodal and two-point distributions. */
export function rTheory(d: Dist, K: number): number {
  if (d.kind === 'bimodal' || d.kind === 'twopoint' || !(K > 0)) return NaN;
  const n = 600, h = Math.PI / n;
  const F = (r: number) => { let s = 0; for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + i * h, wgt = i === 0 || i === n ? 1 : i % 2 ? 4 : 2; s += wgt * Math.cos(t) ** 2 * freqPdf(d, K * r * Math.sin(t)); } return (K * s * h) / 3 - 1; };
  const M = 800; let prev = F(1);
  if (prev >= 0) return 1;
  for (let i = M - 1; i >= 1; i--) {
    const r = i / M, f = F(r);
    if (f >= 0) { let lo = r, hi = (i + 1) / M; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (F(m) >= 0) lo = m; else hi = m; } return (lo + hi) / 2; }
    prev = f;
  }
  return 0;
}
/** Ott-Antonsen result for a Lorentzian of width gamma: r = sqrt(1 - 2 gamma / K). */
export const rLorentz = (gamma: number, K: number) => (K > 2 * gamma ? Math.sqrt(1 - (2 * gamma) / K) : 0);

// ---------- networks ----------
export type TopKind = 'all' | 'ring' | 'small' | 'random' | 'cos' | 'matrix';
export type Topology = { kind: TopKind; k: number; p: number; A: number; matrix: string };
export type Network = { N: number; mode: 'all' | 'sparse' | 'cos'; ptr: Int32Array; idx: Int32Array; w: Float64Array; invk: Float64Array; meanDeg: number; A: number; cx: Float64Array; sx: Float64Array; error?: string };
export const TOP_NAMES: Record<TopKind, string> = { all: 'All-to-all (mean field)', ring: 'Ring, k neighbours each side', small: 'Small world (Watts-Strogatz)', random: 'Random (Erdos-Renyi)', cos: 'Nonlocal ring (chimera kernel)', matrix: 'Typed adjacency matrix or edge list' };

/** Parse an adjacency matrix (rows of numbers) or an edge list ("i j" or "i j weight", 0- or 1-based) into edges. */
export function parseNetwork(text: string): { N: number; edges: [number, number, number][]; error?: string } {
  const rows = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.split(/[\s,;]+/).map(Number));
  if (!rows.length || rows.some((r) => r.some((v) => !Number.isFinite(v)))) return { N: 0, edges: [], error: 'The network text must be numbers only: an N by N matrix, or one edge per line (i j or i j weight).' };
  const edges: [number, number, number][] = [];
  if (rows.length >= 2 && rows.every((r) => r.length === rows.length) && rows.every((r, i) => r[i] === 0)) {
    const N = rows.length; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j && rows[i][j] !== 0) edges.push([i, j, rows[i][j]]);
    return { N, edges };
  }
  if (rows.every((r) => r.length === 2 || r.length === 3)) {
    const base = Math.min(...rows.map((r) => Math.min(r[0], r[1]))) === 0 ? 0 : 1; let N = 0;
    for (const r of rows) { const i = r[0] - base, j = r[1] - base; if (i < 0 || j < 0 || !Number.isInteger(i) || !Number.isInteger(j)) return { N: 0, edges: [], error: 'Edge numbers must be whole numbers starting at 0 or 1.' }; N = Math.max(N, i + 1, j + 1); if (i !== j) { const w = r[2] ?? 1; edges.push([i, j, w], [j, i, w]); } }
    return { N, edges };
  }
  return { N: 0, edges: [], error: 'That is neither a square matrix nor a list of edges (two or three numbers per line).' };
}

export function buildNetwork(top: Topology, N: number, seed: number): Network {
  const empty = new Float64Array(0), base = { N, ptr: new Int32Array(N + 1), idx: new Int32Array(0), w: empty, invk: new Float64Array(N).fill(1), meanDeg: N - 1, A: 0, cx: new Float64Array(N), sx: new Float64Array(N) };
  if (top.kind === 'all') return { ...base, mode: 'all' };
  if (top.kind === 'cos') { for (let i = 0; i < N; i++) { const x = -Math.PI + (2 * Math.PI * (i + 0.5)) / N; base.cx[i] = Math.cos(x); base.sx[i] = Math.sin(x); } return { ...base, mode: 'cos', A: top.A }; }
  const R = rng(seed), adj: Map<number, number>[] = Array.from({ length: N }, () => new Map());
  const add = (i: number, j: number, w = 1) => { if (i === j) return; adj[i].set(j, w); adj[j].set(i, w); };
  if (top.kind === 'ring' || top.kind === 'small') {
    const k = Math.max(1, Math.min(Math.floor((N - 1) / 2), Math.round(top.k)));
    for (let i = 0; i < N; i++) for (let d = 1; d <= k; d++) add(i, (i + d) % N);
    if (top.kind === 'small') for (let i = 0; i < N; i++) for (let d = 1; d <= k; d++) { const j = (i + d) % N; if (R.u() < top.p && adj[i].has(j)) { let t = 0, tries = 0; do { t = Math.floor(R.u() * N); tries++; } while ((t === i || adj[i].has(t)) && tries < 50); if (tries < 50) { adj[i].delete(j); adj[j].delete(i); add(i, t); } } }
  } else if (top.kind === 'random') {
    const pr = Math.min(1, top.k / Math.max(1, N - 1)); for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (R.u() < pr) add(i, j);
  } else {
    const net = parseNetwork(top.matrix); if (net.error) return { ...base, mode: 'sparse', error: net.error }; if (net.N !== N) return { ...base, N: net.N, mode: 'sparse', ptr: new Int32Array(net.N + 1), invk: new Float64Array(net.N).fill(1), cx: new Float64Array(net.N), sx: new Float64Array(net.N), ...fromEdges(net.N, net.edges) };
  }
  const edges: [number, number, number][] = []; adj.forEach((m, i) => m.forEach((w, j) => edges.push([i, j, w])));
  return { ...base, mode: 'sparse', ...fromEdges(N, edges) };
}
function fromEdges(N: number, edges: [number, number, number][]) {
  const cnt = new Int32Array(N + 1); for (const [i] of edges) cnt[i + 1]++;
  for (let i = 0; i < N; i++) cnt[i + 1] += cnt[i];
  const idx = new Int32Array(edges.length), w = new Float64Array(edges.length), fill = cnt.slice(0, N), strength = new Float64Array(N);
  for (const [i, j, x] of edges) { idx[fill[i]] = j; w[fill[i]] = x; fill[i]++; strength[i] += x; }
  const invk = Float64Array.from(strength, (s) => (s > 0 ? 1 / s : 0));
  return { ptr: cnt, idx, w, invk, meanDeg: edges.length / Math.max(1, N) };
}

// ---------- the dynamics ----------
export type Params = { K: number; alpha: number; D: number; m: number; dt: number };
export class Kuramoto {
  N: number; theta: Float64Array; vel: Float64Array; omega: Float64Array; net: Network; p: Params; t = 0; rnd: () => number; normal: () => number;
  private k1: Float64Array; private k2: Float64Array; private k3: Float64Array; private k4: Float64Array; private tmp: Float64Array; private base: Float64Array;
  constructor(omega: Float64Array, net: Network, theta0: Float64Array, p: Params, seed = 1, vel0?: Float64Array) {
    this.N = omega.length; this.omega = omega; this.net = net; this.theta = Float64Array.from(theta0); this.p = { ...p };
    this.vel = vel0 ? Float64Array.from(vel0) : Float64Array.from(omega);
    const R = rng(seed ^ 0x9e3779b9); this.rnd = R.u; this.normal = R.normal;
    const n = 2 * this.N; this.k1 = new Float64Array(n); this.k2 = new Float64Array(n); this.k3 = new Float64Array(n); this.k4 = new Float64Array(n); this.tmp = new Float64Array(n); this.base = new Float64Array(n);
  }
  /** Coupling term sum_j w_ij sin(theta_j - theta_i - alpha), scaled, written to out. */
  coupling(th: Float64Array, out: Float64Array) {
    const { N, net } = this, { K, alpha } = this.p, ca = Math.cos(alpha), sa = Math.sin(alpha);
    if (net.mode === 'all') {
      let C = 0, S = 0; for (let j = 0; j < N; j++) { C += Math.cos(th[j]); S += Math.sin(th[j]); } C /= N; S /= N;
      for (let i = 0; i < N; i++) { const c = Math.cos(th[i]), s = Math.sin(th[i]); out[i] = K * (S * (c * ca - s * sa) - C * (s * ca + c * sa)); }
    } else if (net.mode === 'cos') {
      let C = 0, S = 0, Cc = 0, Sc = 0, Cs = 0, Ss = 0; const A = net.A;
      for (let j = 0; j < N; j++) { const c = Math.cos(th[j]), s = Math.sin(th[j]); C += c; S += s; Cc += net.cx[j] * c; Sc += net.cx[j] * s; Cs += net.sx[j] * c; Ss += net.sx[j] * s; }
      for (let i = 0; i < N; i++) {
        const c = Math.cos(th[i]), s = Math.sin(th[i]), cs = c * ca - s * sa, sn = s * ca + c * sa; // cos and sin of theta_i + alpha
        const t0 = S * cs - C * sn, t1 = net.cx[i] * (Sc * cs - Cc * sn) + net.sx[i] * (Ss * cs - Cs * sn);
        out[i] = (K * (t0 + A * t1)) / N;
      }
    } else {
      const { ptr, idx, w, invk } = net;
      for (let i = 0; i < N; i++) {
        let C = 0, S = 0; for (let e = ptr[i]; e < ptr[i + 1]; e++) { const j = idx[e]; C += w[e] * Math.cos(th[j]); S += w[e] * Math.sin(th[j]); }
        const c = Math.cos(th[i]), s = Math.sin(th[i]);
        out[i] = K * invk[i] * (S * (c * ca - s * sa) - C * (s * ca + c * sa));
      }
    }
  }
  private deriv(y: Float64Array, out: Float64Array) {
    const { N, omega } = this, m = this.p.m;
    if (m > 0) { const th = y.subarray(0, N), v = y.subarray(N), c = out.subarray(N); this.coupling(th, c); for (let i = 0; i < N; i++) { out[i] = v[i]; c[i] = (-v[i] + omega[i] + c[i]) / m; } }
    else { this.coupling(y, out); for (let i = 0; i < N; i++) out[i] += omega[i]; }
  }
  /** One RK4 step, then the noise kick (Euler-Maruyama) if D > 0. */
  step() {
    const { N, p } = this, dt = p.dt, n = p.m > 0 ? 2 * N : N, y = this.tmp;
    const state = (y0: Float64Array) => { for (let i = 0; i < N; i++) y0[i] = this.theta[i]; if (p.m > 0) for (let i = 0; i < N; i++) y0[N + i] = this.vel[i]; };
    const base = this.base.subarray(0, n); state(base);
    const k1 = this.k1.subarray(0, n), k2 = this.k2.subarray(0, n), k3 = this.k3.subarray(0, n), k4 = this.k4.subarray(0, n), yy = y.subarray(0, n);
    this.deriv(base, k1);
    for (let i = 0; i < n; i++) yy[i] = base[i] + 0.5 * dt * k1[i]; this.deriv(yy, k2);
    for (let i = 0; i < n; i++) yy[i] = base[i] + 0.5 * dt * k2[i]; this.deriv(yy, k3);
    for (let i = 0; i < n; i++) yy[i] = base[i] + dt * k3[i]; this.deriv(yy, k4);
    for (let i = 0; i < N; i++) this.theta[i] += (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    if (p.m > 0) for (let i = 0; i < N; i++) this.vel[i] += (dt / 6) * (k1[N + i] + 2 * k2[N + i] + 2 * k3[N + i] + k4[N + i]);
    if (p.D > 0) { const a = Math.sqrt(2 * p.D * dt); if (p.m > 0) for (let i = 0; i < N; i++) this.vel[i] += (a * this.normal()) / p.m; else for (let i = 0; i < N; i++) this.theta[i] += a * this.normal(); }
    this.t += dt;
  }
  steps(n: number) { for (let i = 0; i < n; i++) this.step(); }
  /** Order parameter r and mean phase psi. */
  order(): { r: number; psi: number } { let C = 0, S = 0; for (let i = 0; i < this.N; i++) { C += Math.cos(this.theta[i]); S += Math.sin(this.theta[i]); } C /= this.N; S /= this.N; return { r: Math.hypot(C, S), psi: Math.atan2(S, C) }; }
  /** Mean of r over `time` units of simulation, sampled every step. */
  averageR(time: number): number { const n = Math.max(1, Math.round(time / this.p.dt)); let s = 0; for (let i = 0; i < n; i++) { this.step(); s += this.order().r; } return s / n; }
}

export type IC = 'random' | 'sync' | 'chimera' | 'twist';
export function initialPhases(N: number, ic: IC, seed: number): Float64Array {
  const R = rng(seed ^ 0x51ed270b), th = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const x = -Math.PI + (2 * Math.PI * (i + 0.5)) / N;
    th[i] = ic === 'sync' ? 0.05 * R.normal() : ic === 'chimera' ? 6 * (R.u() - 0.5) * Math.exp(-0.76 * x * x) : ic === 'twist' ? x : 2 * Math.PI * R.u() - Math.PI;
  }
  return th;
}

/** Sweep the coupling over the list `Ks`, keeping the phases between steps (so a sweep up then down shows hysteresis). Returns r for each K. */
export function sweep(sim: Kuramoto, Ks: number[], tRelax: number, tAvg: number, progress?: (i: number, r: number) => boolean | void): number[] {
  const out: number[] = [];
  for (let i = 0; i < Ks.length; i++) {
    sim.p.K = Ks[i]; sim.steps(Math.round(tRelax / sim.p.dt)); const r = sim.averageR(tAvg); out.push(r);
    if (progress && progress(i, r) === false) break;
  }
  return out;
}
/** A time step small enough for the largest natural frequency and the coupling. */
export function safeDt(omega: Float64Array, K: number, m = 0, want = 0.05): number { let w = 0; for (const v of omega) w = Math.max(w, Math.abs(v)); return Math.max(1e-4, Math.min(want, 0.5 / (w + K + (m > 0 ? 1 / m : 0) + 1))); }
