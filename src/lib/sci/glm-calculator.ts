// GLM calculator maths: generalized linear models fitted by iteratively reweighted least squares (Fisher scoring),
// as statsmodels GLM and R glm do. Families: Poisson (log), negative binomial NB2 (log, alpha by maximum likelihood),
// gamma (log or inverse) and binomial (logit, probit, cloglog), with an optional offset, dummy-coded categorical
// predictors with a chosen reference level, Wald tests, deviance, Pearson chi-square, AIC/BIC, a likelihood-ratio
// test against the intercept-only model and predictions. Plain TypeScript, no DOM. Checked against statsmodels.
import { lstsq, isMissing, type Table } from './regression.ts';
import { num } from './num.ts';
import { normCdf, normInv, tCdf, tInv, logGamma, fSf } from './stats.ts';
import { chi2Sf } from './hyptest.ts';

export type Family = 'poisson' | 'negbin' | 'gamma' | 'binomial';
export type Link = 'log' | 'inverse' | 'logit' | 'probit' | 'cloglog';
export const FAMILY_NAME: Record<Family, string> = { poisson: 'Poisson (counts)', negbin: 'Negative binomial (overdispersed counts)', gamma: 'Gamma (positive, skewed values)', binomial: 'Binomial (yes/no)' };
export const LINKS: Record<Family, Link[]> = { poisson: ['log'], negbin: ['log'], gamma: ['log', 'inverse'], binomial: ['logit', 'probit', 'cloglog'] };
export const LINK_NAME: Record<Link, string> = { log: 'log', inverse: 'inverse', logit: 'logit', probit: 'probit', cloglog: 'complementary log-log' };
/** What exp(coefficient) means for each link. */
export const RATIO_NAME: Partial<Record<Link, string>> = { log: 'Ratio', logit: 'Odds ratio', cloglog: 'Hazard ratio' };

const EPS = 1e-10;
const clamp = (m: number, f: Family) => (f === 'binomial' ? Math.min(1 - EPS, Math.max(EPS, m)) : Math.max(EPS, m));
const phi = (z: number) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);

type LinkFns = { g: (m: number) => number; inv: (e: number) => number; d: (e: number) => number };
export function linkFns(l: Link): LinkFns {
  switch (l) {
    case 'log': return { g: Math.log, inv: (e) => Math.exp(Math.min(e, 700)), d: (e) => Math.exp(Math.min(e, 700)) };
    case 'inverse': return { g: (m) => 1 / m, inv: (e) => 1 / e, d: (e) => -1 / (e * e) };
    case 'logit': return { g: (m) => Math.log(m / (1 - m)), inv: (e) => 1 / (1 + Math.exp(-e)), d: (e) => { const p = 1 / (1 + Math.exp(-e)); return p * (1 - p); } };
    case 'probit': return { g: (m) => normInv(m), inv: (e) => normCdf(e), d: (e) => phi(e) };
    case 'cloglog': return { g: (m) => Math.log(-Math.log(1 - m)), inv: (e) => -Math.expm1(-Math.exp(Math.min(e, 700))), d: (e) => { const v = Math.exp(Math.min(e, 700)); return v * Math.exp(-v); } };
  }
}
const variance = (f: Family, m: number, alpha: number) => (f === 'poisson' ? m : f === 'negbin' ? m + alpha * m * m : f === 'gamma' ? m * m : m * (1 - m));
const ylogy = (y: number, m: number) => (y > 0 ? y * Math.log(y / m) : 0);
function unitDev(f: Family, y: number, m: number, alpha: number): number {
  if (f === 'poisson') return 2 * (ylogy(y, m) - (y - m));
  if (f === 'binomial') return 2 * (ylogy(y, m) + ylogy(1 - y, 1 - m));
  if (f === 'gamma') return 2 * (-Math.log(y / m) + (y - m) / m);
  return 2 * (ylogy(y, m) - (y + 1 / alpha) * Math.log((1 + alpha * y) / (1 + alpha * m)));
}
/** Log-likelihood. Gamma follows R: dispersion = deviance / n. */
export function logLik(f: Family, y: number[], mu: number[], alpha = 0, dispersion = 1, wt?: number[], trials?: number[]): number {
  let s = 0;
  for (let i = 0; i < y.length; i++) {
    const yi = y[i], m = mu[i], w = wt ? wt[i] : 1;
    if (f === 'binomial' && wt) {
      // Grouped counts: weight = trials x frequency; the binomial coefficient is counted per row, as R's aic does.
      const n = trials ? trials[i] : w, ev = Math.round(n * yi);
      s += w * ((yi > 0 ? yi * Math.log(m) : 0) + (yi < 1 ? (1 - yi) * Math.log(1 - m) : 0)) + (w / n) * (logGamma(n + 1) - logGamma(ev + 1) - logGamma(n - ev + 1));
      continue;
    }
    if (f === 'poisson') s += yi * Math.log(m) - m - logGamma(yi + 1);
    else if (f === 'binomial') s += (yi > 0 ? yi * Math.log(m) : 0) + (yi < 1 ? (1 - yi) * Math.log(1 - m) : 0);
    else if (f === 'negbin') { const r = 1 / alpha; s += logGamma(yi + r) - logGamma(r) - logGamma(yi + 1) + r * Math.log(r / (r + m)) + yi * Math.log(m / (r + m)); }
    else { const k = 1 / dispersion; s += k * Math.log(k * yi / m) - k * yi / m - Math.log(yi) - logGamma(k); }
  }
  return s;
}

