// Upper limits and intervals for a counting experiment: n observed events, background b (with an
// uncertainty), a signal that adds s events. Plain TypeScript, no DOM.
// Methods: classical Neyman (Cousins-Highland smearing of b), Feldman-Cousins unified intervals,
// CLs (Read 2002; counting statistic, or the profile likelihood ratio q~ by toys or by the asymptotic
// formulas of Cowan, Cranmer, Gross, Vitells 2011), Bayesian (flat or Jeffreys prior), Rolke profile
// likelihood (Rolke, Lopez, Conrad 2005), plus discovery significance (Asimov, Li-Ma).
import { logGamma, normCdf, normInv } from './stats.ts';
import { rng } from './optimisation-solver.ts';

export type NuisKind = 'none' | 'gauss' | 'lognormal' | 'gamma';
/** Background estimate b with uncertainty db and how that uncertainty is shaped. */
export type Nuis = { kind: NuisKind; b: number; db: number; k?: number; tau?: number; lnMu?: number };

const kindOf = (nu: Nuis): NuisKind => (nu.kind === 'none' || !(nu.db > 0) || (nu.kind !== 'gamma' && !(nu.b > 0) && nu.kind === 'lognormal') ? 'none' : nu.kind);

// ---------- Poisson pieces ----------
export function logPois(n: number, l: number): number {
  if (l <= 0) return n === 0 ? 0 : -Infinity;
  return n * Math.log(l) - l - logGamma(n + 1);
}
export const pois = (n: number, l: number) => Math.exp(logPois(n, l));

/** The background as a weighted grid of values (weights add to 1), for smearing the Poisson mean. */
export function bGrid(nu: Nuis): { b: Float64Array; w: Float64Array } {
  const kind = kindOf(nu);
  if (kind === 'none') return { b: Float64Array.of(Math.max(0, nu.b)), w: Float64Array.of(1) };
  const N = 240, b = new Float64Array(N), w = new Float64Array(N);
  let lo: number, hi: number, pdf: (x: number) => number;
  if (kind === 'gauss') { lo = Math.max(0, nu.b - 7 * nu.db); hi = nu.b + 7 * nu.db; pdf = (x) => Math.exp(-0.5 * ((x - nu.b) / nu.db) ** 2); }
  else if (kind === 'lognormal') {
    const s2 = Math.log(1 + (nu.db / nu.b) ** 2), mu = nu.lnMu ?? Math.log(nu.b) - s2 / 2, sd = Math.sqrt(s2);
    lo = Math.exp(mu - 7 * sd); hi = Math.exp(mu + 7 * sd); pdf = (x) => (x > 0 ? Math.exp(-0.5 * ((Math.log(x) - mu) / sd) ** 2) / x : 0);
  } else {
    const [k, tau] = gammaPars(nu);
    lo = 0; hi = Math.max((k + 12 * Math.sqrt(k) + 5) / tau, 1e-9);
    pdf = (x) => (x > 0 ? Math.exp((k - 1) * Math.log(x) - tau * x) : 0);
    // integrable spike at 0 when k < 1: use cell masses by the midpoint of a square-root grid
    if (k < 1) { for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N, x0 = hi * u0 ** 3, x1 = hi * u1 ** 3; b[i] = (x0 + x1) / 2; w[i] = Math.max(x1 ** k - x0 ** k, 0) / k; } return norm(b, w); }
  }
  for (let i = 0; i < N; i++) { b[i] = lo + ((i + 0.5) * (hi - lo)) / N; w[i] = pdf(b[i]); }
  return norm(b, w);
}
function norm(b: Float64Array, w: Float64Array) { let s = 0; for (const v of w) s += v; for (let i = 0; i < w.length; i++) w[i] /= s || 1; return { b, w }; }
function gammaPars(nu: Nuis): [number, number] {
  if (nu.k !== undefined && nu.tau !== undefined) return [nu.k, nu.tau];
  return [(nu.b / nu.db) ** 2, nu.b / (nu.db * nu.db)];
}

