// Pure maths for the Bayesian-updating tool (#T1953): conjugate updates (Beta-Binomial, Normal with known sigma, Gamma-Poisson),
// quantiles and credible intervals, exact frequentist intervals, posterior predictive, a grid posterior and the disease-test update.
// No DOM. Checked in tests/eqviz2/bayesian-updating.mjs.
import { lgamma, erf } from './special-functions.ts';
import { gammaInc } from './special-functions-more.ts';

// ---------- distributions ----------
export type Dist = { name: string; pdf: (x: number) => number; cdf: (x: number) => number; mean: number; sd: number; lo: number; hi: number };
/** Regularised incomplete beta function I_x(a, b) (continued fraction, Numerical Recipes betacf). */
export function betaInc(x: number, a: number, b: number): number {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  const cf = (x: number, a: number, b: number) => {
    const FP = 1e-300; let c = 1, d = 1 - ((a + b) * x) / (a + 1); if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
    for (let m = 1; m <= 400; m++) {
      const m2 = 2 * m; let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
      aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
      d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; const del = d * c; h *= del;
      if (Math.abs(del - 1) < 1e-15) break;
    }
    return h;
  };
  return x < (a + 1) / (a + b + 2) ? (bt * cf(x, a, b)) / a : 1 - (bt * cf(1 - x, b, a)) / b;
}
export function betaDist(a: number, b: number): Dist {
  const lc = lgamma(a + b) - lgamma(a) - lgamma(b);
  return { name: `Beta(${a}, ${b})`, mean: a / (a + b), sd: Math.sqrt((a * b) / ((a + b) ** 2 * (a + b + 1))), lo: 0, hi: 1,
    pdf: (x) => (x <= 0 || x >= 1 ? (x === 0 && a === 1 ? Math.exp(lc) * 1 : x === 1 && b === 1 ? Math.exp(lc) : 0) : Math.exp(lc + (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x))), cdf: (x) => betaInc(x, a, b) };
}
export const normCdf = (x: number, m = 0, s = 1) => 0.5 * (1 + erf((x - m) / (s * Math.SQRT2)));
export function normalDist(m: number, s: number): Dist {
  return { name: `Normal(${m}, ${s}²)`, mean: m, sd: s, lo: m - 12 * s, hi: m + 12 * s, pdf: (x) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI)), cdf: (x) => normCdf(x, m, s) };
}
export function gammaDist(a: number, rate: number): Dist {
  const lc = a * Math.log(rate) - lgamma(a), m = a / rate, s = Math.sqrt(a) / rate;
  return { name: `Gamma(${a}, rate ${rate})`, mean: m, sd: s, lo: 0, hi: m + 40 * s + 10 / rate,
    pdf: (x) => (x <= 0 ? 0 : Math.exp(lc + (a - 1) * Math.log(x) - rate * x)), cdf: (x) => (x <= 0 ? 0 : gammaInc(a, rate * x).P) };
}
/** Quantile by bisection on the cdf. */
export function quantile(d: Dist, p: number): number {
  let lo = d.lo, hi = d.hi; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (d.cdf(mid) < p) lo = mid; else hi = mid; if (hi - lo < 1e-14 * Math.max(1, Math.abs(hi))) break; } return (lo + hi) / 2;
}
export const equalTailed = (d: Dist, level = 0.95): [number, number] => [quantile(d, (1 - level) / 2), quantile(d, 1 - (1 - level) / 2)];
/** Highest-density interval from the pdf on a grid (for unimodal curves). */
export function hdi(d: Dist, level = 0.95): [number, number] {
  const lo = quantile(d, 1e-6), hi = quantile(d, 1 - 1e-6), N = 4000, xs: number[] = [], ps: number[] = []; let tot = 0;
  for (let i = 0; i <= N; i++) { const x = lo + ((hi - lo) * i) / N; xs.push(x); ps.push(d.pdf(x)); tot += ps[i]; }
  const idx = ps.map((_, i) => i).sort((i, j) => ps[j] - ps[i]); let acc = 0, a = N, b = 0;
  for (const i of idx) { acc += ps[i]; a = Math.min(a, i); b = Math.max(b, i); if (acc / tot >= level) break; }
  return [xs[a], xs[b]];
}

