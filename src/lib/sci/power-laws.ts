// Power-law fitting, no DOM, after Clauset, Shalizi and Newman (2009), "Power-law distributions in empirical data", SIAM Review 51, 661-703.
// Continuous: p(x) = (a-1)/xmin (x/xmin)^-a, MLE a = 1 + n / sum ln(x/xmin). Discrete: p(x) = x^-a / zeta(a, xmin), MLE by search.
// xmin is the value (among candidates) that minimises the Kolmogorov-Smirnov distance. Checked in tests/eqviz2/power-laws.mjs.
import { rng, normCdf, normPdf } from './distributions.ts';
import { normSf } from './hyptest.ts';
export { rng };

// ---------- Hurwitz zeta by Euler-Maclaurin ----------
const B2J = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66, -691 / 2730];
export function zetaH(s: number, a: number): number {
  const N = 12; let sum = 0; for (let k = 0; k < N; k++) sum += Math.pow(a + k, -s);
  const x = a + N; sum += Math.pow(x, 1 - s) / (s - 1) + 0.5 * Math.pow(x, -s);
  let fact = 1, poch = s; // B_{2j}/(2j)! * s(s+1)...(s+2j-2) x^(-s-2j+1)
  for (let j = 1; j <= B2J.length; j++) { fact *= (2 * j - 1) * (2 * j); if (j > 1) poch *= (s + 2 * j - 3) * (s + 2 * j - 2); sum += (B2J[j - 1] / fact) * poch * Math.pow(x, -s - 2 * j + 1); }
  return sum;
}