type G = { b: Float64Array; w: Float64Array };
/** P(N = n) when the signal mean is s and the background is smeared. */
const LG: number[] = [];
const lgFact = (n: number) => (n < 400 ? (LG[n] ?? (LG[n] = logGamma(n + 1))) : logGamma(n + 1));
export function pmfM(n: number, s: number, g: G): number {
  const lg = lgFact(n); let t = 0;
  for (let j = 0; j < g.b.length; j++) { const l = s + g.b[j]; t += g.w[j] * (l <= 0 ? (n === 0 ? 1 : 0) : Math.exp(n * Math.log(l) - l - lg)); }
  return t;
}
export function cdfM(n: number, s: number, g: G): number { let t = 0; for (let k = 0; k <= n; k++) t += pmfM(k, s, g); return Math.min(1, t); }
export function sfM(n: number, s: number, g: G): number { // P(N >= n)
  if (n <= 0) return 1;
  return Math.max(0, 1 - cdfM(n - 1, s, g));
}

function bisect(f: (x: number) => number, a: number, b: number, it = 90): number {
  let fa = f(a);
  for (let i = 0; i < it; i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; }
  return (a + b) / 2;
}
/** Smallest s >= 0 such that f(s) <= 0 for a decreasing f; hi is grown until it holds. */
function rootDecreasing(f: (s: number) => number, start: number): number {
  if (f(0) <= 0) return 0;
  let hi = Math.max(start, 1);
  for (let i = 0; i < 80 && f(hi) > 0; i++) hi *= 2;
  return bisect(f, 0, hi);
}

// ---------- classical (Neyman) ----------
export type Interval = { lo: number; hi: number };
/** One-sided classical upper limit: P(N <= n | s) = 1 - CL. Returns 0 when even s = 0 is that unlikely. */
export function classicalUpper(n: number, nu: Nuis, CL: number): number {
  const g = bGrid(nu), a = 1 - CL;
  return rootDecreasing((s) => cdfM(n, s, g) - a, n + 5);
}
/** Central classical interval: tails of (1 - CL) / 2 each. */
export function classicalCentral(n: number, nu: Nuis, CL: number): Interval {
  const g = bGrid(nu), a = (1 - CL) / 2;
  const hi = rootDecreasing((s) => cdfM(n, s, g) - a, n + 5);
  let lo = 0;
  if (n > 0 && sfM(n, 0, g) < a) lo = bisect((s) => sfM(n, s, g) - a, 0, n + 10 + 5 * Math.sqrt(n)); // P(N >= n | s) rises with s
  return { lo, hi };
}

// ---------- Feldman-Cousins ----------
export type FC = { lo: number[]; hi: number[]; belt: { mu: number[]; nlo: number[]; nhi: number[] }; step: number; muMax: number };
/**
 * Feldman and Cousins (1998) intervals for every observed n from 0 to nmax at once.
 * The signal mean is scanned on a grid; at each value the outcomes are ranked by
 * P(n | s + b) / P(n | s_best + b) and added until they hold CL of the probability.
 */
export function fcTable(nu: Nuis, CL: number, nmax: number, step = 0): FC {
  const g = bGrid(nu), muMax = nmax + 6 * Math.sqrt(nmax + 1) + 12;
  const h = step > 0 ? step : g.b.length > 1 ? muMax / 2500 : Math.min(0.005, muMax / 2000) === 0.005 && muMax <= 20 ? 0.005 : muMax / 4000;
  const Kmax = Math.ceil(muMax + nu.b + 8 * Math.sqrt(muMax + nu.b + 1) + 25);
  const best = new Float64Array(Kmax + 1);
  for (let k = 0; k <= Kmax; k++) {
    if (g.b.length === 1) best[k] = pois(k, Math.max(k, g.b[0]));
    else { let p = pmfM(k, 0, g), s = 0; const top = k + 6 + 4 * Math.sqrt(k + 1); for (let i = 1; i <= 200; i++) { const v = pmfM(k, (top * i) / 200, g); if (v > p) { p = v; s = (top * i) / 200; } } void s; best[k] = p; }
  }
  const lo = new Array(nmax + 1).fill(Infinity), hi = new Array(nmax + 1).fill(-Infinity);
  const belt = { mu: [] as number[], nlo: [] as number[], nhi: [] as number[] };
  const nsteps = Math.round(muMax / h), pm = new Float64Array(Kmax + 1), idx: number[] = [];
  for (let i = 0; i <= nsteps; i++) {
    const mu = i * h;
    const K = Math.min(Kmax, Math.ceil(mu + nu.b + 8 * Math.sqrt(mu + nu.b + 1) + 25));
    idx.length = 0;
    for (let k = 0; k <= K; k++) { pm[k] = pmfM(k, mu, g); idx.push(k); }
    idx.sort((a, b) => pm[b] / best[b] - pm[a] / best[a]);
    let cum = 0, a = Infinity, z = -Infinity;
    for (const k of idx) {
      cum += pm[k]; if (k < a) a = k; if (k > z) z = k;
      if (k <= nmax) { if (mu < lo[k]) lo[k] = mu; hi[k] = mu; }
      if (cum >= CL) break;
    }
    if (i % Math.max(1, Math.round(nsteps / 150)) === 0) { belt.mu.push(mu); belt.nlo.push(a); belt.nhi.push(z); }
  }
  return { lo, hi, belt, step: h, muMax };
}
/**
 * Feldman-Cousins interval for one observed n. `sided` says what came back: 'two-sided' when the lower end is above 0 (the data
 * favour a signal, so this is a real interval), 'one-sided' when the lower end is 0 (an upper limit). Feldman-Cousins switches
 * between the two by itself depending on n.
 */
