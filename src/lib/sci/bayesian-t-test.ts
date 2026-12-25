// JZS Bayes factors for one-sample, paired and two independent-sample t tests (Rouder et al. 2009), with the
// posterior of the standardised effect size delta by numerical integration, a credible interval, and a
// robustness curve over the Cauchy prior scale r. Plain TypeScript, no DOM.
// BF10 uses Rouder's g-integral (as BayesFactor::ttestBF and pingouin.bayesfactor_ttest); the posterior of delta
// uses the noncentral-t likelihood times the Cauchy(0, r) prior, and BF10 from it is a second route to the same number.
// Also the one-way ANOVA Bayes factor for several groups (Rouder, Morey, Speckman and Province 2012; the fixed-effects
// default of BayesFactor::anovaBF and JASP): see anovaBf10 below.
import { gaussLegendre } from './hyptest.ts';
import { logGamma } from './stats.ts';
import { mean, sd } from './stats.ts';

export type Design = 'one' | 'paired' | 'two';
export type Tail = 'two' | 'greater' | 'less';
export type Summary = { t: number; N: number; df: number; design: Design; n1: number; n2: number };

/** Effective sample size and degrees of freedom for the t statistic. */
export function setup(t: number, design: Design, n1: number, n2 = 0): Summary {
  if (!Number.isFinite(t)) throw new Error('Enter the t value as a number.');
  if (!Number.isInteger(n1) || n1 < 2) throw new Error('Sample size must be a whole number of at least 2.');
  if (design === 'two') {
    if (!Number.isInteger(n2) || n2 < 2) throw new Error('The second group needs a whole number of at least 2.');
    return { t, N: (n1 * n2) / (n1 + n2), df: n1 + n2 - 2, design, n1, n2 };
  }
  return { t, N: n1, df: n1 - 1, design, n1, n2: 0 };
}

/** Rouder's integrand over g, integrated on u = ln g with a Gauss-Legendre rule. */
function gIntegral(t: number, N: number, df: number, r: number) {
  const f = (u: number) => {
    const g = Math.exp(u), a = 1 + N * g * r * r;
    // g^(-3/2) e^(-1/(2g)) dg = g^(-1/2) e^(-1/(2g)) du
    return Math.pow(a, -0.5) * Math.pow(1 + (t * t) / (a * df), -(df + 1) / 2) * Math.pow(2 * Math.PI, -0.5) * Math.pow(g, -0.5) * Math.exp(-1 / (2 * g));
  };
  return gaussLegendre(f, -22, 18, 80);
}
/** Two-sided JZS Bayes factor BF10 for a t value. */
export function bf10(t: number, N: number, df: number, r = Math.SQRT1_2): number {
  const m0 = Math.pow(1 + (t * t) / df, -(df + 1) / 2);
  return gIntegral(t, N, df, r) / m0;
}

const GL = (f: (x: number) => number, a: number, b: number, p = 24) => gaussLegendre(f, a, b, p);
/** Likelihood of t given delta (noncentral t density with ncp delta*sqrt(N)), integrating over the scale s = sqrt(chi2/df). */
export function likelihood(t: number, N: number, df: number, delta: number): number {
  const lc = (df / 2) * Math.log(df) - (df / 2 - 1) * Math.log(2) - logGamma(df / 2);
  const lo = -40 / df - 0.5, hi = 0.5 * Math.log(1 + 80 / df) + 0.5, sN = Math.sqrt(N);
  return GL((v) => { const s = Math.exp(v), z = t * s - delta * sN; return Math.exp(lc + df * v - (df * s * s) / 2 - z * z / 2) * s / Math.sqrt(2 * Math.PI); }, lo, hi, 12);
}
const cauchy = (x: number, r: number) => 1 / (Math.PI * r * (1 + (x / r) ** 2));