// ---------- the three models ----------
export type Post<P> = { params: P | null; improper: string; dist: Dist | null };
/** Beta prior on the heads chance, k heads in n flips. a = b = 0 is the improper Haldane prior. */
export function coinPosterior(a: number, b: number, k: number, n: number): Post<{ a: number; b: number }> {
  const A = a + k, B = b + n - k;
  if (!(A > 0 && B > 0)) return { params: null, improper: n === 0 ? 'A prior of Beta(0, 0) has total area infinity, so with no data there is no posterior to draw.' : `Beta(${A}, ${B}) has an infinite area: this prior needs at least one head and one tail before it gives a proper answer.`, dist: null };
  return { params: { a: A, b: B }, improper: '', dist: betaDist(A, B) };
}
/** P(next flip is heads) = posterior mean (Laplace's rule of succession for a flat prior). */
export const coinPredictive = (a: number, b: number) => a / (a + b);
export function betaBinomPmf(j: number, m: number, a: number, b: number): number {
  const lc = (x: number, y: number) => lgamma(x + 1) - lgamma(y + 1) - lgamma(x - y + 1);
  return Math.exp(lc(m, j) + lgamma(j + a) + lgamma(m - j + b) - lgamma(m + a + b) + lgamma(a + b) - lgamma(a) - lgamma(b));
}
/** Normal prior N(mu0, tau0^2) on the mean, known sigma, n observations with sum `sum`. tau0 = Infinity is the flat improper prior. */
export function normalPosterior(mu0: number, tau0: number, sigma: number, n: number, sum: number): Post<{ mu: number; tau: number }> {
  const p0 = tau0 === Infinity ? 0 : 1 / (tau0 * tau0), pd = n / (sigma * sigma), P = p0 + pd;
  if (!(P > 0)) return { params: null, improper: 'A flat prior has no preferred value and no data yet, so there is no posterior: any mean is equally possible and the area is infinite.', dist: null };
  const mu = ((p0 === 0 ? 0 : p0 * mu0) + (sum / (sigma * sigma))) / P, tau = Math.sqrt(1 / P);
  return { params: { mu, tau }, improper: '', dist: normalDist(mu, tau) };
}
export const normalPredictive = (mu: number, tau: number, sigma: number) => ({ mean: mu, sd: Math.sqrt(tau * tau + sigma * sigma) });
/** Gamma(alpha, rate beta) prior on a Poisson rate, n counts totalling `sum`. */
export function poissonPosterior(alpha: number, beta: number, n: number, sum: number): Post<{ alpha: number; beta: number }> {
  const A = alpha + sum, Bt = beta + n;
  if (!(A > 0 && Bt > 0)) return { params: null, improper: n === 0 ? 'A Gamma(0, 0) prior has infinite area, so with no data there is no posterior to draw.' : 'Gamma(0, …) with all-zero counts is still improper: the rate could be anything small, and the area is infinite.', dist: null };
  return { params: { alpha: A, beta: Bt }, improper: '', dist: gammaDist(A, Bt) };
}
/** Negative binomial predictive pmf for the next count under Gamma(alpha, beta). */
export function poissonPredictivePmf(j: number, alpha: number, beta: number): number {
  return Math.exp(lgamma(j + alpha) - lgamma(alpha) - lgamma(j + 1) + alpha * Math.log(beta / (beta + 1)) - j * Math.log(beta + 1));
}

