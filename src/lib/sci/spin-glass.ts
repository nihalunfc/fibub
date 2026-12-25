// Spin glass simulations: Sherrington-Kirkpatrick (SK) and Edwards-Anderson (EA) models with Gaussian or +-J couplings,
// parallel tempering with two replicas per temperature for the overlap q, and the replica-symmetric / de Almeida-Thouless theory of the SK model.
// Hamiltonian: H = -sum_{i<j} J_ij s_i s_j - h sum_i s_i, J_ij of variance 1/N (SK) or 1 (EA, nearest neighbours on an L^d periodic lattice).
import { makeRng } from './lattice-monte-carlo.ts';

export type Kind = 'sk-gauss' | 'sk-pm' | 'ea2-pm' | 'ea2-gauss' | 'ea3-pm' | 'ea3-gauss';
export const KINDS: { id: Kind; name: string; dim: number; gauss: boolean; size: string }[] = [
  { id: 'sk-gauss', name: 'Sherrington-Kirkpatrick, Gaussian couplings', dim: 0, gauss: true, size: 'Number of spins N' },
  { id: 'sk-pm', name: 'Sherrington-Kirkpatrick, ±J couplings', dim: 0, gauss: false, size: 'Number of spins N' },
  { id: 'ea2-pm', name: 'Edwards-Anderson 2D square, ±J', dim: 2, gauss: false, size: 'Side L (N = L²)' },
  { id: 'ea2-gauss', name: 'Edwards-Anderson 2D square, Gaussian', dim: 2, gauss: true, size: 'Side L (N = L²)' },
  { id: 'ea3-pm', name: 'Edwards-Anderson 3D cubic, ±J', dim: 3, gauss: false, size: 'Side L (N = L³)' },
  { id: 'ea3-gauss', name: 'Edwards-Anderson 3D cubic, Gaussian', dim: 3, gauss: true, size: 'Side L (N = L³)' },
];
export const kindInfo = (k: Kind) => KINDS.find((x) => x.id === k)!;
export const nSpins = (k: Kind, size: number) => { const d = kindInfo(k).dim; return d === 0 ? size : size ** d; };
export const MAXN = 512;

export function validate(k: Kind, size: number): string {
  const d = kindInfo(k).dim;
  if (!Number.isInteger(size)) return 'The size must be a whole number.';
  if (d === 0 && (size < 4 || size > 256)) return 'For the SK model use 4 to 256 spins.';
  if (d > 0 && (size < 3 || nSpins(k, size) > MAXN)) return `For the ${d}D model use a side of at least 3 and at most ${Math.floor(MAXN ** (1 / d))} (N up to ${MAXN}).`;
  return '';
}

export function gauss(u: () => number): number { let a = 0; while (a === 0) a = u(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * u()); }

export type Sample = { N: number; z: number; nbr: Int32Array; J: Float64Array; bi: Int32Array; bj: Int32Array; bJ: Float64Array; nb: number };
export function makeSample(kind: Kind, size: number, u: () => number): Sample {
  const info = kindInfo(kind), N = nSpins(kind, size), pairs: [number, number][] = [];
  if (info.dim === 0) { for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) pairs.push([i, j]); }
  else {
    const L = size;
    for (let i = 0; i < N; i++) {
      const x = i % L, y = Math.floor(i / L) % L, zz = Math.floor(i / (L * L));
      const idx = (a: number, b: number, c: number) => ((a + L) % L) + L * (((b + L) % L) + L * ((c + L) % L));
      pairs.push([i, idx(x + 1, y, zz)], [i, idx(x, y + 1, zz)]);
      if (info.dim === 3) pairs.push([i, idx(x, y, zz + 1)]);
    }
  }
  const nb = pairs.length, bi = new Int32Array(nb), bj = new Int32Array(nb), bJ = new Float64Array(nb), scale = info.dim === 0 ? 1 / Math.sqrt(N) : 1;
  const deg = new Int32Array(N);
  for (let b = 0; b < nb; b++) { bi[b] = pairs[b][0]; bj[b] = pairs[b][1]; bJ[b] = (info.gauss ? gauss(u) : u() < 0.5 ? -1 : 1) * scale; deg[bi[b]]++; deg[bj[b]]++; }
  const z = Math.max(...deg), nbr = new Int32Array(N * z).fill(-1), J = new Float64Array(N * z), fill = new Int32Array(N);
  for (let b = 0; b < nb; b++) { const i = bi[b], j = bj[b]; nbr[i * z + fill[i]] = j; J[i * z + fill[i]++] = bJ[b]; nbr[j * z + fill[j]] = i; J[j * z + fill[j]++] = bJ[b]; }
  return { N, z, nbr, J, bi, bj, bJ, nb };
}