export type Post = { grid: number[]; prior: number[]; post: number[]; lo: number; hi: number; median: number; pPos: number; bf10: number; mode: number };
/** Posterior of delta on a grid. `lo`/`hi` bound the central 95% (or `level`) credible interval. */
export function posterior(s: Summary, r = Math.SQRT1_2, level = 0.95, points = 241): Post {
  const { t, N, df } = s, dhat = t / Math.sqrt(N), se = Math.sqrt((1 + dhat * dhat / 2) / N);
  const a = Math.min(dhat - 9 * se, -4 * r), b = Math.max(dhat + 9 * se, 4 * r);
  const M = 6000, step = (b - a) / M;
  const L0 = likelihood(t, N, df, 0);
  const ys: number[] = [], xs: number[] = [];
  for (let i = 0; i <= M; i++) { const x = a + i * step; xs.push(x); ys.push(cauchy(x, r) * likelihood(t, N, df, x)); }
  // trapezoid mass and cumulative
  const cum: number[] = [0]; for (let i = 1; i <= M; i++) cum.push(cum[i - 1] + ((ys[i] + ys[i - 1]) / 2) * step);
  const total = cum[M];
  const q = (p: number) => { const target = p * total; let i = 1; while (i < M && cum[i] < target) i++; const f = (target - cum[i - 1]) / Math.max(1e-300, cum[i] - cum[i - 1]); return xs[i - 1] + f * step; };
  const zf = Math.min(M, Math.max(0, (0 - a) / step)), zi = Math.min(M - 1, Math.floor(zf));
  const pPos = 1 - (cum[zi] + (cum[zi + 1] - cum[zi]) * (zf - zi)) / total;
  // plot grid
  const pa = Math.max(a, Math.min(-3 * r, dhat - 5 * se)), pb = Math.min(b, Math.max(3 * r, dhat + 5 * se));
  const grid: number[] = [], prior: number[] = [], post: number[] = [];
  for (let i = 0; i < points; i++) {
    const x = pa + ((pb - pa) * i) / (points - 1); grid.push(x); prior.push(cauchy(x, r));
    post.push((cauchy(x, r) * likelihood(t, N, df, x)) / total);
  }
  const mode = grid[post.indexOf(Math.max(...post))];
  return { grid, prior, post, lo: q((1 - level) / 2), hi: q(1 - (1 - level) / 2), median: q(0.5), pPos, bf10: total / L0, mode };
}

/** BF for the stated direction: BF+0 = BF10 x P(delta>0 | data) / (1/2) (Morey and Rouder 2011). `less` mirrors it. */
export function bfDirected(s: Summary, r: number, tail: Tail): number {
  const b = bf10(s.t, s.N, s.df, r);
  if (tail === 'two') return b;
  const p = posterior({ ...s, t: s.t }, r).pPos;
  return b * 2 * (tail === 'greater' ? p : 1 - p);
}

/** t from raw data. */
export function tFromData(design: Design, x: number[], y: number[] = []): Summary {
  const fin = (a: number[]) => a.filter(Number.isFinite);
  if (design === 'one') {
    const a = fin(x), n = a.length; if (n < 2) throw new Error('Need at least 2 values in the sample.');
    const s = sd(a); if (!(s > 0)) throw new Error('Every value is the same, so the t value is undefined.');
    return setup(mean(a) / (s / Math.sqrt(n)), 'one', n);
  }
  if (design === 'paired') {
    if (x.length !== y.length) throw new Error('Paired data needs the same number of values in both columns.');
    const d: number[] = []; x.forEach((v, i) => { if (Number.isFinite(v) && Number.isFinite(y[i])) d.push(v - y[i]); });
    if (d.length < 2) throw new Error('Need at least 2 complete pairs.');
    const s = sd(d); if (!(s > 0)) throw new Error('Every difference is the same, so the t value is undefined.');
    return setup(mean(d) / (s / Math.sqrt(d.length)), 'paired', d.length);
  }
  const a = fin(x), b = fin(y); if (a.length < 2 || b.length < 2) throw new Error('Each group needs at least 2 values.');
  const df = a.length + b.length - 2, sp = Math.sqrt(((a.length - 1) * sd(a) ** 2 + (b.length - 1) * sd(b) ** 2) / df);
  if (!(sp > 0)) throw new Error('Both groups are constant, so the t value is undefined.');
  return setup((mean(a) - mean(b)) / (sp * Math.sqrt(1 / a.length + 1 / b.length)), 'two', a.length, b.length);
}