// ---------- frequentist intervals (for comparison) ----------
/** Clopper-Pearson exact confidence interval for a binomial chance. */
export function clopperPearson(k: number, n: number, level = 0.95): [number, number] | null {
  if (n === 0) return null; const a = (1 - level) / 2;
  const lo = k === 0 ? 0 : quantile(betaDist(k, n - k + 1), a), hi = k === n ? 1 : quantile(betaDist(k + 1, n - k), 1 - a); return [lo, hi];
}
/** Garwood exact confidence interval for a Poisson rate from n counts totalling `sum`. */
export function garwood(n: number, sum: number, level = 0.95): [number, number] | null {
  if (n === 0) return null; const a = (1 - level) / 2;
  const lo = sum === 0 ? 0 : quantile(gammaDist(sum, n), a), hi = quantile(gammaDist(sum + 1, n), 1 - a); return [lo, hi];
}
export function normalCI(n: number, sum: number, sigma: number, level = 0.95): [number, number] | null {
  if (n === 0) return null; const z = quantile(normalDist(0, 1), 1 - (1 - level) / 2), m = sum / n, h = (z * sigma) / Math.sqrt(n); return [m - h, m + h];
}

// ---------- grid posterior and the disease test ----------
/** prior(x) times likelihood(x) on a grid, normalised to area 1 (trapezoid). Returns null when the area is 0. */
export function gridPosterior(xs: number[], prior: (x: number) => number, loglik: (x: number) => number): Float64Array | null {
  const v = new Float64Array(xs.length); let mx = -Infinity; const ll = xs.map(loglik); for (const l of ll) if (Number.isFinite(l)) mx = Math.max(mx, l);
  for (let i = 0; i < xs.length; i++) { const p = prior(xs[i]); v[i] = p > 0 && Number.isFinite(ll[i]) ? p * Math.exp(ll[i] - mx) : 0; }
  let area = 0; for (let i = 1; i < xs.length; i++) area += ((v[i] + v[i - 1]) / 2) * (xs[i] - xs[i - 1]);
  if (!(area > 0)) return null; for (let i = 0; i < v.length; i++) v[i] /= area; return v;
}
/** Chance of disease after a list of test results (true = positive) with given sensitivity and specificity. */
export function diseaseUpdate(prevalence: number, sens: number, spec: number, results: boolean[]): number {
  let p = prevalence; for (const pos of results) { const num = p * (pos ? sens : 1 - sens), den = num + (1 - p) * (pos ? 1 - spec : spec); p = den > 0 ? num / den : NaN; } return p;
}
/** Binomial log-likelihood of heads chance x. */
export const coinLoglik = (k: number, n: number) => (x: number) => (x <= 0 ? (k === 0 ? (n - k) * Math.log(1 - x) : -Infinity) : x >= 1 ? (k === n ? k * Math.log(x) : -Infinity) : k * Math.log(x) + (n - k) * Math.log(1 - x));

// ---------- helpers for the page ----------
/** Turn a normalised grid density into a Dist (for priors that have been cut off, which no formula describes). */
export function distFromGrid(xs: number[], v: ArrayLike<number>, name = 'grid'): Dist {
  const n = xs.length, cum = new Float64Array(n); for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + ((v[i] + v[i - 1]) / 2) * (xs[i] - xs[i - 1]);
  let m = 0, m2 = 0; for (let i = 1; i < n; i++) { const w = ((v[i] + v[i - 1]) / 2) * (xs[i] - xs[i - 1]), x = (xs[i] + xs[i - 1]) / 2; m += w * x; m2 += w * x * x; }
  const at = (x: number, arr: ArrayLike<number>) => { if (x <= xs[0]) return arr[0]; if (x >= xs[n - 1]) return arr[n - 1]; const f = ((x - xs[0]) / (xs[n - 1] - xs[0])) * (n - 1), i = Math.floor(f); return arr[i] + (arr[i + 1] - arr[i]) * (f - i); };
  return { name, mean: m, sd: Math.sqrt(Math.max(0, m2 - m * m)), lo: xs[0], hi: xs[n - 1], pdf: (x) => at(x, v), cdf: (x) => at(x, cum) / (cum[n - 1] || 1) };
}
/** Small seeded random source for the "draw data" buttons. */
export function sampler(seed: number) {
  let a = seed >>> 0; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { u, bern: (p: number) => (u() < p ? 1 : 0), normal: (m: number, s: number) => m + s * Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()),
    poisson: (l: number) => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= u(); } while (p > L && k < 1000); return k - 1; } };
}
