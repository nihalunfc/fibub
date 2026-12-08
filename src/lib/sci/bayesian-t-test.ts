// JZS Bayes factors for one-sample, paired and two independent-sample t tests (Rouder et al. 2009), with the
// posterior of the standardised effect size delta by numerical integration, a credible interval, and a
// robustness curve over the Cauchy prior scale r. Plain TypeScript, no DOM.
// BF10 uses Rouder's g-integral (as BayesFactor::ttestBF and pingouin.bayesfactor_ttest); the posterior of delta
// uses the noncentral-t likelihood times the Cauchy(0, r) prior, and BF10 from it is a second route to the same number.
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