export function energy(S: Sample, s: ArrayLike<number>, h = 0): number {
  let e = 0; for (let b = 0; b < S.nb; b++) e -= S.bJ[b] * s[S.bi[b]] * s[S.bj[b]];
  if (h) for (let i = 0; i < S.N; i++) e -= h * s[i];
  return e;
}

class Replica {
  S: Sample; h: number; s: Int8Array; f: Float64Array;
  constructor(S: Sample, h: number) { this.S = S; this.h = h; this.s = new Int8Array(S.N); this.f = new Float64Array(S.N); }
  randomise(u: () => number) { for (let i = 0; i < this.S.N; i++) this.s[i] = u() < 0.5 ? -1 : 1; this.fields(); }
  fields() { const { S, s, f, h } = this; for (let i = 0; i < S.N; i++) { let a = h; for (let k = i * S.z; k < (i + 1) * S.z; k++) { const j = S.nbr[k]; if (j >= 0) a += S.J[k] * s[j]; } f[i] = a; } }
  energy() { const { S, s, f, h } = this; let e = 0, m = 0; for (let i = 0; i < S.N; i++) { e -= 0.5 * s[i] * f[i]; m += s[i]; } return e - 0.5 * h * m; }
  sweep(beta: number, u: () => number) {
    const { S, s, f } = this, z = S.z;
    for (let i = 0; i < S.N; i++) {
      const dE = 2 * s[i] * f[i];
      if (dE <= 0 || u() < Math.exp(-beta * dE)) {
        s[i] = -s[i]; const si = s[i];
        for (let k = i * z; k < (i + 1) * z; k++) { const j = S.nbr[k]; if (j >= 0) f[j] += 2 * S.J[k] * si; }
      }
    }
  }
}

export type PTOptions = { temps: number[]; h: number; equil: number; meas: number; nbins: number; seed: number; links?: boolean; sk?: boolean };
export type SampleResult = { e: Float64Array; aq: Float64Array; q2: Float64Array; q4: Float64Array; ql: Float64Array; hist: Float64Array[]; emin: number; swap: Float64Array; roundTrips: number };
/** Parallel tempering of two independent copies on one disorder sample; q is the overlap between the two copies at the same temperature. */
export function runSample(S: Sample, o: PTOptions, u: () => number): SampleResult {
  const R = o.temps.length, betas = o.temps.map((t) => 1 / t), nb = o.nbins, N = S.N;
  const reps = [0, 1].map(() => Array.from({ length: R }, () => { const r = new Replica(S, o.h); r.randomise(u); return r; }));
  const at = [0, 1].map(() => Array.from({ length: R }, (_, t) => t)); // at[c][t] = replica index at temperature t
  const res: SampleResult = { e: new Float64Array(R), aq: new Float64Array(R), q2: new Float64Array(R), q4: new Float64Array(R), ql: new Float64Array(R), hist: Array.from({ length: R }, () => new Float64Array(nb)), emin: Infinity, swap: new Float64Array(Math.max(R - 1, 0)), roundTrips: 0 };
  const tried = new Float64Array(Math.max(R - 1, 0)), acc = new Float64Array(Math.max(R - 1, 0)), E = [new Float64Array(R), new Float64Array(R)];
  const dir = [0, 1].map(() => new Int8Array(R)); // for round trip counting: 1 = last visited hot end, -1 = cold end
  const total = o.equil + o.meas; let nm = 0;
  for (let it = 0; it < total; it++) {
    for (let c = 0; c < 2; c++) for (let t = 0; t < R; t++) reps[c][at[c][t]].sweep(betas[t], u);
    for (let c = 0; c < 2; c++) {
      for (let t = 0; t < R; t++) E[c][t] = reps[c][at[c][t]].energy();
      for (let t = (it & 1); t + 1 < R; t += 2) {
        tried[t]++; const d = (betas[t] - betas[t + 1]) * (E[c][t] - E[c][t + 1]);
        if (d >= 0 || u() < Math.exp(d)) { const a = at[c][t]; at[c][t] = at[c][t + 1]; at[c][t + 1] = a; const e = E[c][t]; E[c][t] = E[c][t + 1]; E[c][t + 1] = e; acc[t]++; }
      }
      for (let t = 0; t < R; t++) if (E[c][t] < res.emin) res.emin = E[c][t];
      // round trips (first copy only): replica at the cold end that was last at the hot end completes a trip
      if (c === 0 && R > 1) { const cold = at[0][0], hot = at[0][R - 1]; if (dir[0][hot] !== 1) dir[0][hot] = 1; if (dir[0][cold] === 1) { dir[0][cold] = -1; res.roundTrips++; } else if (dir[0][cold] === 0) dir[0][cold] = -1; }
    }
    if (it >= o.equil) {
      nm++;
      for (let t = 0; t < R; t++) {
        const A = reps[0][at[0][t]], B = reps[1][at[1][t]]; let sq = 0;
        for (let i = 0; i < N; i++) sq += A.s[i] * B.s[i];
        const q = sq / N; res.e[t] += 0.5 * (E[0][t] + E[1][t]) / N; res.aq[t] += Math.abs(q); res.q2[t] += q * q; res.q4[t] += q * q * q * q;
        if (o.links) { if (o.sk) res.ql[t] += (N * q * q - 1) / (N - 1); else { let ql = 0; for (let b = 0; b < S.nb; b++) ql += A.s[S.bi[b]] * A.s[S.bj[b]] * B.s[S.bi[b]] * B.s[S.bj[b]]; res.ql[t] += ql / S.nb; } }
        let bin = Math.floor(((q + 1) / 2) * nb); if (bin >= nb) bin = nb - 1; res.hist[t][bin]++;
      }
    }
  }
  for (let t = 0; t < R; t++) { res.e[t] /= nm; res.aq[t] /= nm; res.q2[t] /= nm; res.q4[t] /= nm; res.ql[t] /= nm; for (let b = 0; b < nb; b++) res.hist[t][b] /= nm; }
  for (let t = 0; t + 1 < R; t++) res.swap[t] = tried[t] ? acc[t] / tried[t] : 0;
  res.emin /= N;
  return res;
}