export type GlmInput = { X: number[][]; y: number[]; names: string[]; family: Family; link: Link; offset?: number[]; weights?: number[]; trials?: number[]; alpha?: number; estimateDispersion?: boolean; conf?: number };
export type GlmCoef = { name: string; est: number; se: number; stat: number; p: number; lo: number; hi: number; ratio?: number; rlo?: number; rhi?: number };
export type GlmFit = {
  family: Family; link: Link; n: number; k: number; dfResid: number; coefs: GlmCoef[]; cov: number[][];
  mu: number[]; eta: number[]; deviance: number; nullDeviance: number; pearson: number; dispersion: number; estimatedDispersion: boolean;
  alpha?: number; logLik: number; nullLogLik: number; aic: number; bic: number; iterations: number; converged: boolean;
  lr: { stat: number; df: number; p: number; kind: 'chi2' | 'F' }; pearsonResid: number[]; devResid: number[];
  grouped: boolean; gof?: { deviance: number; df: number; p: number; pearsonP: number; text: string };
  overdispersion: { ratio: number; p: number; flag: boolean; applicable: boolean; text: string }; useT: boolean; ratioName?: string; y: number[]; intercept: boolean; notes: string[];
};

function irls(X: number[][], y: number[], f: Family, link: Link, offset: number[], alpha: number, names: string[], pw?: number[]) {
  const n = y.length, L = linkFns(link), P = pw ?? y.map(() => 1);
  const my = y.reduce((s, v) => s + v, 0) / n;
  let mu = y.map((v, i) => clamp(f === 'binomial' ? (P[i] * v + 0.5) / (P[i] + 1) : (v + my) / 2, f));
  let eta = mu.map((m, i) => L.g(m));
  const dev = (m: number[]) => m.reduce((s, v, i) => s + P[i] * unitDev(f, y[i], v, alpha), 0);
  let d = dev(mu), converged = false, it = 0;
  let last: ReturnType<typeof lstsq> | null = null;
  for (it = 1; it <= 100; it++) {
    const w = eta.map((e, i) => { const dm = L.d(e); return (P[i] * dm * dm) / variance(f, mu[i], alpha); });
    const z = eta.map((e, i) => e - offset[i] + (y[i] - mu[i]) / L.d(e));
    const sw = w.map((v) => Math.sqrt(v));
    const fit = lstsq(X.map((r, i) => r.map((v) => v * sw[i])), z.map((v, i) => v * sw[i]), names);
    last = fit;
    let newEta = X.map((r, i) => r.reduce((s, v, j) => s + v * fit.beta[j], 0) + offset[i]);
    let newMu = newEta.map((e) => clamp(L.inv(e), f));
    let nd = dev(newMu), half = 0;
    while ((!Number.isFinite(nd) || nd > d * (1 + 1e-9) + 1e-9) && half < 12 && it > 1) {
      half++; newEta = newEta.map((e, i) => (e + eta[i]) / 2); newMu = newEta.map((e) => clamp(L.inv(e), f)); nd = dev(newMu);
    }
    const done = Math.abs(nd - d) < 1e-10 * (Math.abs(d) + 0.1) && it > 1;
    eta = newEta; mu = newMu; const prev = d; d = nd;
    if (done) { converged = true; break; }
    void prev;
  }
  // Final weights at the converged mean, for the covariance matrix.
  const w = eta.map((e, i) => { const dm = L.d(e); return (P[i] * dm * dm) / variance(f, mu[i], alpha); });
  const sw = w.map((v) => Math.sqrt(v));
  const fin = lstsq(X.map((r, i) => r.map((v) => v * sw[i])), eta.map((e, i) => (e - offset[i]) * sw[i]), names);
  void last;
  return { beta: fin.beta, XtXi: fin.XtXi, mu, eta, dev: d, converged, it };
}

