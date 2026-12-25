// Surface growth: discrete growth models on a 1D substrate of L sites with periodic edges (random deposition, with relaxation,
// ballistic deposition, restricted solid-on-solid, Eden) and the discretised KPZ equation, plus the statistics of rough interfaces:
// width w(L, t), growth exponent beta, roughness exponent alpha, Family-Vicsek collapse, height-difference correlation and the
// Tracy-Widom distributions of the height fluctuations. Plain TypeScript, no DOM.

export type ModelId = 'rd' | 'rdr' | 'bd' | 'rsos' | 'eden' | 'kpz';
/** sign: the sign of the KPZ nonlinearity lambda in the height convention used here (restricted growth slows on slopes, so RSOS has lambda < 0). */
export const MODELS: Record<ModelId, { name: string; cls: string; alpha: number; beta: number; z: number; text: string; sign?: number }> = {
  rd: { name: 'Random deposition', cls: 'uncorrelated', alpha: NaN, beta: 0.5, z: NaN, text: 'Blocks fall on random columns and stay where they land. Columns do not know about each other, so the width grows as t^(1/2) forever.' },
  rdr: { name: 'Random deposition with relaxation', cls: 'Edwards-Wilkinson', alpha: 0.5, beta: 0.25, z: 2, text: 'A block that lands settles on the lowest of the column and its two neighbours (Family 1986). Smoothing by diffusion: Edwards-Wilkinson class.' },
  bd: { name: 'Ballistic deposition', cls: 'KPZ', alpha: 0.5, beta: 1 / 3, z: 1.5, text: 'A block sticks at the first contact, on top of its column or against a taller neighbour (Vold 1959). Sideways sticking makes overhangs and a lateral growth: KPZ class.' },
  rsos: { sign: -1, name: 'Restricted solid-on-solid', cls: 'KPZ', alpha: 0.5, beta: 1 / 3, z: 1.5, text: 'A block is accepted only if neighbouring heights then differ by at most 1 (Kim and Kosterlitz 1989). A clean lattice model of the KPZ class.' },
  eden: { name: 'Eden model', cls: 'KPZ', alpha: 0.5, beta: 1 / 3, z: 1.5, text: 'Any empty site touching the cluster fills with equal chance (Eden 1961), so the cluster grows like a colony and its edge is a KPZ interface. The height of a column is its highest filled site.' },
  kpz: { name: 'KPZ equation', cls: 'KPZ', alpha: 0.5, beta: 1 / 3, z: 1.5, text: 'The Kardar-Parisi-Zhang equation dh/dt = nu h_xx + (lambda/2) h_x^2 + noise, stepped with the Lam-Shin discretisation of the slope term. With lambda = 0 it is the Edwards-Wilkinson equation.' },
};

export function rng(seed: number) {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = (u: () => number) => { let a = u(); if (a < 1e-300) a = 1e-300; return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * u()); };

