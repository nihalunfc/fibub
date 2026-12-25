// Central limit theorem, no DOM. A parent distribution, repeated samples of size n, and the distribution of the sample mean (or sum).
// Berry-Esseen: sup |F_n(x) - Phi(x)| <= C rho / (sigma^3 sqrt(n)) with C = 0.4748 (Shevtsova 2011). Checked in tests/eqviz2/central-limit.mjs.
import { rng, normCdf, normPpf } from './distributions.ts';

export const BE_C = 0.4748;
export type Parent = {
  id: string; name: string; why: string; broken?: boolean;
  mean: number; sd: number; skew: number; rho: number; // sd = Infinity when the variance is infinite; mean = NaN when undefined; rho = Infinity without a third moment
  step: number; origin: number; // lattice of a discrete parent (0 for continuous)
  draw: (u: () => number) => number;
  pdf?: (x: number) => number; // density of the parent, if smooth
  cauchy?: boolean; alpha?: number;
};
const normal = (u: () => number) => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
const SQ2PI = Math.sqrt(2 * Math.PI);
const phi = (x: number, m: number, s: number) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * SQ2PI);

/** Simpson's rule on [a, b] with n (even) steps. */
export function simpson(f: (x: number) => number, a: number, b: number, n = 4000): number {
  const h = (b - a) / n; let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

/** Numbers separated by anything: returns the values and how many words were skipped. */
export function parseList(text: string): { values: number[]; skipped: number } {
  const values: number[] = []; let skipped = 0;
  for (const w of text.split(/[\s,;]+/)) { if (!w) continue; const v = Number(w); if (Number.isFinite(v)) values.push(v); else skipped++; }
  return { values, skipped };
}
const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b > 1e-9) { [a, b] = [b, a % b]; } return a; };
/** Biggest step h with every value = v0 + k h (up to three decimals), or 0 when the values are not on a lattice. */
export function latticeStep(v: number[]): number {
  if (v.length < 2) return 0; const S = 1000; const r = v.map((x) => Math.round((x - v[0]) * S)); if (r.some((x, i) => Math.abs(x - (v[i] - v[0]) * S) > 1e-6)) return 0;
  let g = 0; for (const x of r) g = gcd(g, x); return g > 0 ? g / S : 0;
}
/** Parent made of a list of equally likely values (a die, a coin, or your own list). */
export function listParent(id: string, name: string, why: string, v: number[], broken = false): Parent {
  const N = v.length, mean = v.reduce((p, q) => p + q, 0) / N; let m2 = 0, m3 = 0, a3 = 0;
  for (const x of v) { const d = x - mean; m2 += d * d; m3 += d ** 3; a3 += Math.abs(d) ** 3; }
  m2 /= N; m3 /= N; a3 /= N; const sd = Math.sqrt(m2);
  return { id, name, why, broken, mean, sd, skew: sd > 0 ? m3 / sd ** 3 : 0, rho: a3, step: latticeStep(v), origin: Math.min(...v), draw: (u) => v[Math.floor(u() * N)] };
}
function mixture(ws: number[], ms: number[], ss: number[]): { mean: number; sd: number; skew: number; rho: number; pdf: (x: number) => number } {
  const mean = ws.reduce((p, w, i) => p + w * ms[i], 0);
  let m2 = 0, m3 = 0; // central moments of a normal mixture: E(X-m)^2, E(X-m)^3
  ws.forEach((w, i) => { const d = ms[i] - mean, s2 = ss[i] ** 2; m2 += w * (s2 + d * d); m3 += w * (d ** 3 + 3 * d * s2); });
  const pdf = (x: number) => ws.reduce((p, w, i) => p + w * phi(x, ms[i], ss[i]), 0), sd = Math.sqrt(m2);
  return { mean, sd, skew: m3 / sd ** 3, rho: simpson((x) => Math.abs(x - mean) ** 3 * pdf(x), mean - 12 * sd, mean + 12 * sd, 6000), pdf };
}