export type Agg = { T: number; e: Est; aq: Est; q2: Est; q4: Est; g: Est; chi: Est; ql: Est; eLink: number; P: Float64Array };
export type Est = { v: number; err: number };
const mean = (a: ArrayLike<number>) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : NaN; };
const sem = (a: ArrayLike<number>) => { const n = a.length; if (n < 2) return NaN; const m = mean(a); let s = 0; for (let i = 0; i < n; i++) s += (a[i] - m) ** 2; return Math.sqrt(s / (n - 1) / n); };
/** Disorder averages with errors (the spread between samples) and a jackknife error for the Binder ratio. */
export function aggregate(results: SampleResult[], temps: number[], N: number, kind: Kind): Agg[] {
  const n = results.length, info = kindInfo(kind), nbins = results[0].hist[0].length;
  return temps.map((T, t) => {
    const col = (k: 'e' | 'aq' | 'q2' | 'q4' | 'ql') => results.map((r) => r[k][t]);
    const e = col('e'), aq = col('aq'), q2 = col('q2'), q4 = col('q4'), ql = col('ql');
    const gOf = (a2: number, a4: number) => 0.5 * (3 - a4 / (a2 * a2));
    const g0 = gOf(mean(q2), mean(q4)); const jk: number[] = [];
    if (n > 2) { const S2 = q2.reduce((a, b) => a + b, 0), S4 = q4.reduce((a, b) => a + b, 0); for (let i = 0; i < n; i++) jk.push(gOf((S2 - q2[i]) / (n - 1), (S4 - q4[i]) / (n - 1))); }
    const gErr = n > 2 ? Math.sqrt(((n - 1) / n) * jk.reduce((a, b) => a + (b - mean(jk)) ** 2, 0)) : NaN;
    const P = new Float64Array(nbins); for (const r of results) for (let b = 0; b < nbins; b++) P[b] += r.hist[t][b] / n / (2 / nbins);
    const nbonds = results[0] ? (info.dim === 0 ? (N * (N - 1)) / 2 : info.dim * N) : 1, mQl = mean(ql);
    // Gaussian couplings of variance s2: energy per bond = -beta s2 (1 - [q_l]); s2 = 1/N (SK) or 1 (EA). Total per spin = nbonds/N times that.
    const s2 = info.dim === 0 ? 1 / N : 1, eLink = info.gauss ? -(1 / T) * s2 * (1 - mQl) * (nbonds / N) : NaN;
    return { T, e: { v: mean(e), err: sem(e) }, aq: { v: mean(aq), err: sem(aq) }, q2: { v: mean(q2), err: sem(q2) }, q4: { v: mean(q4), err: sem(q4) }, g: { v: g0, err: gErr }, chi: { v: N * mean(q2), err: N * sem(q2) }, ql: { v: mQl, err: sem(ql) }, eLink, P };
  });
}

export const geometricTemps = (lo: number, hi: number, n: number) => (n <= 1 ? [lo] : Array.from({ length: n }, (_, i) => lo * (hi / lo) ** (i / (n - 1))));

/** Least-squares line y = a + b x with its covariance-based errors (equal weights). */
export function fitLine(x: number[], y: number[]): { a: number; b: number; ea: number; eb: number } | null {
  const n = x.length; if (n < 2) return null;
  const mx = mean(x), my = mean(y); let sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); }
  if (sxx === 0) return null; const b = sxy / sxx, a = my - b * mx; let r = 0; for (let i = 0; i < n; i++) r += (y[i] - a - b * x[i]) ** 2;
  const s2 = n > 2 ? r / (n - 2) : NaN; return { a, b, ea: Math.sqrt(s2 * (1 / n + (mx * mx) / sxx)), eb: Math.sqrt(s2 / sxx) };
}