export function fcInterval(n: number, nu: Nuis, CL: number): Interval & { step: number; sided: Sided } {
  const t = fcTable(nu, CL, n);
  const lo = t.lo[n] === Infinity ? 0 : t.lo[n];
  return { lo, hi: t.hi[n] === -Infinity ? 0 : t.hi[n], step: t.step, sided: lo > 0 ? 'two-sided' : 'one-sided' };
}
/** 'one-sided' = an upper limit (the lower end is 0 by construction or by result); 'two-sided' = a genuine interval with a lower end above 0. */
export type Sided = 'one-sided' | 'two-sided';

// ---------- CLs with the counting statistic ----------
export function clsCount(n: number, s: number, nu: Nuis): { clsb: number; clb: number; cls: number } {
  const g = bGrid(nu), clsb = cdfM(n, s, g), clb = cdfM(n, 0, g);
  return { clsb, clb, cls: clb > 0 ? clsb / clb : 1 };
}
export function clsCountUpper(n: number, nu: Nuis, CL: number): number {
  const g = bGrid(nu), clb = cdfM(n, 0, g), a = 1 - CL;
  return rootDecreasing((s) => (clb > 0 ? cdfM(n, s, g) / clb : 1) - a, n + 5);
}

// ---------- Bayesian ----------
export type Prior = 'flat' | 'jeffreys';
/** Posterior of the signal mean s on a grid in u = sqrt(s) (so a 1/sqrt(s) prior is smooth). */
export function posterior(n: number, nu: Nuis, prior: Prior, points = 2400): { s: Float64Array; p: Float64Array; cdf: Float64Array } {
  const g = bGrid(nu);
  let smax = n + nu.b + 12 * Math.sqrt(n + nu.b + 1) + 30;
  for (let tries = 0; tries < 6; tries++) {
    const u = (i: number) => (Math.sqrt(smax) * (i + 0.5)) / points;
    const s = new Float64Array(points), p = new Float64Array(points);
    let tot = 0;
    for (let i = 0; i < points; i++) {
      s[i] = u(i) ** 2;
      const pri = prior === 'jeffreys' ? 1 / Math.sqrt(s[i] + Math.max(nu.b, 1e-12)) : 1;
      p[i] = pmfM(n, s[i], g) * pri * 2 * u(i); tot += p[i];
    }
    const cdf = new Float64Array(points); let c = 0;
    for (let i = 0; i < points; i++) { c += p[i] / tot; cdf[i] = c; }
    if (p[points - 1] / tot < 1e-5 || tries === 5) return { s, p: p.map((v) => v / tot), cdf };
    smax *= 2.5;
  }
  throw new Error('unreachable');
}
function quantileFromCdf(s: Float64Array, cdf: Float64Array, q: number): number {
  if (q <= 0) return 0;
  // cdf[i] is the mass up to the right edge of cell i; s holds cell midpoints in sqrt(s), so rebuild the edges
  const n = s.length, edge = (i: number) => (i < 0 ? 0 : ((i + 1) / n) ** 2 * (s[n - 1] / ((n - 0.5) / n) ** 2));
  let i = 0; while (i < n - 1 && cdf[i] < q) i++;
  const c0 = i ? cdf[i - 1] : 0, s0 = edge(i - 1), s1 = edge(i);
  return cdf[i] > c0 ? s0 + ((s1 - s0) * (q - c0)) / (cdf[i] - c0) : s1;
}
export function bayesUpper(n: number, nu: Nuis, CL: number, prior: Prior): number {
  const { s, cdf } = posterior(n, nu, prior); return quantileFromCdf(s, cdf, CL);
}
export function bayesCentral(n: number, nu: Nuis, CL: number, prior: Prior): Interval {
  const { s, cdf } = posterior(n, nu, prior); return { lo: quantileFromCdf(s, cdf, (1 - CL) / 2), hi: quantileFromCdf(s, cdf, (1 + CL) / 2) };
}