export type Wording = 'lw' | 'jeffreys';
/** Evidence label for BF10 (>1 favours H1, <1 favours H0). */
export function evidence(bf: number, w: Wording = 'lw'): { label: string; favours: 'H1' | 'H0' | 'none' } {
  const b = bf >= 1 ? bf : 1 / bf, fav = bf > 1 ? 'H1' : bf < 1 ? 'H0' : 'none';
  if (!Number.isFinite(b)) return { label: 'extreme', favours: fav };
  const names = w === 'lw' ? ['no real', 'anecdotal', 'moderate', 'strong', 'very strong', 'extreme'] : ['no real', 'barely worth mentioning', 'substantial', 'strong', 'very strong', 'decisive'];
  const i = b < 1.0000001 ? 0 : b < 3 ? 1 : b < 10 ? 2 : b < 30 ? 3 : b < 100 ? 4 : 5;
  return { label: names[i], favours: i === 0 ? 'none' : fav };
}
/** Robustness curve: BF10 over a range of r. */
export function robustness(s: Summary, tail: Tail = 'two', from = 0.1, to = 2, steps = 25) {
  const rs: number[] = [], bf: number[] = [];
  for (let i = 0; i < steps; i++) { const r = from * Math.pow(to / from, i / (steps - 1)); rs.push(r); bf.push(tail === 'two' ? bf10(s.t, s.N, s.df, r) : bfDirected(s, r, tail)); }
  return { rs, bf };
}
export const fmtBF = (b: number) => (!Number.isFinite(b) ? 'very large' : b >= 1e6 || b < 1e-3 ? b.toExponential(2).replace('e+', ' × 10^').replace('e-', ' × 10^−') : b >= 100 ? b.toFixed(0) : b >= 10 ? b.toFixed(1) : b.toFixed(2));


// ---------- One-way ANOVA (several groups) ----------
/** Group summary for the one-way ANOVA Bayes factor. */
export type AnovaSummary = { k: number; N: number; n: number[]; means: number[]; ssb: number; ssw: number; dfB: number; dfW: number; F: number; etaSq: number; balanced: boolean; names?: string[] };
/** The default prior scale on the standardised group effects (BayesFactor "medium" for fixed effects). */
export const ANOVA_R = 0.5;

/** Summary from one array of values per group. Needs 2 or more groups with at least 1 value each and 2 or more values in total beyond the groups. */
export function anovaFromData(groups: number[][], names?: string[]): AnovaSummary {
  const gs = groups.map((g) => g.filter(Number.isFinite));
  const k = gs.length;
  if (k < 2) throw new Error('A several-group comparison needs at least 2 groups (columns).');
  if (gs.some((g) => g.length < 1)) throw new Error('Every group needs at least one value.');
  const n = gs.map((g) => g.length), N = n.reduce((a, b) => a + b, 0);
  if (N - k < 1) throw new Error('There must be more values than groups (some group needs 2 or more values).');
  const means = gs.map(mean), grand = gs.flat().reduce((a, b) => a + b, 0) / N;
  const ssb = gs.reduce((a, g, j) => a + n[j] * (means[j] - grand) ** 2, 0), ssw = gs.reduce((a, g, j) => a + g.reduce((b, v) => b + (v - means[j]) ** 2, 0), 0);
  if (!(ssw > 0)) throw new Error('Every value within each group is the same, so the F value is undefined.');
  const dfB = k - 1, dfW = N - k;
  return { k, N, n, means, ssb, ssw, dfB, dfW, F: ssb / dfB / (ssw / dfW), etaSq: ssb / (ssb + ssw), balanced: n.every((v) => v === n[0]), names };
}
/** Summary from an F value, the number of groups and the total sample size, assuming equal group sizes (N / k each). */
export function anovaFromF(F: number, k: number, N: number): AnovaSummary {
  if (!Number.isFinite(F) || F < 0) throw new Error('Enter F as a number, 0 or more.');
  if (!Number.isInteger(k) || k < 2) throw new Error('The number of groups must be a whole number of at least 2.');
  if (!Number.isInteger(N) || N <= k) throw new Error('The total sample size must be a whole number larger than the number of groups.');
  const dfB = k - 1, dfW = N - k, ssw = dfW, ssb = F * dfB, nj = N / k, x = Math.sqrt(ssb / (2 * nj));
  const means = Array.from({ length: k }, (_, j) => (j === 0 ? x : j === 1 ? -x : 0));
  return { k, N, n: Array.from({ length: k }, () => nj), means, ssb, ssw, dfB, dfW, F, etaSq: ssb / (ssb + ssw), balanced: true };
}