// ------------------------------------------------------------ exact results for tiny systems (checks)
/** Exact ground-state energy per spin by enumerating all 2^N states in Gray-code order (N <= 24). */
export function exactGround(S: Sample, h = 0): number {
  const N = S.N; if (N > 24) return NaN;
  const r = new Replica(S, h); r.s.fill(-1); r.fields(); let e = r.energy(), best = e;
  const total = 2 ** N;
  for (let g = 1; g < total; g++) {
    let i = 0, x = g; while ((x & 1) === 0) { x >>= 1; i++; }
    // flipping spin i changes the energy by 2 s_i f_i
    e += 2 * r.s[i] * r.f[i]; r.s[i] = -r.s[i]; const si = r.s[i]; for (let k = i * S.z; k < (i + 1) * S.z; k++) { const j = S.nbr[k]; if (j >= 0) r.f[j] += 2 * S.J[k] * si; }
    if (e < best) best = e;
  }
  return best / N;
}
/** Exact thermal energy per spin and replica-overlap second moment <q^2> = (1/N^2) sum_ij <s_i s_j>^2 for tiny systems (N <= 16). */
export function exactThermal(S: Sample, T: number, h = 0): { e: number; q2: number } {
  const N = S.N; if (N > 16) return { e: NaN, q2: NaN };
  const s = new Int8Array(N); let Z = 0, Es = 0; const C = new Float64Array(N * N);
  const beta = 1 / T; let e0 = Infinity; const all: { e: number; st: number }[] = [];
  for (let st = 0; st < 2 ** N; st++) { for (let i = 0; i < N; i++) s[i] = (st >> i) & 1 ? 1 : -1; const e = energy(S, s, h); all.push({ e, st }); if (e < e0) e0 = e; }
  for (const { e, st } of all) {
    const w = Math.exp(-beta * (e - e0)); Z += w; Es += w * e;
    for (let i = 0; i < N; i++) s[i] = (st >> i) & 1 ? 1 : -1;
    for (let i = 0; i < N; i++) { for (let j = 0; j < N; j++) C[i * N + j] += w * s[i] * s[j]; }
  }
  let q2 = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const c = C[i * N + j] / Z; q2 += c * c; }
  return { e: Es / Z / N, q2: q2 / (N * N) };
}

// ------------------------------------------------------------ SK theory (replica symmetric, de Almeida-Thouless)
const ZN = 4001, ZMAX = 9;
const zs = Array.from({ length: ZN }, (_, i) => -ZMAX + (2 * ZMAX * i) / (ZN - 1)), zw = zs.map((z) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI) * ((2 * ZMAX) / (ZN - 1)));
export const gaussAvg = (f: (z: number) => number) => { let s = 0; for (let i = 0; i < ZN; i++) s += zw[i] * f(zs[i]); return s; };
/** Replica-symmetric Edwards-Anderson order parameter q of the SK model at temperature T and field h (units of J). */
export function rsQ(T: number, h = 0): number {
  const b = 1 / T; let q = h > 0 || T < 1 ? 0.9 : 0;
  for (let it = 0; it < 4000; it++) { const qn = gaussAvg((z) => Math.tanh(b * (Math.sqrt(q) * z + h)) ** 2); if (Math.abs(qn - q) < 1e-13) return qn; q = qn; }
  return q;
}
/** AT stability eigenvalue 1 - beta^2 <sech^4>; negative means replica symmetry is unstable (spin-glass phase). */
export function atLambda(T: number, h: number): number { const b = 1 / T, q = rsQ(T, h); return 1 - b * b * gaussAvg((z) => 1 / Math.cosh(b * (Math.sqrt(q) * z + h)) ** 4); }
/** Field h_AT(T) on the de Almeida-Thouless line (0 at T = 1); NaN for T >= 1. */
export function atField(T: number): number {
  if (!(T < 1)) return 0;
  let lo = 0, hi = 8; if (atLambda(T, hi) < 0) return NaN;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (atLambda(T, m) < 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/** Energy per spin of the SK model at h = 0 in the replica-symmetric theory, e = -(beta/2)(1 - q^2). */
export const rsEnergy = (T: number) => { const q = rsQ(T, 0); return -(1 / (2 * T)) * (1 - q * q); };
/** Parisi value of the SK ground-state energy per spin and the replica-symmetric one, -sqrt(2/pi). */
export const E0_PARISI = -0.7631667265; // Boettcher (2010), J. Stat. Mech. P07012, arXiv:0906.1292 (value from Parisi theory)
export const E0_RS = -Math.sqrt(2 / Math.PI);