// ---------- profile likelihood ----------
/** ln of the constraint on the background (constants dropped). */
function consTerm(nu: Nuis): { c: (b: number) => number; mode: number } {
  const kind = kindOf(nu);
  if (kind === 'gauss') return { c: (b) => -0.5 * ((b - nu.b) / nu.db) ** 2, mode: nu.b };
  if (kind === 'gamma') { const [k, tau] = gammaPars(nu); return { c: (b) => (b > 0 ? (k > 0 ? k * Math.log(tau * b) : 0) - tau * b : k > 0 ? -Infinity : 0), mode: k / tau }; }
  if (kind === 'lognormal') { const s2 = Math.log(1 + (nu.db / nu.b) ** 2), mu = nu.lnMu ?? Math.log(nu.b) - s2 / 2; return { c: (b) => (b > 0 ? -0.5 * ((Math.log(b) - mu) ** 2) / s2 - Math.log(b) : -Infinity), mode: Math.exp(mu - s2) }; }
  return { c: () => 0, mode: nu.b };
}
export function lnL(n: number, s: number, b: number, nu: Nuis): number {
  const m = s + b;
  if (m < 0) return -Infinity;
  const t = n > 0 ? (m > 0 ? n * Math.log(m) : -Infinity) : 0;
  const c = consTerm(nu).c(b);
  return t - m + (kindOf(nu) === 'none' ? 0 : c);
}
/** The background value that maximises the likelihood for a given signal s ("profiling"). */
export function profileB(n: number, s: number, nu: Nuis): number {
  const kind = kindOf(nu);
  if (kind === 'none') return Math.max(0, nu.b);
  if (kind === 'gauss') {
    const v = nu.db * nu.db, B = s - nu.b + v, C = nu.b * s + v * (n - s), disc = B * B + 4 * C;
    const cands = [0]; if (disc >= 0) { const r = Math.sqrt(disc); cands.push((-B + r) / 2, (-B - r) / 2); }
    let bb = 0, bl = -Infinity;
    for (const c of cands) if (c >= 0 && s + c >= 0) { const l = lnL(n, s, c, nu); if (l > bl) { bl = l; bb = c; } }
    return bb;
  }
  if (kind === 'gamma') {
    const [k, tau] = gammaPars(nu), A = n + k - (1 + tau) * s;
    return (A + Math.sqrt(A * A + 4 * (1 + tau) * k * s)) / (2 * (1 + tau));
  }
  // log-normal: golden section on ln b
  const cons = consTerm(nu);
  let a = Math.log(Math.max(cons.mode * 1e-3, 1e-12)) - 6, z = Math.log(n + s + nu.b * 5 + 10), phi = (Math.sqrt(5) - 1) / 2;
  let x1 = z - phi * (z - a), x2 = a + phi * (z - a), f1 = lnL(n, s, Math.exp(x1), nu), f2 = lnL(n, s, Math.exp(x2), nu);
  for (let i = 0; i < 90; i++) {
    if (f1 > f2) { z = x2; x2 = x1; f2 = f1; x1 = z - phi * (z - a); f1 = lnL(n, s, Math.exp(x1), nu); }
    else { a = x1; x1 = x2; f1 = f2; x2 = a + phi * (z - a); f2 = lnL(n, s, Math.exp(x2), nu); }
  }
  return Math.exp((a + z) / 2);
}
export const lnLprof = (n: number, s: number, nu: Nuis) => lnL(n, s, profileB(n, s, nu), nu);
/** Best fit with s >= 0: the signal, its background and the log-likelihood there. */
export function bestFit(n: number, nu: Nuis): { s: number; b: number; l: number; sRaw: number } {
  const mode = consTerm(nu).mode, raw = n - mode;
  if (raw >= 0) return { s: raw, sRaw: raw, b: mode, l: lnL(n, raw, mode, nu) };
  const b = profileB(n, 0, nu); return { s: 0, sRaw: raw, b, l: lnL(n, 0, b, nu) };
}