/** Maximum-likelihood alpha for NB2 given the means (golden-section search on log alpha). */
function mleAlpha(y: number[], mu: number[]): number {
  const f = (la: number) => -logLik('negbin', y, mu, Math.exp(la));
  let a = Math.log(1e-8), b = Math.log(1e3);
  const g = (Math.sqrt(5) - 1) / 2;
  let c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d);
  for (let i = 0; i < 200 && b - a > 1e-12; i++) {
    if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); }
  }
  return Math.exp((a + b) / 2);
}

export function fitGlm(inp: GlmInput): GlmFit {
  const { X, y, names, family: f, link } = inp, conf = inp.conf ?? 0.95;
  const n = y.length, k = X[0]?.length ?? 0, offset = inp.offset ?? y.map(() => 0);
  if (!LINKS[f].includes(link)) throw new Error('That link does not go with that family.');
  const weighted = !!inp.weights, grouped = weighted && !!inp.trials && inp.trials.some((v) => v > 1);
  const wt = inp.weights ?? y.map(() => 1);
  if (weighted && (f !== 'binomial' || wt.some((v) => !(v > 0) || !Number.isFinite(v)))) throw new Error('Weights and trials are for the binomial family and must be above 0.');
  if (n < k || (n === k && !weighted)) throw new Error(`There are ${n} complete rows but ${k} coefficients to estimate. You need more rows than coefficients.`);
  if (y.some((v) => !Number.isFinite(v))) throw new Error('The response has a value that is not a number.');
  if ((f === 'poisson' || f === 'negbin') && y.some((v) => v < 0 || Math.abs(v - Math.round(v)) > 1e-9)) throw new Error('A count response must be whole numbers, 0 or more.');
  if (f === 'gamma' && y.some((v) => v <= 0)) throw new Error('A gamma response must be above 0 everywhere.');
  if (f === 'binomial' && (weighted ? y.some((v) => v < 0 || v > 1) : y.some((v) => v !== 0 && v !== 1))) throw new Error('A binomial response must be 0 or 1 (or two labels such as no / yes).');
  const notes: string[] = [];
  const intercept = X.every((r) => r[0] === 1) && names[0] === 'Intercept';
  let alpha = inp.alpha ?? 0, r = irls(X, y, f, link, offset, alpha || 1, names, wt);
  if (f === 'negbin') {
    if (inp.alpha !== undefined && inp.alpha > 0) { alpha = inp.alpha; r = irls(X, y, f, link, offset, alpha, names, wt); }
    else {
      // Alternate: coefficients given alpha, alpha given the means, until alpha settles.
      alpha = 1; let prev = Infinity;
      for (let i = 0; i < 100 && Math.abs(alpha - prev) > 1e-10 * (1 + alpha); i++) { r = irls(X, y, f, link, offset, alpha, names, wt); prev = alpha; alpha = mleAlpha(y, r.mu); }
      r = irls(X, y, f, link, offset, alpha, names, wt);
      if (alpha < 1e-6) notes.push('The data show no extra spread beyond Poisson (alpha is about 0), so a plain Poisson model fits as well.');
    }
  }
  if (!r.converged) notes.push('The fitting did not fully settle after 100 steps. Treat the numbers with care (a predictor may separate the outcome perfectly).');
  const { mu, eta } = r;
  const pearson = y.reduce((s, v, i) => s + wt[i] * (v - mu[i]) ** 2 / variance(f, mu[i], alpha), 0);
  const dfResid = n - k;
  const estimated = f === 'gamma' || !!inp.estimateDispersion;
  const dispersion = estimated ? pearson / dfResid : 1;
  const useT = estimated;
  const zc = useT ? tInv(1 - (1 - conf) / 2, dfResid) : normInv(1 - (1 - conf) / 2);
  const ratioName = RATIO_NAME[link];
  const coefs: GlmCoef[] = names.map((nm, j) => {
    const est = r.beta[j], se = Math.sqrt(dispersion * r.XtXi[j][j]), stat = est / se;
    const p = useT ? 2 * (1 - tCdf(Math.abs(stat), dfResid)) : 2 * (1 - normCdf(Math.abs(stat)));
    const c: GlmCoef = { name: nm, est, se, stat, p: Math.max(0, p), lo: est - zc * se, hi: est + zc * se };
    if (ratioName && nm !== 'Intercept') { c.ratio = Math.exp(est); c.rlo = Math.exp(c.lo); c.rhi = Math.exp(c.hi); }
    return c;
  });
  const cov = r.XtXi.map((row) => row.map((v) => v * dispersion));
  // Null model: intercept (and offset) only.
  const ones = y.map(() => [1]);
  const r0 = intercept ? irls(ones, y, f, link, offset, alpha || 1, ['Intercept'], wt) : { dev: NaN, mu: y.map(() => NaN) };
  const disp0 = f === 'gamma' ? r.dev / n : 1;
  const ll = logLik(f, y, mu, alpha, f === 'gamma' ? r.dev / n : 1, weighted ? wt : undefined, inp.trials);
  const ll0 = intercept ? logLik(f, y, r0.mu, alpha, f === 'gamma' ? r0.dev / n : 1, weighted ? wt : undefined, inp.trials) : NaN;
  void disp0;
  const kk = k + (f === 'negbin' && !(inp.alpha !== undefined && inp.alpha > 0) ? 1 : 0) + (f === 'gamma' ? 1 : 0);
  const aic = -2 * ll + 2 * kk, bic = -2 * ll + kk * Math.log(n);
  const dfLr = k - (intercept ? 1 : 0);
  let lr: GlmFit['lr'] = { stat: NaN, df: dfLr, p: NaN, kind: 'chi2' };
  if (intercept && dfLr > 0) {
    if (estimated) { const F = ((r0.dev - r.dev) / dfLr) / dispersion; lr = { stat: F, df: dfLr, p: fSf(F, dfLr, dfResid), kind: 'F' }; }
    else { const s = Math.max(0, r0.dev - r.dev); lr = { stat: s, df: dfLr, p: chi2Sf(s, dfLr), kind: 'chi2' }; }
  }
  const ratio = pearson / dfResid;
  const binary = f === 'binomial';
  const applicable = (f === 'poisson' || f === 'negbin' || grouped) && dfResid > 0;
  const odp = applicable ? chi2Sf(pearson, dfResid) : NaN;
  let gof: GlmFit['gof'];
  if (grouped && binary && dfResid > 0) {
    const pd = chi2Sf(r.dev, dfResid), pp = chi2Sf(pearson, dfResid);
    gof = { deviance: r.dev, df: dfResid, p: pd, pearsonP: pp, text: `Goodness of fit: deviance ${r.dev.toPrecision(5)} on ${dfResid} df, p = ${pd < 1e-4 ? '< 0.0001' : pd.toPrecision(3)} (Pearson chi-square p = ${pp < 1e-4 ? '< 0.0001' : pp.toPrecision(3)}). A small p means the model leaves more spread than the binomial allows (a missing term, or overdispersion). It is trustworthy only when most rows have an expected count of events and of non-events of at least 5.` };
  }
  const text = grouped && binary ? (dfResid > 0 ? `Pearson chi-square / df = ${ratio.toPrecision(3)}.${ratio > 1.5 ? ' That is well above 1: the counts vary more than a binomial allows, so the standard errors are too small. Tick "Estimate the dispersion" for quasi-binomial standard errors.' : ratio < 0.7 ? ' That is below 1 (underdispersion).' : ' That is close to 1: no sign of overdispersion.'}` : 'The model has as many coefficients as rows (saturated), so there is nothing left to test.') : binary ? 'With 0/1 outcomes, the Pearson ratio says little about overdispersion (it needs grouped counts).' : f === 'gamma' ? `Dispersion (Pearson chi-square / df) = ${ratio.toPrecision(4)}. For gamma it is estimated and used in the standard errors.` :
    f === 'negbin' ? `Pearson chi-square / df = ${ratio.toPrecision(3)}; alpha = ${alpha.toPrecision(4)} already allows for extra spread.` :
      ratio > 1.5 ? `Pearson chi-square / df = ${ratio.toPrecision(3)} is well above 1: the counts vary more than Poisson allows, so the standard errors are too small. Try the negative binomial family, or tick "Estimate dispersion".` :
        ratio < 0.7 ? `Pearson chi-square / df = ${ratio.toPrecision(3)} is below 1 (underdispersion): the counts vary less than Poisson expects.` : `Pearson chi-square / df = ${ratio.toPrecision(3)} is close to 1: no sign of overdispersion.`;
  if (!estimated && f === 'poisson' && inp.estimateDispersion) notes.push('');
  const pres = y.map((v, i) => Math.sqrt(wt[i]) * (v - mu[i]) / Math.sqrt(variance(f, mu[i], alpha)));
  const dres = y.map((v, i) => Math.sign(v - mu[i]) * Math.sqrt(Math.max(0, wt[i] * unitDev(f, v, mu[i], alpha))));
  return {
    family: f, link, n, k, dfResid, coefs, cov, mu, eta, deviance: r.dev, nullDeviance: r0.dev, pearson, dispersion, estimatedDispersion: estimated,
    alpha: f === 'negbin' ? alpha : undefined, logLik: ll, nullLogLik: ll0, aic, bic, iterations: r.it, converged: r.converged, lr, pearsonResid: pres, devResid: dres,
    grouped, gof, overdispersion: { ratio, p: odp, flag: applicable && ratio > 1.5, applicable, text }, useT, ratioName, y, intercept, notes: notes.filter(Boolean),
  };
}