// ---------- Reading data ----------
export function parseNumbers(text: string): { values: number[]; skipped: number; nonpositive: number } {
  const values: number[] = []; let skipped = 0, nonpositive = 0;
  for (const w of text.replace(/(\d),(?=\d{3}(\D|$))/g, '$1').split(/[\s,;]+/)) { if (!w) continue; const v = Number(w.replace(/^[$£€]/, '')); if (!Number.isFinite(v)) skipped++; else if (v <= 0) nonpositive++; else values.push(v); }
  return { values, skipped, nonpositive };
}
/** Frequency of each word (letters and apostrophes, lower case): returns the counts, biggest first, and the words. */
export function wordCounts(text: string): { counts: number[]; words: string[] } {
  const m = new Map<string, number>(); for (const w of text.toLowerCase().match(/[a-zÀ-ɏ]+(?:'[a-z]+)?/g) ?? []) m.set(w, (m.get(w) ?? 0) + 1);
  const e = [...m.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); return { counts: e.map((x) => x[1]), words: e.map((x) => x[0]) };
}
export const isWhole = (v: ArrayLike<number>) => { for (let i = 0; i < v.length; i++) if (!Number.isInteger(v[i])) return false; return true; };

// ---------- Fitting ----------
export type Fit = { alpha: number; se: number; n: number; xmin: number; D: number; loglik: number };
const ln = Math.log;
/** Log-likelihood of the discrete power law for given alpha, using n, sum ln x and zeta. */
const dll = (a: number, n: number, sl: number, xmin: number) => -n * ln(zetaH(a, xmin)) - a * sl;
function discreteAlpha(n: number, sl: number, xmin: number): number {
  let lo = 1.0001, hi = 12; const g = 0.6180339887;
  let x1 = hi - g * (hi - lo), x2 = lo + g * (hi - lo), f1 = dll(x1, n, sl, xmin), f2 = dll(x2, n, sl, xmin);
  for (let i = 0; i < 60; i++) { if (f1 < f2) { lo = x1; x1 = x2; f1 = f2; x2 = lo + g * (hi - lo); f2 = dll(x2, n, sl, xmin); } else { hi = x2; x2 = x1; f2 = f1; x1 = hi - g * (hi - lo); f1 = dll(x1, n, sl, xmin); } }
  return (lo + hi) / 2;
}
/** Model CDF of the fitted power law at x (x >= xmin). */
export function plCdf(x: number, a: number, xmin: number, discrete: boolean): number { return discrete ? 1 - zetaH(a, Math.floor(x) + 1) / zetaH(a, xmin) : 1 - Math.pow(x / xmin, 1 - a); }
/** Survival function P(X >= x) of the fitted power law (x >= xmin). */
export function plSurv(x: number, a: number, xmin: number, discrete: boolean): number { return discrete ? zetaH(a, Math.ceil(x)) / zetaH(a, xmin) : Math.pow(x / xmin, 1 - a); }
/** Fit the tail x >= xmin of ascending data, return exponent, its standard error and the KS distance. */
export function fitTail(sorted: ArrayLike<number>, xmin: number, discrete: boolean, from?: number): Fit | null {
  const N = sorted.length; let i0 = from ?? 0; if (from === undefined) { let lo = 0, hi = N; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] < xmin) lo = m + 1; else hi = m; } i0 = lo; }
  const n = N - i0; if (n < 2) return null; let sl = 0; for (let i = i0; i < N; i++) sl += ln(sorted[i]);
  let a: number, se: number, ll: number;
  if (discrete) { a = discreteAlpha(n, sl, xmin); const h = 1e-3, f0 = dll(a, n, sl, xmin), c = (dll(a + h, n, sl, xmin) - 2 * f0 + dll(a - h, n, sl, xmin)) / (h * h); se = c < 0 ? 1 / Math.sqrt(-c) : NaN; ll = f0; }
  else { const s = sl - n * ln(xmin); if (!(s > 0)) return null; a = 1 + n / s; se = (a - 1) / Math.sqrt(n); ll = n * ln(a - 1) - n * ln(xmin) - a * (sl - n * ln(xmin)); }
  // KS distance between the empirical and the fitted tail cumulative curves, checked at each distinct tail value
  let D = 0;
  for (let i = i0; i < N; ) { let j = i; while (j < N && sorted[j] === sorted[i]) j++; const x = sorted[i], Fm1 = 1 - plSurv(x, a, xmin, discrete), F = plCdf(x, a, xmin, discrete); D = Math.max(D, Math.abs((i - i0) / n - Fm1), Math.abs((j - i0) / n - F)); i = j; }
  return { alpha: a, se, n, xmin, D, loglik: ll };
}
/** Candidate xmin values: spread over the ranks and over the value range, leaving at least minTail points above. */
export function candidates(sorted: ArrayLike<number>, minTail = 10, K = 70): number[] {
  // Exactly minTail numbers: the only tail is all of them. Fewer: no fit.
  const N = sorted.length, last = N - minTail; if (N === minTail) return [sorted[0]]; if (last < 1) return []; const set = new Set<number>();
  for (let j = 0; j < K / 2; j++) set.add(sorted[Math.floor((j * (last - 1)) / (K / 2 - 1))]);
  const lo = ln(sorted[0]), hi = ln(sorted[last - 1]); if (hi > lo) for (let j = 0; j < K / 2; j++) { const t = Math.exp(lo + ((hi - lo) * j) / (K / 2 - 1)); let a = 0, b = last - 1; while (a < b) { const m = (a + b) >> 1; if (sorted[m] < t) a = m + 1; else b = m; } set.add(sorted[a]); }
  return [...set].sort((x, y) => x - y);
}
/** The fewest points the fit will use in a tail (the scan and the page both need this many), and the size from which the estimate is reasonably steady (the usual advice: about 50). */
export const MIN_TAIL = 10, TRUST_TAIL = 50;
/** A plain warning for a tail of n points between MIN_TAIL and TRUST_TAIL (else null): the error bar is wide, and rival models cannot be told apart. */
export function tailWarning(n: number, alpha: number, se: number): string | null {
  if (n >= TRUST_TAIL) return null;
  const rng = Number.isFinite(se) ? ` The 95% range of the exponent is ${+(alpha - 1.96 * se).toPrecision(3)} to ${+(alpha + 1.96 * se).toPrecision(3)}.` : '';
  return `Only ${n} points are in the tail (the fit needs at least ${MIN_TAIL}; about ${TRUST_TAIL} or more make it steady), so treat the exponent as a rough estimate.${rng} The tests against the log-normal and exponential rivals have little power with so few points: "cannot tell" is the usual answer.`;
}
export type Scan = { best: Fit; table: { xmin: number; D: number; alpha: number }[] };
export function scan(sorted: ArrayLike<number>, discrete: boolean, xminFixed?: number): Scan | null {
  const cs = xminFixed !== undefined ? [xminFixed] : candidates(sorted); let best: Fit | null = null; const table: Scan['table'] = [];
  for (const c of cs) { const f = fitTail(sorted, c, discrete); if (!f || f.n < 10 || !Number.isFinite(f.alpha)) continue; table.push({ xmin: c, D: f.D, alpha: f.alpha }); if (!best || f.D < best.D) best = f; }
  return best ? { best, table } : null;
}