export type Opts = { lambda?: number; nu?: number; D?: number; dt?: number; maxTime?: number };
/** One growing interface. Heights in `h`; time `t` is in layers (L deposition attempts, or L particles for Eden, or steps x dt for KPZ). */
export class Surface {
  L: number; model: ModelId; h: Float64Array; t = 0; attempts = 0; u: () => number; o: Required<Opts>;
  grid: Uint8Array | null = null; active: Int32Array | null = null; where: Int32Array | null = null; nAct = 0; H = 0; full = false; particles = 0;
  constructor(model: ModelId, L: number, seed = 1, o: Opts = {}) {
    if (!(L >= 4) || !Number.isInteger(L)) throw new Error('The substrate length L must be a whole number of at least 4.');
    this.L = L; this.model = model; this.h = new Float64Array(L); this.u = rng(seed);
    this.o = { lambda: o.lambda ?? 2, nu: o.nu ?? 1, D: o.D ?? 1, dt: o.dt ?? 0.05, maxTime: o.maxTime ?? 1000 };
    if (model === 'eden') this.initEden();
  }
  private initEden() {
    const L = this.L, H = Math.max(40, Math.min(8000, Math.ceil(1.6 * this.o.maxTime) + 12)); this.H = H;
    this.grid = new Uint8Array(L * H); this.where = new Int32Array(L * H).fill(-1); this.active = new Int32Array(L * H);
    for (let x = 0; x < L; x++) this.grid[x] = 1;
    for (let x = 0; x < L; x++) this.add(x, 1);
    this.h.fill(1);
  }
  private add(x: number, y: number) { const i = y * this.L + x; if (!this.grid![i] && this.where![i] < 0) { this.where![i] = this.nAct; this.active![this.nAct++] = i; } }
  /** Advance by about `layers` layers of time. */
  advance(layers: number) {
    const L = this.L, h = this.h, u = this.u;
    if (this.model === 'kpz') {
      const { lambda, nu, D, dt } = this.o, steps = Math.max(1, Math.round(layers / dt)), sq = Math.sqrt(D * dt), nh = new Float64Array(L);
      for (let s = 0; s < steps; s++) {
        for (let i = 0; i < L; i++) {
          const l = h[(i + L - 1) % L], c = h[i], r = h[(i + 1) % L], a = r - c, b = c - l;
          nh[i] = c + dt * (nu * (r - 2 * c + l) + (lambda / 2) * ((a * a + a * b + b * b) / 3)) + sq * gauss(u);
        }
        h.set(nh);
      }
      this.t += steps * dt; return;
    }
    const n = Math.max(1, Math.round(layers * L));
    if (this.model === 'eden') {
      const g = this.grid!, act = this.active!, wh = this.where!;
      for (let s = 0; s < n; s++) {
        if (this.nAct === 0 || this.full) break;
        const k = (u() * this.nAct) | 0, idx = act[k]; const last = act[--this.nAct]; act[k] = last; wh[last] = k; wh[idx] = -1;
        g[idx] = 1; const x = idx % L, y = (idx - x) / L; this.particles++;
        if (y + 1 > h[x]) h[x] = y + 1;
        if (y + 3 >= this.H) { this.full = true; }
        const xl = x === 0 ? L - 1 : x - 1, xr = x === L - 1 ? 0 : x + 1;
        this.add(xl, y); this.add(xr, y); if (y + 1 < this.H) this.add(x, y + 1); if (y > 0) this.add(x, y - 1);
      }
      this.t = this.particles / L; return;
    }
    for (let s = 0; s < n; s++) {
      const i = (u() * L) | 0, il = i === 0 ? L - 1 : i - 1, ir = i === L - 1 ? 0 : i + 1;
      switch (this.model) {
        case 'rd': h[i]++; break;
        case 'rdr': {
          const a = h[il], b = h[i], c = h[ir], m = Math.min(a, b, c); let cnt = 0; if (a === m) cnt++; if (b === m) cnt++; if (c === m) cnt++;
          let pick = (u() * cnt) | 0; if (a === m) { if (pick === 0) { h[il]++; break; } pick--; } if (b === m) { if (pick === 0) { h[i]++; break; } pick--; } h[ir]++; break;
        }
        case 'bd': { const v = h[i] + 1; h[i] = Math.max(v, h[il], h[ir]); break; }
        case 'rsos': { const v = h[i] + 1; if (v - h[il] <= 1 && v - h[ir] <= 1) h[i] = v; break; }
      }
    }
    this.attempts += n; this.t += n / L;
  }
  mean() { let s = 0; for (let i = 0; i < this.L; i++) s += this.h[i]; return s / this.L; }
  width2() { let s = 0, q = 0; const h = this.h; const m0 = h[0]; for (let i = 0; i < this.L; i++) { const d = h[i] - m0; s += d; q += d * d; } const m = s / this.L; return Math.max(0, q / this.L - m * m); }
}
/** The expected exponent z = alpha / beta used to pick run lengths (RD has no saturation). */
export const defaultZ = (m: ModelId) => (Number.isFinite(MODELS[m].z) ? MODELS[m].z : 2);
export const runLength = (m: ModelId, L: number, cap = 60000) => (m === 'rd' ? 1500 : Math.min(cap, Math.ceil(4 * Math.pow(L, defaultZ(m)))));