/** Rolke-Lopez-Conrad profile-likelihood limit: where 2 (lnL_max - lnL_profile(s)) reaches z^2. */
export function rolke(n: number, nu: Nuis, CL: number, twoSided = false): Interval & { best: number } {
  const bf = bestFit(n, nu), z = normInv(twoSided ? (1 + CL) / 2 : CL), z2 = z * z;
  const f = (s: number) => 2 * (bf.l - lnLprof(n, s, nu)) - z2;
  let hi = Math.max(bf.s, 1) * 1.5 + 2;
  for (let i = 0; i < 80 && f(hi) < 0; i++) hi *= 2;
  const up = bisect(f, bf.s, hi);
  let lo = 0;
  if (twoSided && bf.s > 0 && f(0) > 0) lo = bisect(f, 0, bf.s);
  return { lo, hi: up, best: bf.s };
}

// ---------- CLs with the profile likelihood ratio (asymptotic and toys) ----------
/** q~_mu for the data n: 0 if the best fit is above mu, otherwise twice the drop in ln L going to mu. */
export function qTilde(n: number, mu: number, nu: Nuis): number {
  const bf = bestFit(n, nu);
  if (bf.s > mu) return 0;
  return Math.max(0, 2 * (bf.l - lnLprof(n, mu, nu)));
}
/** The Asimov data set for the background-only case: n = b with the constraint at its centre. */
function asimovNu(nu: Nuis): Nuis {
  if (kindOf(nu) === 'lognormal') { const s2 = Math.log(1 + (nu.db / nu.b) ** 2); return { ...nu, lnMu: Math.log(nu.b) + s2 }; }
  return nu;
}
export function qAsimov(mu: number, nu: Nuis): number { const a = asimovNu(nu); return qTilde(a.b, mu, a); }

/** CLs from the asymptotic formulas of Cowan et al. (2011) for q~_mu. */
export function clsAsymptotic(n: number, mu: number, nu: Nuis): { clsb: number; clb: number; cls: number } {
  if (mu <= 0) return { clsb: 1, clb: 1, cls: 1 };
  const qa = Math.max(qAsimov(mu, nu), 1e-300), q = qTilde(n, mu, nu), sigma = mu / Math.sqrt(qa), lim = (mu * mu) / (sigma * sigma);
  let clsb: number, clb: number;
  if (q <= lim) { clsb = 1 - normCdf(Math.sqrt(q)); clb = normCdf(Math.sqrt(qa) - Math.sqrt(q)); }
  else { const t = (q + lim) / (2 * mu / sigma); clsb = 1 - normCdf(t); clb = normCdf((lim - q) / (2 * mu / sigma)); }
  return { clsb, clb, cls: clb > 0 ? clsb / clb : 1 };
}
export function clsAsymptoticUpper(n: number, nu: Nuis, CL: number): number {
  const a = 1 - CL;
  return rootDecreasing((s) => clsAsymptotic(n, s, nu).cls - a, n + 5);
}
/** Median expected limit and its bands (N = -2..2) for background-only data, asymptotic (Cowan et al. 2011, eq. 100 and after). */
export function asymptoticExpected(nu: Nuis, CL: number): { m2: number; m1: number; med: number; p1: number; p2: number } {
  const a = 1 - CL, out: number[] = [];
  for (const N of [-2, -1, 0, 1, 2]) {
    const target = normInv(1 - a * normCdf(N)) + N;
    // fixed point mu = sigma(mu) * target, with sigma(mu) = mu / sqrt(q_A(mu))
    const f = (mu: number) => mu / Math.sqrt(Math.max(qAsimov(mu, nu), 1e-300)) * target - mu;
    let hi = Math.max(1, nu.b) * 2 + 3; for (let i = 0; i < 60 && f(hi) > 0; i++) hi *= 2;
    out.push(bisect((x) => -f(x), 1e-9, hi));
  }
  return { m2: out[0], m1: out[1], med: out[2], p1: out[3], p2: out[4] };
}