export type ParentId = 'uniform' | 'exp' | 'die' | 'coin' | 'lognormal' | 'bimodal' | 'custom' | 'cauchy' | 'pareto';
export const PARENT_IDS: ParentId[] = ['uniform', 'exp', 'die', 'coin', 'lognormal', 'bimodal', 'custom', 'cauchy', 'pareto'];
const LN_S = 0.75;
/** Build a parent. alpha is the Pareto tail index; list the typed values of the custom parent. */
export function makeParent(id: ParentId, o: { alpha?: number; list?: number[] } = {}): Parent | { error: string } {
  switch (id) {
    case 'uniform': return { id, name: 'Uniform 0 to 1', why: 'Flat: every value in 0 to 1 equally likely. It has no peak at all, yet the means pile up in a bell by n = 5 or so.', mean: 0.5, sd: Math.sqrt(1 / 12), skew: 0, rho: 1 / 32, step: 0, origin: 0, draw: (u) => u(), pdf: (x) => (x >= 0 && x <= 1 ? 1 : 0) };
    case 'exp': return { id, name: 'Exponential (mean 1)', why: 'Waiting times: lots of short ones and a long tail to the right (skewness 2). It needs about n = 30 before the means look symmetric.', mean: 1, sd: 1, skew: 2, rho: 12 / Math.E - 2, step: 0, origin: 0, draw: (u) => -Math.log(u()), pdf: (x) => (x >= 0 ? Math.exp(-x) : 0) };
    case 'die': return listParent(id, 'Fair die (1 to 6)', 'Six equally likely whole numbers. Sums of dice are the classic way to see the bell appear: two dice make a triangle, ten make a bell.', [1, 2, 3, 4, 5, 6]);
    case 'coin': return listParent(id, 'Coin flip (0 or 1)', 'Heads = 1, tails = 0: the extreme lumpy parent. The sum of n flips is the binomial, and the Galton board below is exactly this.', [0, 1]);
    case 'lognormal': {
      const s2 = LN_S * LN_S, e = Math.exp(s2), mean = Math.exp(s2 / 2), sd = mean * Math.sqrt(e - 1), skew = (e + 2) * Math.sqrt(e - 1);
      const pdf = (x: number) => (x > 0 ? Math.exp(-((Math.log(x)) ** 2) / (2 * s2)) / (x * LN_S * SQ2PI) : 0);
      return { id, name: 'Skewed (log-normal)', why: 'A right-skewed parent like incomes or house prices: exp of a normal with spread 0.75. Skewness 2.7, so the means need n of a few hundred to look symmetric.', mean, sd, skew, rho: simpson((x) => Math.abs(x - mean) ** 3 * pdf(x), 1e-9, 120, 30000), step: 0, origin: 0, draw: (u) => Math.exp(LN_S * normal(u)), pdf };
    }
    case 'bimodal': { const m = mixture([0.5, 0.5], [0, 4], [0.5, 0.5]); return { id, name: 'Bimodal (two humps)', why: 'Half the values near 0, half near 4, almost nothing in between. The average of a few of these is in the middle, where no single value lives.', mean: m.mean, sd: m.sd, skew: m.skew, rho: m.rho, step: 0, origin: 0, pdf: m.pdf, draw: (u) => (u() < 0.5 ? 0 : 4) + 0.5 * normal(u) }; }
    case 'custom': {
      const v = o.list ?? []; if (v.length < 2) return { error: 'Type at least 2 numbers, for example 1 2 2 3 10.' };
      if (v.length > 5000) return { error: 'Use at most 5,000 numbers.' };
      if (v.every((x) => x === v[0])) return { error: 'All your numbers are the same, so every sample mean is the same too. Add a different value.' };
      return listParent(id, 'Your own list', 'Each draw picks one of your numbers at random (repeats count, so 1 2 2 3 makes 2 twice as likely).', v);
    }
    case 'cauchy': return { id, name: 'Broken: Cauchy (no mean)', why: 'The Cauchy has tails so heavy that its mean does not exist. The average of n Cauchy values is again a Cauchy, exactly as spread out as one value, whatever n is. The central limit theorem needs a finite variance; here the means never settle (a "stable law").', broken: true, mean: NaN, sd: Infinity, skew: NaN, rho: Infinity, step: 0, origin: 0, cauchy: true, pdf: (x) => 1 / (Math.PI * (1 + x * x)), draw: (u) => Math.tan(Math.PI * (u() - 0.5)) };
    case 'pareto': {
      const a = o.alpha ?? 1.5; if (!(a > 1) || !Number.isFinite(a) || a > 20) return { error: 'The tail index must be between 1 and 20 (a value above 1 keeps the mean finite).' };
      const mean = a / (a - 1), sd = a > 2 ? Math.sqrt(a / ((a - 1) ** 2 * (a - 2))) : Infinity, skew = a > 3 ? ((2 * (1 + a)) / (a - 3)) * Math.sqrt((a - 2) / a) : a > 2 ? Infinity : NaN;
      let rho = Infinity; if (a > 3) { const f = (x: number) => Math.abs(x - mean) ** 3 * a * x ** (-a - 1); rho = simpson(f, 1, mean, 4000) + simpson((t) => f(mean + Math.tan(t)) / Math.cos(t) ** 2, 0, Math.PI / 2 - 1e-6, 20000); }
      return { id, name: `Broken: Pareto, tail ${a}`, why: a <= 2 ? `Tail index ${a}: the mean is finite (${(a / (a - 1)).toFixed(2)}) but the variance is infinite, so the usual theorem does not apply. Sums of Pareto values converge to a skewed stable law, not to a normal, and far more slowly: the spread of the mean shrinks like n^(1/α−1), not 1/√n.` : `Tail index ${a}: the variance is finite, so the theorem does hold, but the heavy tail makes it slow. Lower the index below 2 to watch it break.`, broken: a <= 2, mean, sd, skew, rho, step: 0, origin: 1, alpha: a, pdf: (x) => (x >= 1 ? a * x ** (-a - 1) : 0), draw: (u) => u() ** (-1 / a) };
    }
  }
}