// ---------------------------------------------------------------- campaigns: many runs, several sizes
export type Curve = { L: number; t: number[]; w: number[]; runs: number; tmax: number };
/** Log-spaced check times from 1 to tmax. */
export function checkTimes(tmax: number, per = 8): number[] { const out: number[] = []; for (let k = 0; ; k++) { const t = Math.pow(10, k / per); if (t >= tmax) { out.push(tmax); break; } out.push(t); } return out; }
export class Campaign {
  sizes: number[]; R: number; model: ModelId; o: Opts; si = 0; run = 0; cur: Surface | null = null; ci = 0; times: number[] = []; w2: Float64Array[] = []; acc: Float64Array[] = []; seed = 1000;
  done = false; curves: Curve[] = []; corr: { L: number; r: number[]; G: number[] }[] = []; tmaxFor: (L: number) => number; counts: number[] = [];
  constructor(model: ModelId, sizes: number[], R: number, o: Opts = {}, tmaxFor?: (L: number) => number) {
    this.model = model; this.sizes = sizes; this.R = R; this.o = o; this.tmaxFor = tmaxFor ?? ((L) => runLength(model, L));
    this.begin();
  }
  private begin() {
    const L = this.sizes[this.si], tmax = this.tmaxFor(L); this.times = checkTimes(tmax); this.w2.push(new Float64Array(this.times.length)); this.acc.push(new Float64Array(Math.floor(L / 2) + 1)); this.counts.push(0);
    this.newRun(); 
  }
  private newRun() { const L = this.sizes[this.si]; this.cur = new Surface(this.model, L, this.seed++, { ...this.o, maxTime: this.tmaxFor(L) }); this.ci = 0; }
  /** Work for about `ms` milliseconds; returns the fraction done. */
  step(ms: number): number {
    const t0 = performance.now();
    while (!this.done && performance.now() - t0 < ms) {
      const s = this.cur!, target = this.times[this.ci];
      if (s.t < target - 1e-9 && !s.full) s.advance(Math.max(0.05, Math.min(target - s.t, Math.max(1, target / 8))));
      if (s.t >= target - 1e-9 || s.full) { this.w2[this.si][this.ci] += s.width2(); this.ci++; if (this.ci >= this.times.length || s.full) { if (s.full) while (this.ci < this.times.length) { this.w2[this.si][this.ci] += s.width2(); this.ci++; } this.finishRun(s); } }
    }
    return this.progress();
  }
  private finishRun(s: Surface) {
    const L = this.sizes[this.si], G = this.acc[this.si], h = s.h; for (let r = 1; r <= L / 2; r++) { let q = 0; for (let i = 0; i < L; i++) { const d = h[(i + r) % L] - h[i]; q += d * d; } G[r] += q / L; }
    this.counts[this.si]++; this.run++;
    if (this.run >= this.R) {
      const n = this.counts[this.si], tmax = this.tmaxFor(L);
      this.curves.push({ L, t: this.times.slice(), w: Array.from(this.w2[this.si], (v) => Math.sqrt(v / n)), runs: n, tmax });
      this.corr.push({ L, r: Array.from({ length: Math.floor(L / 2) }, (_, k) => k + 1), G: Array.from({ length: Math.floor(L / 2) }, (_, k) => G[k + 1] / n) });
      this.si++; this.run = 0; if (this.si >= this.sizes.length) { this.done = true; this.cur = s; return; } this.begin();
    } else this.newRun();
  }
  progress() { if (this.done) return 1; const per = 1 / this.sizes.length, within = (this.run + (this.cur ? this.ci / this.times.length : 0)) / this.R; return Math.min(0.999, this.si * per + within * per); }
}