function poissonDraw(lam: number, u: () => number, nrm: () => number): number {
  if (lam <= 0) return 0;
  if (lam < 30) { const L = Math.exp(-lam); let k = 0, p = 1; do { k++; p *= u(); } while (p > L); return k - 1; }
  const sl = Math.sqrt(lam), ll = Math.log(lam), b = 0.931 + 2.53 * sl, a = -0.059 + 0.02483 * b, ia = 1.1239 + 1.1328 / (b - 3.4), vr = 0.9277 - 3.6224 / (b - 2);
  for (;;) {
    const U = u() - 0.5, V = u(), us = 0.5 - Math.abs(U), k = Math.floor(((2 * a) / us + b) * U + lam + 0.43);
    if (us >= 0.07 && V <= vr) return k;
    if (k < 0 || (us < 0.013 && V > us)) continue;
    if (Math.log(V) + Math.log(ia) - Math.log(a / (us * us) + b) <= -lam + k * ll - logGamma(k + 1)) return k;
  }
  void nrm;
}
/** A new constraint centre for a toy experiment whose true background is bt. */
function resampleNu(nu: Nuis, bt: number, R: { u: () => number; n: () => number }): Nuis {
  const kind = kindOf(nu);
  if (kind === 'gauss') return { ...nu, b: Math.max(0, bt + nu.db * R.n()) };
  if (kind === 'gamma') { const [, tau] = gammaPars(nu), m = poissonDraw(bt * tau, R.u, R.n); return { kind: 'gamma', b: m / tau, db: Math.sqrt(m) / tau, k: m, tau }; }
  if (kind === 'lognormal') { const s2 = Math.log(1 + (nu.db / nu.b) ** 2); return { ...nu, b: Math.max(bt * Math.exp(Math.sqrt(s2) * R.n() - s2 / 2), 1e-12), lnMu: undefined }; }
  return nu;
}
/** CLs for signal mean s by toy experiments (profile construction: nuisance fixed at its best value for the data). */
export function clsToys(n: number, s: number, nu: Nuis, ntoys: number, seed: number): { clsb: number; clb: number; cls: number; qobs: number } {
  const qobs = qTilde(n, s, nu), R = rng(seed), bSB = profileB(n, s, nu), bB = profileB(n, 0, nu);
  let nsb = 0, nb = 0;
  for (let i = 0; i < ntoys; i++) {
    const nu1 = resampleNu(nu, bSB, R), n1 = poissonDraw(s + bSB, R.u, R.n);
    if (qTilde(n1, s, nu1) >= qobs - 1e-9) nsb++;
    const nu2 = resampleNu(nu, bB, R), n2 = poissonDraw(bB, R.u, R.n);
    if (qTilde(n2, s, nu2) >= qobs - 1e-9) nb++;
  }
  const clsb = nsb / ntoys, clb = nb / ntoys;
  return { clsb, clb, cls: clb > 0 ? clsb / clb : 1, qobs };
}
/** Upper limit from toys: scan s around the asymptotic answer and interpolate ln CLs to the target. */
export function clsToysUpper(n: number, nu: Nuis, CL: number, ntoys: number, seed: number, onPoint?: (s: number, cls: number) => void): number {
  const a = 1 - CL, s0 = Math.max(clsAsymptoticUpper(n, nu, CL), 0.05), pts: [number, number][] = [];
  const ev = (s: number) => { const c = clsToys(n, s, nu, ntoys, seed).cls; pts.push([s, c]); onPoint?.(s, c); return c; };
  let lo = s0, clo = ev(lo);
  if (clo <= a) { // go down until CLs is above the target
    for (let i = 0; i < 12 && clo <= a; i++) { lo *= 0.6; clo = ev(lo); if (lo < 1e-6) return 0; }
  }
  let hi = lo * 1.25, chi = ev(hi);
  for (let i = 0; i < 20 && chi > a; i++) { lo = hi; clo = chi; hi *= 1.4; chi = ev(hi); }
  for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2, cm = ev(m); if (cm > a) { lo = m; clo = cm; } else { hi = m; chi = cm; } }
  if (clo <= 0 || chi <= 0 || clo === chi) return (lo + hi) / 2;
  const t = (Math.log(clo) - Math.log(a)) / (Math.log(clo) - Math.log(chi));
  return lo + Math.min(1, Math.max(0, t)) * (hi - lo);
}