/** Solves A x = b for a symmetric positive definite A by Cholesky; also returns log|A|. */
function cholSolve(A: number[][], bs: number[][]): { xs: number[][]; logDet: number } {
  const n = A.length, L = A.map((r) => r.slice());
  let logDet = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = L[i][j];
      for (let t = 0; t < j; t++) sum -= L[i][t] * L[j][t];
      if (i === j) { L[i][i] = Math.sqrt(sum); logDet += 2 * Math.log(L[i][i]); } else L[i][j] = sum / L[j][j];
    }
  }
  const xs = bs.map((b) => {
    const y = b.slice();
    for (let i = 0; i < n; i++) { for (let t = 0; t < i; t++) y[i] -= L[i][t] * y[t]; y[i] /= L[i][i]; }
    for (let i = n - 1; i >= 0; i--) { for (let t = i + 1; t < n; t++) y[i] -= L[t][i] * y[t]; y[i] /= L[i][i]; }
    return y;
  });
  return { xs, logDet };
}

/**
 * log of the Bayes factor against the null for one value of g. Model (Rouder et al. 2012): the group means are
 * mu + sigma * alpha_j with alpha ~ N(0, g (I - J/k)) (effects add to 0, standardised by sigma), flat prior on mu and
 * Jeffreys prior on sigma^2 (both shared with the null). Only the group means and the within-group sum of squares matter.
 */
function logBfAtG(a: AnovaSummary, g: number): number {
  const k = a.k, ones = Array(k).fill(1);
  const S = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => (i === j ? 1 / a.n[i] : 0) + g * ((i === j ? 1 : 0) - 1 / k)));
  const { xs: [Si1, Siy], logDet } = cholSolve(S, [ones, a.means]);
  const q1 = ones.reduce((s, v, i) => s + v * Si1[i], 0), qy = a.means.reduce((s, v, i) => s + v * Si1[i], 0);
  const Q = a.means.reduce((s, v, i) => s + v * Siy[i], 0) - (qy * qy) / q1;
  // Null: Sigma0 = D (no effects).
  let logDet0 = 0, q10 = 0, qy0 = 0, Q0 = 0;
  for (let i = 0; i < k; i++) { logDet0 -= Math.log(a.n[i]); q10 += a.n[i]; qy0 += a.n[i] * a.means[i]; Q0 += a.n[i] * a.means[i] ** 2; }
  Q0 -= (qy0 * qy0) / q10;
  return -0.5 * (logDet - logDet0) - 0.5 * (Math.log(q1) - Math.log(q10)) - ((a.N - 1) / 2) * (Math.log(a.ssw + Q) - Math.log(a.ssw + Q0));
}

/**
 * One-way ANOVA Bayes factor BF10 (all group means equal vs. not equal): the standardised group effects have a
 * N(0, g) prior with g ~ Inverse-Gamma(1/2, r^2/2), i.e. a Cauchy-type prior of scale r on the effect size, integrated over g.
 * r = 0.5 is BayesFactor's and JASP's default for fixed effects. With 2 groups it equals the JZS t-test BF10 at scale sqrt(2) r.
 */
export function anovaBf10(a: AnovaSummary, r = ANOVA_R): number {
  const f = (u: number) => { const g = Math.exp(u); return Math.exp(logBfAtG(a, g) + Math.log(r / Math.sqrt(2 * Math.PI)) - 0.5 * u - (r * r) / (2 * g)); };
  return gaussLegendre(f, -22, 18, 80);
}
/** Same Bayes factor in closed form for equal group sizes n: integrand (1 + n g)^(-(k-1)/2) ((ssw + ssb / (1 + n g)) / (ssw + ssb))^(-(N-1)/2). */
export function anovaBf10Balanced(a: AnovaSummary, r = ANOVA_R): number {
  const n = a.N / a.k;
  const f = (u: number) => { const g = Math.exp(u); return Math.exp(-0.5 * (a.k - 1) * Math.log(1 + n * g) - ((a.N - 1) / 2) * Math.log((a.ssw + a.ssb / (1 + n * g)) / (a.ssw + a.ssb)) + Math.log(r / Math.sqrt(2 * Math.PI)) - 0.5 * u - (r * r) / (2 * g)); };
  return gaussLegendre(f, -22, 18, 80);
}
/** BF10 over a range of the prior scale r. */
export function robustnessAnova(a: AnovaSummary, from = 0.1, to = 2, steps = 25) {
  const rs: number[] = [], bf: number[] = [];
  for (let i = 0; i < steps; i++) { const r = from * Math.pow(to / from, i / (steps - 1)); rs.push(r); bf.push(anovaBf10(a, r)); }
  return { rs, bf };
}
