// Sample size and power: t tests (exact, with the noncentral t, as R's power.t.test), two
// proportions (normal approximation, as R's power.prop.test) and survey margins of error.
import { normCdf, normInv, tInv, logGamma } from './stats.ts';

/**
 * P(T' > c) for a noncentral t with df degrees of freedom and noncentrality ncp. T' = (Z + ncp) / S
 * with S = sqrt(V/df), V chi-square: integrate P(Z > c·s − ncp) over the density of S (Simpson's rule).
 */
export function nctUpper(c: number, df: number, ncp: number): number {
  const sd = 1 / Math.sqrt(2 * df), lo = Math.max(0, 1 - 14 * sd), hi = 1 + 14 * sd + (df < 4 ? 30 : 0);
  // log density of S: f(s) = 2 df s · chi2pdf(df s²)
  const k = df / 2, lnC = Math.log(2 * df) - k * Math.LN2 - logGamma(k);
  const dens = (s: number) => (s <= 0 ? 0 : Math.exp(lnC + Math.log(s) + (k - 1) * Math.log(df * s * s) - (df * s * s) / 2));
  const N = 4000, h = (hi - lo) / N;
  let sum = 0;
  for (let i = 0; i <= N; i++) {
    const s = lo + i * h, w = i === 0 || i === N ? 1 : i % 2 ? 4 : 2;
    sum += w * dens(s) * (1 - normCdf(c * s - ncp));
  }
  return (sum * h) / 3;
}

export type TDesign = 'two-sample' | 'paired' | 'one-sample';
/** Power of a t test (two-sided unless sides = 1) at level alpha, effect size d (difference / SD), n per group (or pairs). */
export function powerT(n: number, d: number, alpha = 0.05, design: TDesign = 'two-sample', sides: 1 | 2 = 2): number {
  if (!(n >= 2) || !(d > 0)) return NaN;
  const df = design === 'two-sample' ? 2 * (n - 1) : n - 1;
  const ncp = design === 'two-sample' ? d * Math.sqrt(n / 2) : d * Math.sqrt(n);
  const c = tInv(1 - alpha / sides, df);
  return nctUpper(c, df, ncp);
}

/** Power of a two-sided test of two proportions, n per group (R power.prop.test). */
export function powerProp(n: number, p1: number, p2: number, alpha = 0.05, sides: 1 | 2 = 2): number {
  if (!(n > 0) || !(p1 > 0 && p1 < 1 && p2 > 0 && p2 < 1) || p1 === p2) return NaN;
  const q = normInv(1 - alpha / sides), q1 = 1 - p1, q2 = 1 - p2;
  return normCdf((Math.sqrt(n) * Math.abs(p1 - p2) - q * Math.sqrt(((p1 + p2) * (q1 + q2)) / 2)) / Math.sqrt(p1 * q1 + p2 * q2));
}