/** Prediction at a design row x (same order as the coefficients) with a confidence interval for the mean. */
export function predictGlm(fit: GlmFit, x: number[], offset = 0, conf = 0.95) {
  const L = linkFns(fit.link);
  const eta = x.reduce((s, v, j) => s + v * fit.coefs[j].est, 0) + offset;
  let v = 0; for (let i = 0; i < x.length; i++) for (let j = 0; j < x.length; j++) v += x[i] * fit.cov[i][j] * x[j];
  const se = Math.sqrt(Math.max(0, v)), z = fit.useT ? tInv(1 - (1 - conf) / 2, fit.dfResid) : normInv(1 - (1 - conf) / 2);
  const a = L.inv(eta - z * se), b = L.inv(eta + z * se);
  return { eta, se, mean: L.inv(eta), lo: Math.min(a, b), hi: Math.max(a, b) };
}

// ---------- From a table ----------
export type GlmSpec = {
  y: string; xs: string[]; categorical: string[]; reference: Record<string, string>; offset?: string; family: Family; link: Link;
  estimateDispersion?: boolean; alpha?: number; conf?: number; event?: string;
  /** Binomial only: a column of trials (y is then the events column), and/or a column of case weights. */
  trials?: string; weights?: string;
};
export type GlmDesign = { X: number[][]; y: number[]; names: string[]; offset?: number[]; used: number[]; dropped: number; yLabels?: [string, string]; weights?: number[]; trials?: number[]; grouped: boolean; notes: string[]; terms: { name: string; source: string; level?: string }[]; levels: Record<string, string[]>; numericCols: string[] };
export function buildGlmDesign(t: Table, s: GlmSpec): GlmDesign {
  const col = (name: string) => { const i = t.headers.indexOf(name); if (i < 0) throw new Error(`There is no column called ${name}.`); return i; };
  const ti = s.family === 'binomial' && s.trials ? col(s.trials) : -1, wi = s.family === 'binomial' && s.weights ? col(s.weights) : -1;
  const yi = col(s.y), xis = s.xs.map(col), oi = s.offset ? col(s.offset) : -1, notes: string[] = [];
  if (s.xs.includes(s.y)) throw new Error('The response cannot also be a predictor.');
  if (s.offset && s.offset === s.y) throw new Error('The offset cannot be the response column.');
  if (ti >= 0 && (ti === yi || xis.includes(ti))) throw new Error('The trials column cannot also be the response or a predictor.');
  if (wi >= 0 && (wi === yi || wi === ti || xis.includes(wi))) throw new Error('The weights column must be its own column, not the response, trials or a predictor.');
  const used: number[] = [];
  t.rows.forEach((r, i) => { if (!isMissing(r[yi]) && xis.every((j) => !isMissing(r[j])) && (oi < 0 || !isMissing(r[oi])) && (ti < 0 || !isMissing(r[ti])) && (wi < 0 || !isMissing(r[wi]))) used.push(i); });
  const dropped = t.rows.length - used.length;
  if (dropped) notes.push(`${dropped} row${dropped === 1 ? '' : 's'} with an empty or missing value left out.`);
  let y: number[], yLabels: [string, string] | undefined, weights: number[] | undefined, trials: number[] | undefined;
  const freq = wi >= 0 ? (t.numeric[wi] ? used.map((i) => num(t.rows[i][wi])) : (() => { throw new Error(`The weights column ${s.weights} has text in it.`); })()) : undefined;
  if (freq && freq.some((v) => !(v > 0))) throw new Error(`The weights column ${s.weights} must be above 0 in every row.`);
  if (ti >= 0) {
    if (!t.numeric[yi]) throw new Error(`With counts, ${s.y} must be a column of numbers (the events).`);
    if (!t.numeric[ti]) throw new Error(`The trials column ${s.trials} has text in it.`);
    const ev = used.map((i) => num(t.rows[i][yi]));
    trials = used.map((i) => num(t.rows[i][ti]));
    if (ev.some((v, i) => v < 0 || Math.abs(v - Math.round(v)) > 1e-9 || trials![i] < 1 || Math.abs(trials![i] - Math.round(trials![i])) > 1e-9 || v > trials![i])) throw new Error(`Each row needs whole numbers with 0 <= ${s.y} <= ${s.trials} and at least 1 trial.`);
    y = ev.map((v, i) => v / trials![i]);
    weights = trials.map((n, i) => n * (freq ? freq[i] : 1));
    notes.push(`Each row is ${s.y} events out of ${s.trials} trials; the fit uses ${s.y} / ${s.trials} with ${s.trials} as the weight, so deviance and Pearson chi-square follow the grouped convention (as R's cbind(events, trials - events) does).`);
  } else if (s.family === 'binomial') {
    const vals = [...new Set(used.map((i) => t.rows[i][yi]))];
    if (vals.length !== 2) throw new Error(`A binomial response needs exactly two values (such as 0 and 1, or no and yes); ${s.y} has ${vals.length}.`);
    const bothNum = vals.every((v) => !Number.isNaN(num(v)));
    vals.sort((a, b) => (bothNum ? num(a) - num(b) : a.localeCompare(b)));
    if (s.event && vals.includes(s.event)) { vals.splice(vals.indexOf(s.event), 1); vals.push(s.event); }
    yLabels = [vals[0], vals[1]];
    y = used.map((i) => (t.rows[i][yi] === vals[1] ? 1 : 0));
    if (freq) { weights = freq; trials = freq.map(() => 1); }
  } else {
    if (!t.numeric[yi]) throw new Error(`The response ${s.y} has text in it. Choose a numeric column.`);
    y = used.map((i) => num(t.rows[i][yi]));
  }
  if (freq) notes.push(`${s.weights} counts as a case weight: each row stands for that many identical rows.`);
  let offset: number[] | undefined;
  if (oi >= 0) {
    if (!t.numeric[oi]) throw new Error(`The exposure column ${s.offset} has text in it.`);
    const e = used.map((i) => num(t.rows[i][oi]));
    if (e.some((v) => !(v > 0))) throw new Error(`The exposure column ${s.offset} must be above 0 in every row (it is logged).`);
    offset = e.map(Math.log);
    notes.push(`Offset: log(${s.offset}), so the coefficients describe rates per unit of ${s.offset}.`);
  }
  const terms: GlmDesign['terms'] = [{ name: 'Intercept', source: '' }], cols: number[][] = [used.map(() => 1)], levels: Record<string, string[]> = {}, numericCols: string[] = [];
  for (const j of xis) {
    const name = t.headers[j];
    if (t.numeric[j] && !s.categorical.includes(name)) { terms.push({ name, source: name }); cols.push(used.map((i) => num(t.rows[i][j]))); numericCols.push(name); }
    else {
      const lv = [...new Set(used.map((i) => t.rows[i][j]))].sort((a, b) => (t.numeric[j] ? num(a) - num(b) : a.localeCompare(b)));
      if (lv.length < 2) throw new Error(`${name} has only one value (${lv[0]}), so it cannot explain anything. Leave it out.`);
      if (lv.length > 30) throw new Error(`${name} has ${lv.length} different values; up to 30 groups are allowed.`);
      const ref = lv.includes(s.reference[name]) ? s.reference[name] : lv[0];
      levels[name] = lv;
      notes.push(`${name}: each group is compared with ${ref}.`);
      for (const l of lv) if (l !== ref) { terms.push({ name: `${name}[${l}]`, source: name, level: l }); cols.push(used.map((i) => (t.rows[i][j] === l ? 1 : 0))); }
    }
  }
  return { X: used.map((_, r) => cols.map((c) => c[r])), y, weights, trials, grouped: !!trials && trials.some((v) => v > 1), names: terms.map((x) => x.name), offset, used, dropped, yLabels, notes, terms, levels, numericCols };
}