// ---------- Alternatives on the same tail, and Vuong's likelihood ratio ----------
export type Alt = { name: string; params: string; R: number; z: number; p: number; ll: number };
function nelder(f: (p: number[]) => number, x0: number[], steps: number[], iters = 160): number[] {
  const n = x0.length; let S = [x0.slice()]; for (let i = 0; i < n; i++) { const p = x0.slice(); p[i] += steps[i]; S.push(p); } let v = S.map(f);
  for (let it = 0; it < iters; it++) {
    const ord = S.map((_, i) => i).sort((a, b) => v[a] - v[b]); S = ord.map((i) => S[i]); v = ord.map((i) => v[i]);
    const c = Array.from({ length: n }, (_, k) => S.slice(0, n).reduce((s, p) => s + p[k], 0) / n), w = S[n];
    const rf = (t: number) => c.map((ck, k) => ck + t * (w[k] - ck)), r = rf(-1), fr = f(r);
    if (fr < v[0]) { const e = rf(-2), fe = f(e); if (fe < fr) { S[n] = e; v[n] = fe; } else { S[n] = r; v[n] = fr; } }
    else if (fr < v[n - 1]) { S[n] = r; v[n] = fr; }
    else { const k = rf(fr < v[n] ? -0.5 : 0.5), fk = f(k); if (fk < Math.min(fr, v[n])) { S[n] = k; v[n] = fk; } else for (let i = 1; i <= n; i++) { S[i] = S[0].map((s0, k2) => s0 + 0.5 * (S[i][k2] - s0)); v[i] = f(S[i]); } }
  }
  return S[v.indexOf(Math.min(...v))];
}
const lnPhi = (z: number) => ln(Math.max(normCdf(z), 1e-300));
/** Pointwise log-likelihoods of the tail under the power law, a truncated exponential and a truncated log-normal. */
export function compare(sorted: ArrayLike<number>, fit: Fit, discrete: boolean): { pl: Alt; exp: Alt; logn: Alt } {
  const N = sorted.length, tail: number[] = []; for (let i = 0; i < N; i++) if (sorted[i] >= fit.xmin) tail.push(sorted[i]); const n = tail.length, xm = fit.xmin, a = fit.alpha;
  const lpl = tail.map((x) => (discrete ? -a * ln(x) - ln(zetaH(a, xm)) : ln(a - 1) - ln(xm) - a * ln(x / xm)));
  const mean = tail.reduce((s, x) => s + x, 0) / n, lam = discrete ? ln(1 + 1 / Math.max(mean - xm, 1e-9)) : 1 / Math.max(mean - xm, 1e-12);
  const lex = tail.map((x) => (discrete ? ln(1 - Math.exp(-lam)) + lam * xm - lam * x : ln(lam) - lam * (x - xm)));
  const lx = tail.map(ln), mu0 = lx.reduce((s, x) => s + x, 0) / n, sd0 = Math.sqrt(lx.reduce((s, x) => s + (x - mu0) ** 2, 0) / n) || 1;
  const lnl = (p: number[]) => { const mu = p[0], s = Math.exp(p[1]); return tail.map((x, i) => discrete ? ln(Math.max(normCdf((ln(x + 0.5) - mu) / s) - normCdf((ln(x - 0.5) - mu) / s), 1e-300)) - lnPhi(-(ln(xm - 0.5) - mu) / s) : -lx[i] - ln(s) - 0.5 * ln(2 * Math.PI) - 0.5 * ((lx[i] - mu) / s) ** 2 - lnPhi(-(ln(xm) - mu) / s)); };
  const nll = (p: number[]) => { const l = lnl(p).reduce((s, v) => s + v, 0); return Number.isFinite(l) ? -l : 1e300; };
  const best = nelder(nll, [mu0, ln(sd0)], [0.5, 0.3]), lln = lnl(best);
  const vu = (other: number[], name: string, params: string): Alt => { let R = 0, s2 = 0; const d = lpl.map((v, i) => v - other[i]); for (const x of d) R += x; const m = R / n; for (const x of d) s2 += (x - m) ** 2; const sd = Math.sqrt(s2 / n), z = sd > 0 ? R / (Math.sqrt(n) * sd) : 0; return { name, params, R, z, p: 2 * normSf(Math.abs(z)), ll: other.reduce((s, v) => s + v, 0) }; };
  return { pl: { name: 'power law', params: `α = ${a.toFixed(3)}`, R: 0, z: 0, p: 1, ll: lpl.reduce((s, v) => s + v, 0) }, exp: vu(lex, 'exponential', `λ = ${lam.toPrecision(4)}`), logn: vu(lln, 'log-normal', `μ = ${best[0].toFixed(3)}, σ = ${Math.exp(best[1]).toFixed(3)}`) };
}
/** Fitted model curves for the plot: survival functions of the tail models, each equal to 1 at xmin. */
export function altSurvival(sorted: ArrayLike<number>, fit: Fit, discrete: boolean) {
  const tail: number[] = []; for (let i = 0; i < sorted.length; i++) if (sorted[i] >= fit.xmin) tail.push(sorted[i]); const n = tail.length, xm = fit.xmin;
  const mean = tail.reduce((s, x) => s + x, 0) / n, lam = discrete ? ln(1 + 1 / Math.max(mean - xm, 1e-9)) : 1 / Math.max(mean - xm, 1e-12), lx = tail.map(ln);
  const nll = (p: number[]) => { const mu = p[0], s = Math.exp(p[1]); let l = 0; for (let i = 0; i < n; i++) l += discrete ? ln(Math.max(normCdf((ln(tail[i] + 0.5) - mu) / s) - normCdf((ln(tail[i] - 0.5) - mu) / s), 1e-300)) - lnPhi(-(ln(xm - 0.5) - mu) / s) : -lx[i] - ln(s) - 0.5 * ln(2 * Math.PI) - 0.5 * ((lx[i] - mu) / s) ** 2 - lnPhi(-(ln(xm) - mu) / s); return Number.isFinite(l) ? -l : 1e300; };
  const mu0 = lx.reduce((s, x) => s + x, 0) / n, sd0 = Math.sqrt(lx.reduce((s, x) => s + (x - mu0) ** 2, 0) / n) || 1, b = nelder(nll, [mu0, ln(sd0)], [0.5, 0.3]), mu = b[0], s = Math.exp(b[1]);
  const lo = discrete ? xm - 0.5 : xm;
  return { exp: (x: number) => Math.exp(-lam * (x - xm)), logn: (x: number) => (1 - normCdf((ln(discrete ? x - 0.5 : x) - mu) / s)) / (1 - normCdf((ln(lo) - mu) / s)), lam, mu, sigma: s };
}

