// Anderson localisation: pure maths (no DOM). Tight-binding models with on-site disorder or a quasi-periodic potential,
// transfer-matrix Lyapunov exponents, exact diagonalisation (inverse participation ratio, level statistics),
// and the quantum kicked rotor (dynamical localisation). Units: hopping t = 1, hbar = 1.
import { besselJ } from './special-functions.ts';

// ---------- random numbers
export function rng(seed: number): () => number { // mulberry32
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(r: () => number): number { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

export type Dist = 'box' | 'gauss' | 'binary';
/** One on-site energy. W is the full width of the box [-W/2, W/2]; for gauss W is 12^0.5 times the standard deviation / ... see below. */
export function onsite(r: () => number, W: number, dist: Dist): number {
  if (dist === 'gauss') return gauss(r) * W / Math.sqrt(12); // same variance W^2/12 as the box
  if (dist === 'binary') return r() < 0.5 ? -W / 2 : W / 2; // W^2/4 variance
  return (r() - 0.5) * W;
}
/** Variance of the on-site energy for a given W and distribution. */
export const variance = (W: number, dist: Dist) => (dist === 'binary' ? W * W / 4 : W * W / 12);

// ---------- symmetric eigen-solvers (EISPACK tred2 / tql2 as in JAMA)
/** Eigenvalues (ascending) and, if wanted, eigenvectors (columns of the n x n array v) of a symmetric tridiagonal matrix (d diagonal, e off-diagonal length n-1). */
export function tridiagEig(d0: ArrayLike<number>, e0: ArrayLike<number>, vectors = false): { values: Float64Array; vectors?: Float64Array } {
  const n = d0.length, d = Float64Array.from(d0), e = new Float64Array(n);
  for (let i = 0; i < n - 1; i++) e[i + 1] = e0[i];
  const V = vectors ? new Float64Array(n * n) : null;
  if (V) for (let i = 0; i < n; i++) V[i * n + i] = 1;
  tql2(d, e, V, n);
  return vectors ? { values: d, vectors: V! } : { values: d };
}
/** Same for a dense symmetric matrix (row-major, destroyed copy). */
export function symEig(H: ArrayLike<number>, n: number, vectors = false): { values: Float64Array; vectors?: Float64Array } {
  const V = Float64Array.from(H), d = new Float64Array(n), e = new Float64Array(n);
  tred2(V, d, e, n);
  tql2(d, e, vectors ? V : null, n);
  return vectors ? { values: d, vectors: V } : { values: d };
}
function tred2(V: Float64Array, d: Float64Array, e: Float64Array, n: number) {
  for (let j = 0; j < n; j++) d[j] = V[(n - 1) * n + j];
  for (let i = n - 1; i > 0; i--) {
    let scale = 0, h = 0;
    for (let k = 0; k < i; k++) scale += Math.abs(d[k]);
    if (scale === 0) {
      e[i] = d[i - 1];
      for (let j = 0; j < i; j++) { d[j] = V[(i - 1) * n + j]; V[i * n + j] = 0; V[j * n + i] = 0; }
    } else {
      for (let k = 0; k < i; k++) { d[k] /= scale; h += d[k] * d[k]; }
      let f = d[i - 1], g = Math.sqrt(h); if (f > 0) g = -g;
      e[i] = scale * g; h -= f * g; d[i - 1] = f - g;
      for (let j = 0; j < i; j++) e[j] = 0;
      for (let j = 0; j < i; j++) {
        f = d[j]; V[j * n + i] = f; g = e[j] + V[j * n + j] * f;
        for (let k = j + 1; k <= i - 1; k++) { g += V[k * n + j] * d[k]; e[k] += V[k * n + j] * f; }
        e[j] = g;
      }
      f = 0;
      for (let j = 0; j < i; j++) { e[j] /= h; f += e[j] * d[j]; }
      const hh = f / (h + h);
      for (let j = 0; j < i; j++) e[j] -= hh * d[j];
      for (let j = 0; j < i; j++) {
        f = d[j]; g = e[j];
        for (let k = j; k <= i - 1; k++) V[k * n + j] -= f * e[k] + g * d[k];
        d[j] = V[(i - 1) * n + j]; V[i * n + j] = 0;
      }
    }
    d[i] = h;
  }
  for (let i = 0; i < n - 1; i++) {
    V[(n - 1) * n + i] = V[i * n + i]; V[i * n + i] = 1;
    const h = d[i + 1];
    if (h !== 0) {
      for (let k = 0; k <= i; k++) d[k] = V[k * n + i + 1] / h;
      for (let j = 0; j <= i; j++) {
        let g = 0;
        for (let k = 0; k <= i; k++) g += V[k * n + i + 1] * V[k * n + j];
        for (let k = 0; k <= i; k++) V[k * n + j] -= g * d[k];
      }
    }
    for (let k = 0; k <= i; k++) V[k * n + i + 1] = 0;
  }
  for (let j = 0; j < n; j++) { d[j] = V[(n - 1) * n + j]; V[(n - 1) * n + j] = 0; }
  V[(n - 1) * n + n - 1] = 1; e[0] = 0;
}
function tql2(d: Float64Array, e: Float64Array, V: Float64Array | null, n: number) {
  for (let i = 1; i < n; i++) e[i - 1] = e[i];
  e[n - 1] = 0;
  let f = 0, tst1 = 0; const eps = 2 ** -52;
  for (let l = 0; l < n; l++) {
    tst1 = Math.max(tst1, Math.abs(d[l]) + Math.abs(e[l]));
    let m = l; while (m < n) { if (Math.abs(e[m]) <= eps * tst1) break; m++; }
    if (m >= n) m = n - 1;
    if (m > l) {
      let iter = 0;
      do {
        iter++;
        let g = d[l], p = (d[l + 1] - g) / (2 * e[l]), r = Math.hypot(p, 1); if (p < 0) r = -r;
        d[l] = e[l] / (p + r); d[l + 1] = e[l] * (p + r);
        const dl1 = d[l + 1]; let h = g - d[l];
        for (let i = l + 2; i < n; i++) d[i] -= h;
        f += h;
        p = d[m]; let c = 1, c2 = c, c3 = c; const el1 = e[l + 1]; let s = 0, s2 = 0;
        for (let i = m - 1; i >= l; i--) {
          c3 = c2; c2 = c; s2 = s;
          g = c * e[i]; h = c * p; r = Math.hypot(p, e[i]);
          e[i + 1] = s * r; s = e[i] / r; c = p / r; p = c * d[i] - s * g;
          d[i + 1] = h + s * (c * g + s * d[i]);
          if (V) for (let k = 0; k < n; k++) { const hh = V[k * n + i + 1]; V[k * n + i + 1] = s * V[k * n + i] + c * hh; V[k * n + i] = c * V[k * n + i] - s * hh; }
        }
        p = -s * s2 * c3 * el1 * e[l] / dl1; e[l] = s * p; d[l] = c * p;
      } while (Math.abs(e[l]) > eps * tst1 && iter < 200);
    }
    d[l] += f; e[l] = 0;
  }
  // sort ascending
  for (let i = 0; i < n - 1; i++) {
    let k = i, p = d[i];
    for (let j = i + 1; j < n; j++) if (d[j] < p) { k = j; p = d[j]; }
    if (k !== i) { d[k] = d[i]; d[i] = p; if (V) for (let j = 0; j < n; j++) { const t = V[j * n + i]; V[j * n + i] = V[j * n + k]; V[j * n + k] = t; } }
  }
}

// ---------- models
export type Kind = '1d' | '2d' | '3d' | 'aa';
export type Model = { kind: Kind; L: number; W: number; dist: Dist; periodic: boolean; beta: number; phase: number };
export const GOLDEN = (Math.sqrt(5) - 1) / 2;
export const dimOf = (k: Kind) => (k === '2d' ? 2 : k === '3d' ? 3 : 1);
export const sizeOf = (m: Model) => m.L ** dimOf(m.kind);
export const MAX_SITES = 1100;

export function validate(m: Model): string {
  if (!Number.isFinite(m.W) || m.W < 0) return 'Type a disorder strength W of 0 or more.';
  const n = sizeOf(m);
  if (!Number.isInteger(m.L) || m.L < 3) return 'Use a linear size L of at least 3.';
  if (n > MAX_SITES) return `That is ${n} sites; this page diagonalises up to ${MAX_SITES} (for example L = 1100 in 1D, 33 in 2D or 10 in 3D).`;
  return '';
}

/** On-site energies of a model (the quasi-periodic cos for aa, random otherwise). */
export function potential(m: Model, r: () => number): Float64Array {
  const n = sizeOf(m), eps = new Float64Array(n);
  if (m.kind === 'aa') for (let i = 0; i < n; i++) eps[i] = m.W * Math.cos(2 * Math.PI * m.beta * i + m.phase);
  else for (let i = 0; i < n; i++) eps[i] = onsite(r, m.W, m.dist);
  return eps;
}
/** Dense Hamiltonian (hopping -t is not used: H = sum t (|i><j| + h.c.) + eps, with t = 1; the sign does not change statistics). */
export function dense(m: Model, eps: ArrayLike<number>): Float64Array {
  const d = dimOf(m.kind), L = m.L, n = sizeOf(m), H = new Float64Array(n * n);
  for (let i = 0; i < n; i++) H[i * n + i] = eps[i];
  const add = (i: number, j: number) => { if (i !== j) { H[i * n + j] = 1; H[j * n + i] = 1; } };
  for (let i = 0; i < n; i++) {
    let rem = i;
    for (let a = 0, stride = 1; a < d; a++, stride *= L) {
      const x = rem % L; rem = (rem - x) / L;
      if (x + 1 < L) add(i, i + stride); else if (m.periodic && L > 2) add(i, i - (L - 1) * stride);
    }
  }
  return H;
}

// ---------- transfer matrix (1D)
/** Lyapunov exponent gamma(E) (inverse localisation length of the amplitude) for the on-site list eps, by the transfer-matrix product with renormalisation. */
export function lyapunov(eps: ArrayLike<number>, E: number, t = 1): number {
  let a = 1, b = 0, s = 0; // (psi_n, psi_{n-1})
  const n = eps.length;
  for (let i = 0; i < n; i++) {
    const c = ((E - eps[i]) * a) / t - b;
    b = a; a = c;
    const nr = Math.hypot(a, b);
    s += Math.log(nr); a /= nr; b /= nr;
  }
  return s / n;
}
/** Weak-disorder (perturbative, Thouless 1979) Lyapunov exponent: gamma = var / (2 (4 t^2 - E^2)) for |E| < 2t. NaN outside the band. */
export function gammaWeak(E: number, W: number, dist: Dist = 'box', t = 1): number {
  const v = variance(W, dist), den = 4 * t * t - E * E;
  return den > 0 ? v / (2 * den) : NaN;
}
export type TM = { E: number[]; gamma: number[]; err: number[]; xi: number[]; weak: number[] };
/** gamma(E) averaged over several independent chains of length n. For the quasi-periodic model each chain has its own phase. */
export function transferScan(m: Model, Es: number[], n: number, chains: number, seed: number): TM {
  const out: TM = { E: Es, gamma: [], err: [], xi: [], weak: [] };
  for (const E of Es) {
    const g: number[] = [];
    for (let c = 0; c < chains; c++) {
      const r = rng(seed + 7919 * c + 13);
      const mm = { ...m, L: n, phase: m.kind === 'aa' ? 2 * Math.PI * r() : m.phase };
      g.push(lyapunov(potential(mm, r), E));
    }
    const mean = g.reduce((x, y) => x + y, 0) / chains, sd = chains > 1 ? Math.sqrt(g.reduce((x, y) => x + (y - mean) ** 2, 0) / (chains - 1) / chains) : 0;
    out.gamma.push(mean); out.err.push(sd); out.xi.push(mean > 0 ? 1 / mean : Infinity); out.weak.push(m.kind === 'aa' ? NaN : gammaWeak(E, m.W, m.dist));
  }
  return out;
}
/** Aubry-Andre (1980): for H = hop + V cos(2 pi beta n) the Lyapunov exponent is max(0, ln(V/2)) at every energy of the spectrum. */
export const aaGamma = (V: number, t = 1) => Math.max(0, Math.log(Math.abs(V) / (2 * t)));

// ---------- exact diagonalisation
export type EDResult = {
  n: number; nreal: number; E: number[];
  ipr: number[]; // inverse participation ratio per state, same order as E
  binE: number[]; binPR: number[]; // mean participation ratio / N in energy bins
  r: { mean: number; err: number; count: number; hist: number[]; centres: number[] };
  iprMid: number; // mean IPR for states with |E - centre| inside the middle window
  state: { E: number; psi2: Float64Array; L: number; dim: number } | null;
  xiIpr: number | null;
};
const RMAX = 5;
/** Ratio r_n = min(s_n, s_n+1)/max(...) for sorted levels, using levels with index in [lo, hi). */
export function gapRatios(sorted: ArrayLike<number>, lo = 0, hi = sorted.length): number[] {
  const out: number[] = [];
  for (let i = Math.max(lo, 1); i < Math.min(hi, sorted.length - 1); i++) {
    const a = sorted[i] - sorted[i - 1], b = sorted[i + 1] - sorted[i];
    const mx = Math.max(a, b);
    if (mx > 0) out.push(Math.min(a, b) / mx);
  }
  return out;
}
/** Predictions: <r> for Poisson, GOE (Atas et al. 2013 numerical value), GUE. */
export const R_POISSON = 2 * Math.LN2 - 1, R_GOE = 0.5307, R_GUE = 0.5996;
/** Wigner-like surmise for the ratio distribution, P(r) = (1/Z) (r + r^2)^beta / (1 + r + r^2)^(1 + 3 beta / 2) on 0 < r < 1 (Atas et al. 2013). */
export function ratioSurmise(r: number, beta: 1 | 2 | 4): number {
  const Z = beta === 1 ? 8 / 27 : beta === 2 ? 4 * Math.PI / (81 * Math.sqrt(3)) : 4 * Math.PI / (729 * Math.sqrt(3));
  return (2 / Z) * ((r + r * r) ** beta) / ((1 + r + r * r) ** (1 + 1.5 * beta)); // folded onto 0 < r < 1
}
export const ratioPoisson = (r: number) => 2 / ((1 + r) ** 2);

export function analyse(m: Model, nreal: number, seed: number, opts: { vectors?: boolean; onProgress?: (i: number) => void } = {}): EDResult {
  const bad = validate(m); if (bad) throw new Error(bad);
  const n = sizeOf(m), want = opts.vectors !== false;
  const R = rng(seed), E: number[] = [], ipr: number[] = [], rs: number[] = [], perReal: number[] = [];
  let state: EDResult['state'] = null, bestDist = Infinity, midSum = 0, midCnt = 0;
  for (let k = 0; k < nreal; k++) {
    const eps = potential(m.kind === 'aa' ? { ...m, phase: m.phase + (k === 0 ? 0 : 2 * Math.PI * R()) } : m, R);
    let res: { values: Float64Array; vectors?: Float64Array };
    if (m.kind === 'aa' || m.kind === '1d') {
      if (m.periodic) res = symEig(dense(m, eps), n, want);
      else res = tridiagEig(eps, new Float64Array(n - 1).fill(1), want);
    } else res = symEig(dense(m, eps), n, want);
    const v = res.values, V = res.vectors;
    for (let i = 0; i < n; i++) E.push(v[i]);
    const rr = gapRatios(v, Math.floor(n * 0.25), Math.ceil(n * 0.75)); // middle half of the band: roughly constant density
    rs.push(...rr); if (rr.length) perReal.push(rr.reduce((a, b) => a + b, 0) / rr.length);
    if (V) {
      for (let j = 0; j < n; j++) {
        let s = 0; for (let i = 0; i < n; i++) { const x = V[i * n + j]; s += x * x * x * x; }
        ipr.push(s);
        if (j >= Math.floor(n * 0.4) && j < Math.ceil(n * 0.6)) { midSum += s; midCnt++; }
      }
      // the state closest to the centre of the spectrum, from the first realisation
      if (k === 0) {
        let jb = 0; for (let j = 0; j < n; j++) if (Math.abs(v[j]) < Math.abs(v[jb])) jb = j;
        const psi2 = new Float64Array(n); for (let i = 0; i < n; i++) psi2[i] = V[i * n + jb] ** 2;
        state = { E: v[jb], psi2, L: m.L, dim: dimOf(m.kind) }; bestDist = Math.abs(v[jb]);
      }
    }
    opts.onProgress?.(k + 1);
  }
  void bestDist;
  // energy bins
  const nb = 24, lo = Math.min(...E), hi = Math.max(...E), binE: number[] = [], binPR: number[] = [], cnt: number[] = new Array(nb).fill(0), sum: number[] = new Array(nb).fill(0);
  if (ipr.length) { for (let i = 0; i < E.length; i++) { const b = Math.min(nb - 1, Math.floor(((E[i] - lo) / (hi - lo || 1)) * nb)); cnt[b]++; sum[b] += 1 / (ipr[i] * n); } for (let b = 0; b < nb; b++) if (cnt[b] > 2) { binE.push(lo + ((b + 0.5) / nb) * (hi - lo)); binPR.push(sum[b] / cnt[b]); } }
  // ratio statistics
  const mean = rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : NaN;
  const sd = perReal.length > 1 ? Math.sqrt(perReal.reduce((a, b) => a + (b - perReal.reduce((x, y) => x + y, 0) / perReal.length) ** 2, 0) / (perReal.length - 1) / perReal.length) : (rs.length > 2 ? Math.sqrt(rs.reduce((a, b) => a + (b - mean) ** 2, 0) / (rs.length - 1) / rs.length) : NaN);
  const nh = 20, hist = new Array(nh).fill(0), centres: number[] = [];
  for (let i = 0; i < nh; i++) centres.push((i + 0.5) / nh);
  for (const x of rs) hist[Math.min(nh - 1, Math.floor(x * nh))]++;
  const hs = rs.length ? hist.map((c) => (c / rs.length) * nh) : hist; // density on [0,1]
  const iprMid = midCnt ? midSum / midCnt : NaN;
  return { n, nreal, E, ipr, binE, binPR, r: { mean, err: sd, count: rs.length, hist: hs, centres }, iprMid, state, xiIpr: m.kind === '1d' || m.kind === 'aa' ? (Number.isFinite(iprMid) ? 1 / (2 * iprMid) : null) : null };
}

/** Mean ratio <r> over nreal samples (eigenvalues only, so it is fast): used for the disorder scan. */
export function meanRatio(m: Model, nreal: number, seed: number): { mean: number; err: number } {
  const n = sizeOf(m), R = rng(seed), per: number[] = [];
  for (let k = 0; k < nreal; k++) {
    const eps = potential(m, R);
    const v = m.kind === '1d' && !m.periodic ? tridiagEig(eps, new Float64Array(n - 1).fill(1)).values : symEig(dense(m, eps), n).values;
    const rr = gapRatios(v, Math.floor(n * 0.25), Math.ceil(n * 0.75)); if (rr.length) per.push(rr.reduce((a, b) => a + b, 0) / rr.length);
  }
  const mean = per.reduce((a, b) => a + b, 0) / (per.length || 1);
  const err = per.length > 1 ? Math.sqrt(per.reduce((a, b) => a + (b - mean) ** 2, 0) / (per.length - 1) / per.length) : NaN;
  return { mean, err };
}
/** Known critical disorder (box distribution, t = 1) of the 3D Anderson model: W_c = 16.54 (Slevin and Ohtsuki 2018 ... 16.543). */
export const W_C_3D = 16.54;

// ---------- quantum kicked rotor
export type Rotor = { t: number[]; m2: number[]; classical: number[]; n: number[]; p: Float64Array; xi: number | null; saturated: boolean; m2sat: number; kEff: number; band: number; nmax: number };
/**
 * H = p^2/2 + K cos(theta) sum_t delta(t - tau) with hbar_eff = h (momentum p = h n). One period: kick, then free rotation
 * psi_n -> exp(-i h n^2 / 2) sum_m (-i)^(n-m) J_(n-m)(K/h) psi_m. Starts in n = 0 and records <n^2>.
 */
export function kickedRotor(K: number, h: number, kicks: number, nmax = 0): Rotor {
  if (!(K >= 0) || !(h > 0)) throw new Error('K must be 0 or more and the effective h above 0.');
  const k = K / h, N = nmax > 0 ? nmax : Math.max(60, Math.ceil(Math.min(2000, 4 * k * k / 2 + 60 + 2 * Math.sqrt(kicks) * (k + 1))));
  if (N > 2500) throw new Error('This needs too many momentum states; lower K, raise h, or use fewer kicks.');
  const band = Math.min(2 * N, Math.ceil(k + 12 + 2 * Math.cbrt(Math.max(k, 1)) * 3));
  const Jb = new Float64Array(band + 1); for (let m = 0; m <= band; m++) Jb[m] = besselJ(m, k);
  const size = 2 * N + 1, re = new Float64Array(size), im = new Float64Array(size), tr = new Float64Array(size), ti = new Float64Array(size);
  re[N] = 1;
  // coefficient c_d = (-i)^d J_d(k); J_-d = (-1)^d J_d
  const cr = new Float64Array(2 * band + 1), ci = new Float64Array(2 * band + 1);
  for (let d = -band; d <= band; d++) {
    const ad = Math.abs(d), j = (d < 0 && ad % 2 === 1 ? -1 : 1) * Jb[ad], ph = ((d % 4) + 4) % 4; // (-i)^d
    const [a, b] = ph === 0 ? [1, 0] : ph === 1 ? [0, -1] : ph === 2 ? [-1, 0] : [0, 1];
    cr[d + band] = a * j; ci[d + band] = b * j;
  }
  const fr = new Float64Array(size), fi = new Float64Array(size);
  for (let i = 0; i < size; i++) { const n = i - N, ph = -(h * n * n) / 2; fr[i] = Math.cos(ph); fi[i] = Math.sin(ph); }
  const t: number[] = [0], m2: number[] = [0], classical: number[] = [0];
  const D = K * K / (2 * h * h); // classical (uncorrelated-kick) diffusion of <n^2> per kick
  for (let step = 1; step <= kicks; step++) {
    tr.fill(0); ti.fill(0);
    for (let i = 0; i < size; i++) {
      const a = re[i], b = im[i]; if (a === 0 && b === 0) continue;
      const lo = Math.max(0, i - band), hi = Math.min(size - 1, i + band);
      for (let j = lo; j <= hi; j++) { const idx = j - i + band; tr[j] += cr[idx] * a - ci[idx] * b; ti[j] += cr[idx] * b + ci[idx] * a; }
    }
    let s = 0;
    for (let i = 0; i < size; i++) { const a = tr[i] * fr[i] - ti[i] * fi[i], b = tr[i] * fi[i] + ti[i] * fr[i]; re[i] = a; im[i] = b; const n = i - N; s += n * n * (a * a + b * b); }
    t.push(step); m2.push(s); classical.push(D * step);
  }
  const p = new Float64Array(size); let norm = 0; for (let i = 0; i < size; i++) { p[i] = re[i] * re[i] + im[i] * im[i]; norm += p[i]; }
  // localisation length from <n^2> = xi^2 / 2 for a profile exp(-2|n|/xi), using the average over the last fifth of the kicks (<n^2> fluctuates from kick to kick); saturated if that average is within 25% of the one over the fifth before it
  const i0 = Math.max(1, Math.floor(kicks * 0.8)); let tail = 0; for (let i = i0; i <= kicks; i++) tail += m2[i]; tail /= (kicks - i0 + 1);
  let prev = 0; const j0 = Math.max(1, Math.floor(kicks * 0.6)); for (let i = j0; i < i0; i++) prev += m2[i]; prev /= Math.max(1, i0 - j0);
  const saturated = kicks >= 10 && tail <= 1.25 * prev;
  const xi: number | null = kicks >= 5 ? Math.sqrt(2 * tail) : null;
  return { t, m2, classical, n: Array.from({ length: size }, (_, i) => i - N), p: p.map((x) => x / (norm || 1)), xi, saturated, m2sat: m2[m2.length - 1], kEff: k, band, nmax: N };
}