export function runGlm(t: Table, s: GlmSpec) {
  const d = buildGlmDesign(t, s);
  const fit = fitGlm({ X: d.X, y: d.y, names: d.names, family: s.family, link: s.link, offset: d.offset, weights: d.weights, trials: d.trials, alpha: s.alpha, estimateDispersion: s.estimateDispersion, conf: s.conf });
  return { design: d, fit };
}

export const EXAMPLE_COUNTS = `site,treatment,hours,visits
A,control,10,8
A,control,12,12
A,control,8,5
A,control,15,20
A,treated,11,16
A,treated,9,10
A,treated,14,24
A,treated,10,13
B,control,12,6
B,control,9,4
B,control,16,15
B,control,11,7
B,treated,13,18
B,treated,10,11
B,treated,15,30
B,treated,8,8`;

export const EXAMPLE_GROUPED = `dose,group,died,n
1,A,4,40
2,A,3,40
3,A,13,40
4,A,16,40
5,A,30,40
1,B,1,30
2,B,6,30
3,B,6,30
4,B,18,30
5,B,20,30`;

export const EXAMPLE_YESNO = `dose,sex,responded
8.2,M,yes
5.6,F,yes
1.5,M,no
4.7,F,yes
1.4,M,no
6.9,F,yes
4.9,M,no
9.1,F,yes
4.5,M,no
7.1,F,yes
6.0,M,yes
8.9,F,yes
7.1,M,no
3.0,F,no
8.8,M,yes
7.4,F,yes
5.5,M,yes
2.8,F,no
8.3,M,yes
2.3,F,no
5.0,M,no
3.1,F,yes
8.2,M,yes
5.6,F,yes`;
export const EXAMPLE_COST = `age,smoker,cost
59,yes,1541
25,no,339
69,no,1278
67,yes,3737
39,no,1090
58,no,1731
41,yes,2140
53,no,1184
39,no,690
60,yes,1980
26,no,933
57,no,636
41,yes,1021
61,no,715
44,no,471
49,yes,771
31,no,565
25,no,1090
51,yes,545
39,no,694`;
export const GLM_EXAMPLES: { id: string; name: string; text: string; family: Family; link: Link; y: string; xs: string[]; categorical: string[]; offset?: string; trials?: string }[] = [
  { id: 'counts', name: 'Visits per site and treatment (counts with exposure hours)', text: EXAMPLE_COUNTS, family: 'poisson', link: 'log', y: 'visits', xs: ['site', 'treatment'], categorical: [], offset: 'hours' },
  { id: 'yesno', name: 'Response to a dose (yes/no)', text: EXAMPLE_YESNO, family: 'binomial', link: 'logit', y: 'responded', xs: ['dose', 'sex'], categorical: [] },
  { id: 'cost', name: 'Treatment cost by age and smoking (positive, skewed)', text: EXAMPLE_COST, family: 'gamma', link: 'log', y: 'cost', xs: ['age', 'smoker'], categorical: [] },
  { id: 'grouped', name: 'Deaths out of trials per dose and group (grouped counts)', text: EXAMPLE_GROUPED, family: 'binomial', link: 'logit', y: 'died', xs: ['dose', 'group'], categorical: [], trials: 'n' },
];