// ---------- The straight-line method, and why it is biased ----------
/** Least-squares slopes: (1) line through the log-log CCDF, a = 1 - slope; (2) line through a log-binned histogram density, a = -slope. */
export function lsAlpha(sorted: ArrayLike<number>, xmin: number): { ccdf: number; hist: number } {
  const N = sorted.length; const px: number[] = [], py: number[] = [];
  for (let i = 0; i < N; i++) { if (sorted[i] < xmin) continue; if (i + 1 < N && sorted[i + 1] === sorted[i]) continue; px.push(ln(sorted[i])); py.push(ln((N - i) / N)); }
  const slope = (x: number[], y: number[]) => { const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n; let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; } return sxx > 0 ? sxy / sxx : NaN; };
  const ccdf = 1 - slope(px, py);
  const top = sorted[N - 1], nb = 12, r = Math.pow(top / xmin, 1 / nb), cnt = new Array(nb).fill(0); for (let i = 0; i < N; i++) if (sorted[i] >= xmin) cnt[Math.min(nb - 1, Math.floor(ln(sorted[i] / xmin) / ln(r)))]++;
  const hx: number[] = [], hy: number[] = []; cnt.forEach((c, k) => { if (c > 0) { const a = xmin * r ** k, b = a * r; hx.push(ln(Math.sqrt(a * b))); hy.push(ln(c / (b - a))); } });
  return { ccdf, hist: -slope(hx, hy) };
}