// ---------- expected limits and the Brazil band ----------
export type MethodId = 'classical' | 'fc' | 'cls' | 'clsasym' | 'clstoys' | 'bayes-flat' | 'bayes-jeffreys' | 'rolke';
/** Upper limit for one observed n by a method (fc returns the upper end of the unified interval). */
export function upperLimit(method: MethodId, n: number, nu: Nuis, CL: number): number {
  switch (method) {
    case 'classical': return classicalUpper(n, nu, CL);
    case 'fc': return fcInterval(n, nu, CL).hi;
    case 'cls': return clsCountUpper(n, nu, CL);
    case 'clsasym': return clsAsymptoticUpper(n, nu, CL);
    case 'clstoys': return clsAsymptoticUpper(n, nu, CL);
    case 'bayes-flat': return bayesUpper(n, nu, CL, 'flat');
    case 'bayes-jeffreys': return bayesUpper(n, nu, CL, 'jeffreys');
    case 'rolke': return rolke(n, nu, CL, false).hi;
  }
}
/**
 * The result of a method for one observed n, with the kind of answer it is. Every method here gives an upper limit (`sided: 'one-sided'`, lo = 0)
 * except Feldman-Cousins, which gives a two-sided interval (lo > 0) when the count is high enough to indicate a signal and an upper limit otherwise.
 */
export function limitWithKind(method: MethodId, n: number, nu: Nuis, CL: number): Interval & { sided: Sided; label: string } {
  if (method === 'fc') { const r = fcInterval(n, nu, CL); return { lo: r.lo, hi: r.hi, sided: r.sided, label: r.sided === 'two-sided' ? 'two-sided interval' : 'one-sided upper limit (lower end 0)' }; }
  return { lo: 0, hi: upperLimit(method, n, nu, CL), sided: 'one-sided', label: 'one-sided upper limit' };
}
export type Expected = { m2: number; m1: number; med: number; p1: number; p2: number };
/** Expected upper limit for background-only data: the limit for every outcome n, weighted by its probability (exact, no toys). */
export function expectedLimits(method: MethodId, nu: Nuis, CL: number): Expected {
  if (method === 'clsasym' || method === 'clstoys') return asymptoticExpected(nu, CL);
  const g = bGrid(nu);
  let nmax = Math.ceil(nu.b + 7 * Math.sqrt(nu.b + 1) + 12);
  let lims: number[];
  if (method === 'fc') { const t = fcTable(nu, CL, nmax); lims = t.hi.map((h) => (h === -Infinity ? 0 : h)); }
  else { lims = []; for (let k = 0; k <= nmax; k++) lims.push(upperLimit(method, k, nu, CL)); }
  const items = lims.map((l, k) => ({ l, p: pmfM(k, 0, g) })).sort((a, b) => a.l - b.l);
  const total = items.reduce((s, i) => s + i.p, 0);
  const q = (x: number) => { let c = 0; for (const it of items) { c += it.p / total; if (c >= x - 1e-12) return it.l; } return items[items.length - 1].l; };
  return { m2: q(0.0227501), m1: q(0.158655), med: q(0.5), p1: q(0.841345), p2: q(0.97725) };
}