export type Stat = 'mean' | 'sum';
/** M independent samples of size n, each reduced to its mean (or sum). Seeded, so it repeats. */
export function simulate(p: Parent, n: number, M: number, seed: number, stat: Stat = 'mean'): Float64Array {
  const u = rng(seed), out = new Float64Array(M);
  for (let i = 0; i < M; i++) { let s = 0; for (let j = 0; j < n; j++) s += p.draw(u); out[i] = stat === 'mean' ? s / n : s; }
  return out;
}
/** What the theorem promises: mean and sd of the statistic (NaN or Infinity when the parent has no such number). */
export function theory(p: Parent, n: number, stat: Stat = 'mean') {
  return stat === 'mean' ? { mean: p.mean, sd: p.sd / Math.sqrt(n) } : { mean: n * p.mean, sd: p.sd * Math.sqrt(n) };
}
export const berryEsseen = (p: Parent, n: number) => (Number.isFinite(p.rho) && Number.isFinite(p.sd) && p.sd > 0 ? (BE_C * p.rho) / (p.sd ** 3 * Math.sqrt(n)) : Infinity);
export const skewOfMean = (p: Parent, n: number) => p.skew / Math.sqrt(n);

export function stats(v: ArrayLike<number>) {
  const N = v.length; let s = 0; for (let i = 0; i < N; i++) s += v[i]; const mean = s / N; let m2 = 0, m3 = 0;
  for (let i = 0; i < N; i++) { const d = v[i] - mean; m2 += d * d; m3 += d * d * d; }
  m2 /= N; m3 /= N; return { n: N, mean, sd: Math.sqrt(m2 * N / Math.max(1, N - 1)), skew: m2 > 0 ? m3 / m2 ** 1.5 : 0 };
}
export function quantile(sorted: ArrayLike<number>, q: number): number {
  const x = (sorted.length - 1) * q, i = Math.floor(x), f = x - i; return i + 1 < sorted.length ? sorted[i] * (1 - f) + sorted[i + 1] * f : sorted[i];
}
export const sortedCopy = (v: ArrayLike<number>) => Float64Array.from(v).sort();
/** Robust spread: IQR / 1.349 equals the sd for a normal and stays finite for the Cauchy. */
export const robustSpread = (sorted: ArrayLike<number>) => (quantile(sorted, 0.75) - quantile(sorted, 0.25)) / 1.349;
/** Largest gap between the sample's cumulative curve and a normal one (Kolmogorov distance). */
export function ksNormal(sorted: ArrayLike<number>, mu: number, sd: number): number {
  const N = sorted.length; let d = 0;
  for (let i = 0; i < N; i++) { const F = normCdf((sorted[i] - mu) / sd); d = Math.max(d, Math.abs((i + 1) / N - F), Math.abs(i / N - F)); }
  return d;
}