// ---------- Inequality ----------
export function gini(sorted: ArrayLike<number>): number { const n = sorted.length; let s = 0, t = 0; for (let i = 0; i < n; i++) { s += (2 * (i + 1) - n - 1) * sorted[i]; t += sorted[i]; } return t > 0 ? s / (n * t) : NaN; }
export function topShare(sorted: ArrayLike<number>, frac: number): number { const n = sorted.length, k = Math.max(1, Math.round(frac * n)); let t = 0, top = 0; for (let i = 0; i < n; i++) { t += sorted[i]; if (i >= n - k) top += sorted[i]; } return top / t; }
/** Lorenz curve points (population share, income share), including (0, 0) and (1, 1), thinned to about `pts` points. */
export function lorenz(sorted: ArrayLike<number>, pts = 200): [number, number][] { const n = sorted.length; let t = 0; for (let i = 0; i < n; i++) t += sorted[i]; const out: [number, number][] = [[0, 0]]; let c = 0; const step = Math.max(1, Math.floor(n / pts)); for (let i = 0; i < n; i++) { c += sorted[i]; if ((i + 1) % step === 0 || i === n - 1) out.push([(i + 1) / n, c / t]); } return out; }
/** For a Pareto tail with exponent a (density ~ x^-a, a > 2): Gini = 1/(2a-3); the top fraction p of the population holds p^((a-2)/(a-1)). */
export const paretoGini = (a: number) => (a > 2 ? 1 / (2 * a - 3) : NaN);
export const paretoTopShare = (p: number, a: number) => (a > 2 ? Math.pow(p, (a - 2) / (a - 1)) : NaN);
/** The exponent a for which the top `p` of people hold `share` (80/20: p = 0.2, share = 0.8 gives a = 2.161). */
export const paretoAlphaFor = (p: number, share: number) => { const r = ln(share) / ln(p); return (2 - r) / (1 - r); };