/** Smallest (continuous) n with power(n) ≥ target, by bisection; NaN if not reachable below 1e7. */
export function solveN(power: (n: number) => number, target: number, nMin = 2): number {
  let lo = nMin, hi = nMin * 2;
  if (power(lo) >= target) return lo;
  while (power(hi) < target) { hi *= 2; if (hi > 1e7) return NaN; }
  for (let i = 0; i < 100 && hi - lo > 1e-7 * hi; i++) { const m = (lo + hi) / 2; if (power(m) < target) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

/** Survey sample size for margin of error E at confidence conf, expected proportion p, population N (Infinity if large). */
export function surveyN(E: number, conf = 0.95, p = 0.5, N = Infinity): number {
  const z = normInv(1 - (1 - conf) / 2), n0 = (z * z * p * (1 - p)) / (E * E);
  return Number.isFinite(N) ? n0 / (1 + (n0 - 1) / N) : n0;
}
/** Margin of error of a survey of n from a population N. */
export function surveyMargin(n: number, conf = 0.95, p = 0.5, N = Infinity): number {
  const z = normInv(1 - (1 - conf) / 2), fpc = Number.isFinite(N) ? Math.sqrt((N - n) / (N - 1)) : 1;
  return z * Math.sqrt((p * (1 - p)) / n) * fpc;
}

/** The smallest effect size d a t test can detect with n per group (or pairs) at the given power: bisection on d. NaN if n is too small to ever reach it. */
export function solveD(n: number, alpha: number, target: number, design: TDesign = 'two-sample', sides: 1 | 2 = 2): number {
  if (!(n >= 2)) return NaN;
  let lo = 1e-4, hi = 12;
  if (powerT(n, hi, alpha, design, sides) < target) return NaN;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (powerT(n, m, alpha, design, sides) < target) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

// ---- G*Power-style tests (noncentral F and chi-square, as G*Power 3.1 and R pwr) ----
import { ibeta, chi2Cdf, fInv, chi2Inv } from '../stats/dist.ts';

/** Poisson-mixture sum Σ w_j·g(j) with w_j = Pois(j; λ/2), summed outward from the mode until the weights vanish. */
function poisMix(lam: number, g: (j: number) => number): number {
  const m = lam / 2;
  if (m <= 0) return g(0);
  const j0 = Math.floor(m), lw0 = -m + j0 * Math.log(m) - logGamma(j0 + 1);
  let s = 0, w = Math.exp(lw0);
  for (let j = j0; j < j0 + 100000; j++) { if (j > j0) w *= m / j; s += w * g(j); if (w < 1e-16 && j > m) break; }
  w = Math.exp(lw0);
  for (let j = j0 - 1; j >= 0; j--) { w *= (j + 1) / m; s += w * g(j); if (w < 1e-16) break; }
  return s;
}
/** P(F' > f) for a noncentral F(d1, d2, λ). */
export function ncfUpper(f: number, d1: number, d2: number, lam: number): number {
  const x = (d1 * f) / (d1 * f + d2);
  return poisMix(lam, (j) => 1 - ibeta(x, d1 / 2 + j, d2 / 2));
}
/** P(X' > c) for a noncentral chi-square(k, λ). */
export function ncx2Upper(c: number, k: number, lam: number): number {
  return poisMix(lam, (j) => 1 - chi2Cdf(c, k + 2 * j));
}
/** One-way ANOVA, fixed effects, omnibus: power with N in total, k groups, Cohen's f (G*Power: λ = f²N). */
export function powerAnova(N: number, f: number, k: number, alpha = 0.05): number {
  if (!(k >= 2) || !(N > k) || !(f > 0)) return NaN;
  const d1 = k - 1, d2 = N - k;
  return ncfUpper(fInv(1 - alpha, d1, d2), d1, d2, f * f * N);
}
/** Multiple regression, R² different from 0: power with N in total, u predictors, Cohen's f² (G*Power: λ = f²N). */
export function powerRegression(N: number, f2: number, u: number, alpha = 0.05): number {
  if (!(u >= 1) || !(N > u + 1) || !(f2 > 0)) return NaN;
  const d2 = N - u - 1;
  return ncfUpper(fInv(1 - alpha, u, d2), u, d2, f2 * N);
}
/** Chi-square test (goodness of fit or contingency table): power with N in total, df, Cohen's w (λ = w²N). */
export function powerChisq(N: number, w: number, df: number, alpha = 0.05): number {
  if (!(df >= 1) || !(N > 0) || !(w > 0)) return NaN;
  return ncx2Upper(chi2Inv(1 - alpha, df), df, w * w * N);
}
/** Pearson correlation different from 0: power with n pairs (R pwr.r.test: Fisher z with the r/(2(n−1)) bias term). */
export function powerCorr(n: number, r: number, alpha = 0.05, sides: 1 | 2 = 2): number {
  r = Math.abs(r);
  if (!(n > 3) || !(r > 0 && r < 1)) return NaN;
  const t = tInv(1 - alpha / sides, n - 2), rc = Math.sqrt((t * t) / (t * t + n - 2));
  const zr = Math.atanh(r) + r / (2 * (n - 1)), zrc = Math.atanh(rc), s = Math.sqrt(n - 3);
  return sides === 1 ? normCdf((zr - zrc) * s) : normCdf((zr - zrc) * s) + normCdf((-zr - zrc) * s);
}