// ---------- significance ----------
/** Asimov (median) discovery significance for signal s over background b, with an optional background uncertainty db (Cowan et al. 2011, eq. 97). */
export function zAsimov(s: number, b: number, db = 0): number {
  if (!(s > 0) || !(b > 0)) return NaN;
  if (!(db > 0)) return Math.sqrt(2 * ((s + b) * Math.log(1 + s / b) - s));
  const v = db * db, t1 = (s + b) * Math.log(((s + b) * (b + v)) / (b * b + (s + b) * v)), t2 = (b * b / v) * Math.log(1 + (v * s) / (b * (b + v)));
  return Math.sqrt(2 * (t1 - t2));
}
/** Li and Ma (1983) eq. 17: significance of n_on counts against n_off counts taken with relative exposure alpha. */
export function liMa(non: number, noff: number, alpha: number): number {
  const t1 = non > 0 ? non * Math.log(((1 + alpha) / alpha) * (non / (non + noff))) : 0;
  const t2 = noff > 0 ? noff * Math.log((1 + alpha) * (noff / (non + noff))) : 0;
  const v = 2 * (t1 + t2); const z = Math.sqrt(Math.max(v, 0));
  return non * (1) >= alpha * noff ? z : -z;
}
/** Observed p-value of n events or more when only background (smeared) is present, and its Z. */
export function pValue(n: number, nu: Nuis): number { return sfM(n, 0, bGrid(nu)); }
export const zFromP = (p: number) => (p <= 0 ? Infinity : p >= 1 ? -Infinity : -normInv(p));
/** Probability of at least one such excess anywhere among `trials` independent places (look-elsewhere). */
export const globalP = (p: number, trials: number) => (trials <= 1 ? p : -Math.expm1(trials * Math.log1p(-Math.min(p, 1 - 1e-16))));
/** Observed significance of n against a known b by the profile likelihood ratio, q0 = 2 (n ln(n/b) - (n - b)) for n > b. */
export function zObserved(n: number, b: number): number { return n > b && b > 0 ? Math.sqrt(2 * (n * Math.log(n / b) - (n - b))) : 0; }

/** Expected-limit curves over a table of points (mass-like x, b, db, efficiency, optional observed n). */
export type ScanPoint = { x: number; b: number; db: number; eff: number; n?: number };
export type ScanRow = { x: number; obs?: number; exp: Expected; eff: number };
export function scanPoint(method: MethodId, kind: NuisKind, p: ScanPoint, CL: number): ScanRow {
  const nu: Nuis = { kind, b: p.b, db: p.db };
  const exp = expectedLimits(method, nu, CL);
  return { x: p.x, exp, eff: p.eff, obs: p.n === undefined ? undefined : upperLimit(method, Math.round(p.n), nu, CL) };
}

// ---------------------------------------------------------------- from events to a branching ratio or cross-section
/**
 * 'ses': you know the single-event sensitivity SES (the branching ratio that gives one expected signal event, = 1 / (N_parent x efficiency)).
 * 'parent': you know the number of parent decays N and the signal efficiency x acceptance eps, so SES = 1 / (N eps).
 * 'xsec': a production cross-section from the efficiency x acceptance eps and the integrated luminosity L, so one event is sigma = 1 / (eps L) (units of 1 / L).
 * `sys` is the relative systematic on that normalisation (0.09 = 9 %). It is folded in the way many papers do: the limit is multiplied by (1 + sys), a slightly conservative shortcut for the Gaussian smearing of the normalisation.
 */
export type NormIn = { mode: 'ses' | 'parent' | 'xsec'; ses?: number; nParent?: number; eff?: number; lumi?: number; sys?: number };
export function normPerEvent(i: NormIn): { perEvent: number; factor: number } {
  const pos = (v: number | undefined, what: string) => { if (!(typeof v === 'number' && Number.isFinite(v) && v > 0)) throw new Error(`Type a ${what} above 0.`); return v; };
  const sys = i.sys ?? 0; if (!(Number.isFinite(sys) && sys >= 0 && sys < 10)) throw new Error('Type the systematic as a fraction from 0 up (0.09 means 9 %).');
  let per: number;
  if (i.mode === 'ses') per = pos(i.ses, 'single-event sensitivity');
  else if (i.mode === 'parent') { const e = pos(i.eff, 'efficiency'); if (e > 1) throw new Error('The efficiency is a fraction from 0 to 1.'); per = 1 / (pos(i.nParent, 'number of parent decays') * e); }
  else per = 1 / (pos(i.eff, 'efficiency') * pos(i.lumi, 'luminosity'));
  return { perEvent: per, factor: 1 + sys };
}
/** The limit in events turned into a limit on the branching ratio (or cross-section): N_up x per-event value x (1 + sys). */
export function limitInUnits(nUp: number, i: NormIn): number { const p = normPerEvent(i); return nUp * p.perEvent * p.factor; }