// ---------- Simulation ----------
export function simPowerLaw(n: number, a: number, xmin: number, discrete: boolean, seed: number): Float64Array {
  const u = rng(seed), out = new Float64Array(n);
  if (!discrete) { for (let i = 0; i < n; i++) out[i] = xmin * Math.pow(1 - u(), -1 / (a - 1)); }
  else { const z0 = zetaH(a, xmin); for (let i = 0; i < n; i++) { const t = u() * z0; /* find largest x with zeta(a, x) > t */ let lo = xmin, hi = xmin * 2; while (zetaH(a, hi) > t && hi < 1e15) { lo = hi; hi *= 2; } while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (zetaH(a, m) > t) lo = m; else hi = m; } out[i] = lo; } }
  return out.sort();
}
const gauss = (u: () => number) => Math.sqrt(-2 * ln(1 - u())) * Math.cos(2 * Math.PI * u());
export const simLogNormal = (n: number, mu: number, sigma: number, seed: number) => { const u = rng(seed); return Float64Array.from({ length: n }, () => Math.exp(mu + sigma * gauss(u))).sort(); };
export const simExponential = (n: number, rate: number, seed: number) => { const u = rng(seed); return Float64Array.from({ length: n }, () => -ln(1 - u()) / rate).sort(); };
/** A mixture: a log-normal body with a Pareto tail above `cut` (a share `tailShare` of the points). */
export function simBodyTail(n: number, mu: number, sigma: number, cut: number, tailShare: number, a: number, seed: number, round = false): Float64Array {
  const u = rng(seed), out = new Float64Array(n);
  for (let i = 0; i < n; i++) { let x: number; if (u() < tailShare) x = cut * Math.pow(1 - u(), -1 / (a - 1)); else { do { x = Math.exp(mu + sigma * gauss(u)); } while (x >= cut); } out[i] = round ? Math.max(1, Math.round(x)) : x; }
  return out.sort();
}
/** Word counts of a made-up text of `tokens` words drawn from a Zipf law over `vocab` words (probability proportional to 1/rank^s). */
export function simZipf(tokens: number, vocab: number, s: number, seed: number): Float64Array {
  const u = rng(seed), cum = new Float64Array(vocab); let t = 0; for (let r = 0; r < vocab; r++) { t += Math.pow(r + 1, -s); cum[r] = t; }
  const cnt = new Float64Array(vocab); for (let i = 0; i < tokens; i++) { const x = u() * t; let lo = 0, hi = vocab - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < x) lo = m + 1; else hi = m; } cnt[lo]++; }
  return Float64Array.from(cnt.filter((c) => c > 0)).sort();
}

// ---------- Goodness of fit by bootstrap (CSN section 4.1) ----------
/** Fraction of synthetic data sets, made from the fitted model, that fit worse (larger KS distance) than the real one. Run `count` replicates starting at `start`. */
export function bootstrapChunk(sorted: ArrayLike<number>, fit: Fit, discrete: boolean, count: number, seed: number): number[] {
  const N = sorted.length, body: number[] = []; for (let i = 0; i < N; i++) if (sorted[i] < fit.xmin) body.push(sorted[i]); const pt = fit.n / N, out: number[] = [], u = rng(seed);
  for (let r = 0; r < count; r++) {
    const tail = simPowerLaw(Math.max(2, Math.round(pt * N * (1 + 0 * u()))), fit.alpha, fit.xmin, discrete, Math.floor(u() * 1e9)), syn = new Float64Array(N); let k = 0;
    for (const x of tail) syn[k++] = x; while (k < N) syn[k++] = body.length ? body[Math.floor(u() * body.length)] : fit.xmin; syn.sort();
    const s = scan(syn, discrete); out.push(s ? s.best.D : 1);
  }
  return out;
}

/** A p-value for display: never "0". Below 1e-16 (or exactly 0, when a very strong result underflows) it reads "< 1e-16". Used after "p" and in table cells. */
export function pText(p: number): string {
  if (!Number.isFinite(p)) return 'n/a';
  if (p < 1e-16) return '< 1e-16';
  if (p < 0.0001) return p.toExponential(1).replace('e-', 'e−');
  return String(+p.toPrecision(3));
}
/** The Monte Carlo p-value from `sims` simulations cannot be 0; zero hits means p is below one in `sims`. Returns the text to follow "p". */
export function mcP(hits: number, sims: number): string { return hits === 0 ? `< ${+(1 / sims).toPrecision(2)}` : `= ${+(hits / sims).toPrecision(2)}`; }