/** Bins for the histogram. A discrete parent gets bins holding a whole number of lattice points, so no bar is taller just from rounding. */
export function binning(p: Parent, n: number, stat: Stat, lo: number, hi: number, target = 40): { start: number; w: number; count: number } {
  let w = (hi - lo) / target;
  if (p.step > 0) {
    const s = stat === 'mean' ? p.step / n : p.step, o = stat === 'mean' ? p.origin : n * p.origin, m = Math.max(1, Math.round(w / s)); w = m * s;
    const start = o - 0.5 * s + Math.floor((lo - (o - 0.5 * s)) / w) * w;
    return { start, w, count: Math.max(1, Math.ceil((hi - start) / w)) };
  }
  const nice = Math.pow(10, Math.floor(Math.log10(w))), r = w / nice, f = r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10; w = f * nice;
  const start = Math.floor(lo / w) * w; return { start, w, count: Math.max(1, Math.ceil((hi - start) / w)) };
}
export function histogram(v: ArrayLike<number>, start: number, w: number, count: number): Float64Array {
  const h = new Float64Array(count); for (let i = 0; i < v.length; i++) { const k = Math.floor((v[i] - start) / w + 1e-9); if (k >= 0 && k < count) h[k]++; } return h;
}
/** The standard error table: for each n the spread of the mean (sd, or robust spread when the variance is infinite), skewness of the mean, B-E bound and the gap seen. */
export const N_GRID = [1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000];
export type Row = { n: number; spread: number; theory: number; skew: number; be: number; ks: number };
export function scaling(p: Parent, M: number, seed: number, grid = N_GRID): Row[] {
  return grid.map((n, i) => {
    const v = simulate(p, n, M, seed + 7919 * i), s = sortedCopy(v), st = stats(v), finite = Number.isFinite(p.sd);
    const spread = finite ? st.sd : robustSpread(s), t = finite ? p.sd / Math.sqrt(n) : NaN;
    return { n, spread, theory: t, skew: skewOfMean(p, n), be: berryEsseen(p, n), ks: finite ? ksNormal(s, p.mean, p.sd / Math.sqrt(n)) : NaN };
  });
}
/** Reference line for the spread plot: sigma/sqrt(n) for finite variance, n^(1/alpha - 1) for the Pareto, flat for the Cauchy. */
export function reference(p: Parent, first: number, n: number): number {
  if (Number.isFinite(p.sd)) return p.sd / Math.sqrt(n);
  if (p.alpha) return first * Math.pow(n, 1 / p.alpha - 1);
  return first;
}

// ---------- Galton board ----------
export function binomPmf(r: number, k: number): number { let c = 1; for (let i = 1; i <= k; i++) c = (c * (r - k + i)) / i; return c / 2 ** r; }
export function galtonBall(r: number, u: () => number): boolean[] { return Array.from({ length: r }, () => u() < 0.5); }
export { normPpf, normCdf, rng };