// ---------------------------------------------------------------- fits
/** Least-squares line y = a + b x. */
export function linfit(x: number[], y: number[]) {
  const n = x.length; if (n < 2) return { a: NaN, b: NaN, se: NaN, r2: NaN }; let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) { sx += x[i]; sy += y[i]; sxx += x[i] * x[i]; sxy += x[i] * y[i]; syy += y[i] * y[i]; }
  const d = n * sxx - sx * sx, b = (n * sxy - sx * sy) / d, a = (sy - b * sx) / n; let ss = 0; for (let i = 0; i < n; i++) ss += (y[i] - a - b * x[i]) ** 2;
  return { a, b, se: n > 2 ? Math.sqrt(ss / (n - 2) / (sxx - (sx * sx) / n)) : NaN, r2: 1 - ss / (syy - (sy * sy) / n || 1) };
}
/** Growth exponent: slope of log w against log t between tLo and tHi (default: from t = 3 until w first reaches half its saturation value when the run is long enough to saturate, otherwise to the end of the run). */
export function fitBeta(c: Curve, z = 1.5, tLo = 3, tHi?: number) {
  let hi = tHi ?? c.tmax;
  if (tHi === undefined && c.tmax >= 2 * Math.pow(c.L, z)) { const half = 0.5 * satWidth(c), k = c.w.findIndex((w) => w >= half); hi = Math.min(c.tmax, Math.max(30, k >= 0 ? c.t[k] : c.tmax)); }
  const xs: number[] = [], ys: number[] = [];
  c.t.forEach((t, i) => { if (t >= tLo && t <= hi && c.w[i] > 0) { xs.push(Math.log(t)); ys.push(Math.log(c.w[i])); } });
  const f = linfit(xs, ys); return { beta: f.b, se: f.se, a: f.a, tLo, tHi: hi, n: xs.length };
}
/** Saturation width: mean of w over the last fifth of the check times. */
export function satWidth(c: Curve) { const k = Math.max(1, Math.floor(c.t.length / 5)); let s = 0; for (let i = c.t.length - k; i < c.t.length; i++) s += c.w[i]; return s / k; }
/** Roughness exponent from the saturation widths of several sizes (log w_sat against log L). */
export function fitAlpha(cs: Curve[]) { const xs = cs.map((c) => Math.log(c.L)), ys = cs.map((c) => Math.log(satWidth(c))); const f = linfit(xs, ys); return { alpha: f.b, se: f.se, n: cs.length }; }
/** Slope of log G(r) against log r over r from rLo to rHi, which is 2 alpha for the height-difference correlation. */
export function fitCorr(r: number[], G: number[], rLo = 2, rHi = Math.max(4, Math.floor(r.length / 4))) { const xs: number[] = [], ys: number[] = []; r.forEach((v, i) => { if (v >= rLo && v <= rHi && G[i] > 0) { xs.push(Math.log(v)); ys.push(Math.log(G[i])); } }); const f = linfit(xs, ys); return { twoAlpha: f.b, alpha: f.b / 2, se: f.se / 2 }; }
/** Family-Vicsek collapse: w / L^alpha against t / L^z. */
export const collapse = (c: Curve, alpha: number, z: number) => ({ x: c.t.map((t) => t / Math.pow(c.L, z)), y: c.w.map((w) => w / Math.pow(c.L, alpha)) });

// ---------------------------------------------------------------- Tracy-Widom distributions (Fredholm determinants, Bornemann 2010)
/** Airy function Ai(x): Maclaurin series near 0, asymptotic series for |x| >= 6. */
export function airy(x: number): number {
  if (x > -6 && x < 6) {
    const c1 = 0.355028053887817239, c2 = 0.258819403792806798; let f = 1, g = x, tf = 1, tg = x; const x3 = x * x * x;
    for (let k = 1; k < 120; k++) { tf *= x3 / ((3 * k - 1) * (3 * k)); tg *= x3 / ((3 * k) * (3 * k + 1)); f += tf; g += tg; if (Math.abs(tf) + Math.abs(tg) < 1e-18 * (Math.abs(f) + Math.abs(g)) && k > 5) break; }
    return c1 * f - c2 * g;
  }
  const ax = Math.abs(x), zeta = (2 / 3) * ax * Math.sqrt(ax); const u: number[] = [1]; for (let k = 1; k < 14; k++) u.push((u[k - 1] * (6 * k - 5) * (6 * k - 3) * (6 * k - 1)) / ((2 * k - 1) * 216 * k));
  if (x > 0) { let s = 0, p = 1; for (let k = 0; k < 14; k++) { const t = u[k] * p; if (k > 0 && Math.abs(t) > Math.abs(u[k - 1] * p * zeta)) break; s += t; p /= -zeta; } return (Math.exp(-zeta) / (2 * Math.sqrt(Math.PI) * Math.pow(ax, 0.25))) * s; }
  let P = 0, Q = 0, p = 1; for (let k = 0; k < 14; k++) { const t = u[k] * p; if (k % 2 === 0) P += ((k / 2) % 2 === 0 ? 1 : -1) * t; else Q += (((k - 1) / 2) % 2 === 0 ? 1 : -1) * t; p /= zeta; }
  return (Math.cos(zeta - Math.PI / 4) * P + Math.sin(zeta - Math.PI / 4) * Q) / (Math.sqrt(Math.PI) * Math.pow(ax, 0.25));
}
function detIminus(K: Float64Array, m: number): number {
  const A = Float64Array.from(K, (v) => -v); for (let i = 0; i < m; i++) A[i * m + i] += 1; let det = 1;
  for (let c = 0; c < m; c++) { let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r * m + c]) > Math.abs(A[p * m + c])) p = r; if (A[p * m + c] === 0) return 0; if (p !== c) { for (let k = 0; k < m; k++) { const t = A[c * m + k]; A[c * m + k] = A[p * m + k]; A[p * m + k] = t; } det = -det; } det *= A[c * m + c]; for (let r = c + 1; r < m; r++) { const f = A[r * m + c] / A[c * m + c]; for (let k = c; k < m; k++) A[r * m + k] -= f * A[c * m + k]; } }
  return det;
}
const glCache = new Map<number, { x: number[]; w: number[] }>();
function gl(n: number) { let r = glCache.get(n); if (r) return r; const x: number[] = new Array(n), w: number[] = new Array(n); for (let i = 0; i < Math.ceil(n / 2); i++) { let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5)), pp = 1; for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; } pp = (n * (z * p1 - p2)) / (z * z - 1); const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-15) break; } x[i] = -z; x[n - 1 - i] = z; w[i] = w[n - 1 - i] = 2 / ((1 - z * z) * pp * pp); } r = { x, w }; glCache.set(n, r); return r; }
/** Tracy-Widom distribution function F_beta(s) for beta = 1 (GOE, flat start) or 2 (GUE, curved start). */
export function twCdf(s: number, beta: 1 | 2, m = 56): number {
  const { x: gx, w: gw } = gl(m), len = 18, nodes = gx.map((v) => s + ((v + 1) * len) / 2), wts = gw.map((v) => (v * len) / 2), K = new Float64Array(m * m);
  if (beta === 2) {
    const ai = nodes.map(airy), aip = nodes.map((x) => { const h = 1e-5; return (airy(x + h) - airy(x - h)) / (2 * h); });
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const dx = nodes[i] - nodes[j]; const k = Math.abs(dx) < 1e-9 ? aip[i] * aip[i] - nodes[i] * ai[i] * ai[i] : (ai[i] * aip[j] - aip[i] * ai[j]) / dx; K[i * m + j] = Math.sqrt(wts[i] * wts[j]) * k; }
  } else for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) K[i * m + j] = Math.sqrt(wts[i] * wts[j]) * 0.5 * airy((nodes[i] + nodes[j]) / 2);
  return detIminus(K, m);
}
/** Density of F_beta on a grid of s values (central differences of the distribution function). */
export function twPdf(s: number[], beta: 1 | 2): number[] { const h = 1e-3; return s.map((v) => (twCdf(v + h, beta) - twCdf(v - h, beta)) / (2 * h)); }
/** Moments (mean, variance, skewness, excess kurtosis) of F_beta by integrating the density; computed once and kept. */
const twMom = new Map<number, { mean: number; variance: number; skew: number; kurt: number }>();
export function twMoments(beta: 1 | 2) {
  const hit = twMom.get(beta); if (hit) return hit; const N = 720, a = -10, b = 14, hh = (b - a) / N, xs = Array.from({ length: N + 1 }, (_, i) => a + i * hh), f = twPdf(xs, beta);
  const mom = (k: number, c: number) => { let s = 0; for (let i = 0; i <= N; i++) s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * f[i] * Math.pow(xs[i] - c, k); return (s * hh) / 3; };
  const mean = mom(1, 0), variance = mom(2, mean), r = { mean, variance, skew: mom(3, mean) / Math.pow(variance, 1.5), kurt: mom(4, mean) / (variance * variance) - 3 }; twMom.set(beta, r); return r;
}
/** Sample moments of mean-height fluctuations. */
export function sampleStats(v: number[]) { const n = v.length, m = v.reduce((a, b) => a + b, 0) / n; let s2 = 0, s3 = 0, s4 = 0; for (const x of v) { const d = x - m; s2 += d * d; s3 += d * d * d; s4 += d ** 4; } s2 /= n; s3 /= n; s4 /= n; return { n, mean: m, variance: s2, skew: s3 / Math.pow(s2, 1.5), kurt: s4 / (s2 * s2) - 3 }; }
/** Heights at well separated sites of one surface (spacing about 6 t^(2/3), the width of a correlated patch), for the Tracy-Widom comparison.
 * The spatial mean over a long surface is Gaussian; the one-point height is what follows Tracy-Widom. */
export function sampleSites(s: Surface, t: number): number[] { const n = Math.max(1, Math.floor(s.L / (6 * Math.pow(t, 2 / 3)))), out: number[] = []; for (let k = 0; k < n; k++) out.push(s.h[Math.floor((k * s.L) / n)]); return out; }
/** One-point heights from R independent surfaces at time t. */
export function heightSamples(model: ModelId, L: number, t: number, R: number, o: Opts = {}, seed = 7): number[] { const out: number[] = []; for (let r = 0; r < R; r++) { const s = new Surface(model, L, seed + r, { ...o, maxTime: t }); s.advance(t); out.push(...sampleSites(s, t)); } return out; }
