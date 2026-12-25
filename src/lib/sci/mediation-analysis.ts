// Mediation (PROCESS model 4 style) and moderation (model 1) with ordinary least squares: paths a, b, c and c',
// the indirect effect a*b with a seeded percentile bootstrap, the Sobel test, proportion mediated; and the
// interaction model with simple slopes and the Johnson-Neyman region. Plain TypeScript, no DOM.
// Least squares by QR (regression.ts lstsq); numbers match statsmodels OLS and pingouin.mediation_analysis.
import { lstsq } from './regression.ts';
import { tInv, mean, sd } from './stats.ts';
import { tSf, normSf } from './hyptest.ts';
import { rng } from '../ml/core.ts';
import { parseTable, num } from './num.ts';

export type Coef = { name: string; est: number; se: number; t: number; p: number; lo: number; hi: number };
export type Fit = { coefs: Coef[]; n: number; df: number; r2: number; adjR2: number; sigma: number; V: number[][]; beta: number[]; names: string[] };

/** OLS with intercept: design columns are the given arrays. */
export function ols(cols: number[][], names: string[], y: number[], conf = 0.95): Fit {
  const n = y.length, p = cols.length + 1;
  if (n <= p) throw new Error(`Need more rows than model terms: ${n} complete rows for ${p} terms.`);
  const X = y.map((_, i) => [1, ...cols.map((c) => c[i])]);
  const all = ['Intercept', ...names];
  const f = lstsq(X, y, all);
  const rss = f.resid.reduce((s, e) => s + e * e, 0), df = n - p, s2 = rss / df, my = mean(y);
  const tss = y.reduce((s, v) => s + (v - my) ** 2, 0);
  if (!(tss > 0)) throw new Error('The outcome column is constant, so there is nothing to explain.');
  const V = f.XtXi.map((r) => r.map((v) => v * s2)), tc = tInv(1 - (1 - conf) / 2, df);
  const coefs = f.beta.map((b, j) => { const se = Math.sqrt(V[j][j]), t = b / se; return { name: all[j], est: b, se, t, p: Math.min(1, 2 * tSf(Math.abs(t), df)), lo: b - tc * se, hi: b + tc * se }; });
  const r2 = 1 - rss / tss;
  return { coefs, n, df, r2, adjR2: 1 - ((1 - r2) * (n - 1)) / df, sigma: Math.sqrt(s2), V, beta: f.beta, names: all };
}
const coef = (f: Fit, name: string) => f.coefs.find((c) => c.name === name)!;

export type Mediation = {
  n: number; a: Coef; b: Coef; c: Coef; cp: Coef; indirect: number; sobel: { se: number; z: number; p: number };
  propMediated: number; ci: [number, number]; reps: number; bootSig: boolean; level: number;
  mFit: Fit; yFit: Fit; totalFit: Fit; ab: number[];
};
export type MedInput = { x: number[]; m: number[]; y: number[]; cov: number[][]; covNames: string[]; xName: string; mName: string; yName: string };

/** Simple mediation X -> M -> Y with optional covariates in all equations. Bootstrap: percentile, resampling rows, seeded. */
export function mediation(d: MedInput, reps = 5000, seed = 1, level = 0.95): Mediation {
  const n = d.y.length;
  const mFit = ols([d.x, ...d.cov], [d.xName, ...d.covNames], d.m);
  const yFit = ols([d.x, d.m, ...d.cov], [d.xName, d.mName, ...d.covNames], d.y);
  const totalFit = ols([d.x, ...d.cov], [d.xName, ...d.covNames], d.y);
  const a = coef(mFit, d.xName), b = coef(yFit, d.mName), c = coef(totalFit, d.xName), cp = coef(yFit, d.xName);
  const ab = a.est * b.est;
  const sSe = Math.sqrt(b.est ** 2 * a.se ** 2 + a.est ** 2 * b.se ** 2), z = sSe > 0 ? ab / sSe : NaN;
  const R = rng(seed), est: number[] = [];
  for (let r = 0; r < reps; r++) {
    const idx = Array.from({ length: n }, () => Math.floor(R.next() * n));
    const pick = (v: number[]) => idx.map((i) => v[i]);
    try {
      const xs = pick(d.x), ms = pick(d.m), ys = pick(d.y), cv = d.cov.map(pick);
      const A = lstsq(ms.map((_, i) => [1, xs[i], ...cv.map((c) => c[i])]), ms).beta[1];
      const B = lstsq(ys.map((_, i) => [1, xs[i], ms[i], ...cv.map((c) => c[i])]), ys).beta[2];
      est.push(A * B);
    } catch { /* a resample with no variation in x is skipped */ }
  }
  est.sort((p, q) => p - q);
  const q = (p: number) => { const h = (est.length - 1) * p, lo = Math.floor(h), hi = Math.ceil(h); return est[lo] + (est[hi] - est[lo]) * (h - lo); };
  const ci: [number, number] = est.length >= 50 ? [q((1 - level) / 2), q(1 - (1 - level) / 2)] : [NaN, NaN];
  return {
    n, a, b, c, cp, indirect: ab, sobel: { se: sSe, z, p: Number.isFinite(z) ? Math.min(1, 2 * normSf(Math.abs(z))) : NaN },
    propMediated: Math.abs(c.est) > 1e-12 ? ab / c.est : NaN, ci, reps: est.length, bootSig: ci[0] > 0 || ci[1] < 0, level, mFit, yFit, totalFit, ab: est,
  };
}

export type Moderation = {
  n: number; fit: Fit; x: Coef; w: Coef; xw: Coef; r2Change: number; fChange: number; pChange: number;
  mw: number; sw: number; slopes: { label: string; w: number; slope: number; se: number; t: number; p: number; lo: number; hi: number }[];
  jn: { lower: number; upper: number; region: 'none' | 'all' | 'outside' | 'inside' | 'above' | 'below'; bounds: number[]; text: string };
  centred: boolean;
};
export type ModInput = { x: number[]; w: number[]; y: number[]; cov: number[][]; covNames: string[]; xName: string; wName: string; yName: string };

/** Moderation (PROCESS model 1): y ~ x + w + x*w (+ covariates), with simple slopes at mean +- 1 SD of w and the Johnson-Neyman region. */
export function moderation(d: ModInput, centre = true, level = 0.95): Moderation {
  const mx = mean(d.x), mw = mean(d.w), sw = sd(d.w);
  if (!(sw > 0)) throw new Error('The moderator has the same value in every row, so there is nothing to split on.');
  const xs = centre ? d.x.map((v) => v - mx) : d.x, ws = centre ? d.w.map((v) => v - mw) : d.w;
  const inter = xs.map((v, i) => v * ws[i]), nm = `${d.xName} × ${d.wName}`;
  const fit = ols([xs, ws, inter, ...d.cov], [d.xName, d.wName, nm, ...d.covNames], d.y, level);
  const base = ols([xs, ws, ...d.cov], [d.xName, d.wName, ...d.covNames], d.y, level);
  const xc = coef(fit, d.xName), wc = coef(fit, d.wName), xwc = coef(fit, nm);
  const ix = fit.names.indexOf(d.xName), ii = fit.names.indexOf(nm), df = fit.df, tc = tInv(1 - (1 - level) / 2, df);
  const slopeAt = (wv: number) => {
    const wr = centre ? wv - mw : wv; // value of the (possibly centred) moderator
    const est = fit.beta[ix] + fit.beta[ii] * wr, v = fit.V[ix][ix] + wr * wr * fit.V[ii][ii] + 2 * wr * fit.V[ix][ii], se = Math.sqrt(Math.max(0, v)), t = est / se;
    return { est, se, t, p: Math.min(1, 2 * tSf(Math.abs(t), df)), lo: est - tc * se, hi: est + tc * se };
  };
  const slopes = [['−1 SD', mw - sw], ['Mean', mw], ['+1 SD', mw + sw]].map(([label, w]) => { const s = slopeAt(w as number); return { label: label as string, w: w as number, slope: s.est, se: s.se, t: s.t, p: s.p, lo: s.lo, hi: s.hi }; });
  // Johnson-Neyman: (b1 + b3 w)^2 = tc^2 (V11 + 2 w V13 + w^2 V33), in the moderator's raw units.
  const b1 = fit.beta[ix], b3 = fit.beta[ii], V11 = fit.V[ix][ix], V13 = fit.V[ix][ii], V33 = fit.V[ii][ii], k = tc * tc;
  const shift = centre ? mw : 0;
  const A = b3 * b3 - k * V33, Bq = 2 * (b1 * b3 - k * V13), Cq = b1 * b1 - k * V11;
  const disc = Bq * Bq - 4 * A * Cq;
  const wmin = Math.min(...d.w), wmax = Math.max(...d.w);
  let roots: number[] = [];
  if (Math.abs(A) > 1e-14 && disc >= 0) roots = [(-Bq - Math.sqrt(disc)) / (2 * A), (-Bq + Math.sqrt(disc)) / (2 * A)].sort((p, q) => p - q).map((r) => r + shift);
  else if (Math.abs(A) <= 1e-14 && Math.abs(Bq) > 1e-14) roots = [-Cq / Bq + shift];
  const sigAt = (w: number) => { const s = slopeAt(w); return s.p < 1 - level; };
  const inside = roots.filter((r) => r > wmin && r < wmax);
  let region: Moderation['jn']['region'], text: string;
  const f = (v: number) => String(+v.toPrecision(4));
  if (!inside.length) {
    const all = sigAt((wmin + wmax) / 2);
    region = all ? 'all' : 'none';
    text = all ? `The effect of ${d.xName} is significant at every value of ${d.wName} in your data (${f(wmin)} to ${f(wmax)}).` : `The effect of ${d.xName} is not significant at any value of ${d.wName} in your data (${f(wmin)} to ${f(wmax)}).`;
  } else if (inside.length === 1) {
    const r = inside[0], hiSig = sigAt(r + (wmax - r) / 2);
    region = hiSig ? 'above' : 'below';
    text = hiSig ? `The effect of ${d.xName} is significant when ${d.wName} is above ${f(r)}, and not significant below it.` : `The effect of ${d.xName} is significant when ${d.wName} is below ${f(r)}, and not significant above it.`;
  } else {
    const [r1, r2] = inside, midSig = sigAt((r1 + r2) / 2);
    region = midSig ? 'inside' : 'outside';
    text = midSig ? `The effect of ${d.xName} is significant when ${d.wName} is between ${f(r1)} and ${f(r2)}.` : `The effect of ${d.xName} is significant when ${d.wName} is below ${f(r1)} or above ${f(r2)}, and not in between.`;
  }
  const r2c = fit.r2 - base.r2, fChange = (r2c / 1) / ((1 - fit.r2) / fit.df);
  return { n: fit.n, fit, x: xc, w: wc, xw: xwc, r2Change: r2c, fChange, pChange: xwc.p, mw, sw, slopes, jn: { lower: roots[0] ?? NaN, upper: roots[1] ?? NaN, region, bounds: roots, text }, centred: centre };
}

export type Table = { headers: string[]; rows: string[][]; numeric: boolean[] };
/** Reads a pasted table with a header row. Numeric columns are those where every non-empty cell is a number. */
export function readTable(text: string): Table {
  const all = parseTable(text);
  if (all.length < 3) throw new Error('Paste a table with a header row and at least 2 rows of data.');
  const head = all[0];
  if (head.every((c) => c !== '' && !Number.isNaN(num(c)))) throw new Error('The first row should be column names (for example stress, sleep, mood).');
  const width = Math.max(...all.map((r) => r.length));
  const headers = Array.from({ length: width }, (_, i) => (head[i] || `Column ${i + 1}`).trim());
  const seen = new Set<string>(); headers.forEach((h, i) => { let k = h, j = 2; while (seen.has(k)) k = `${h} (${j++})`; headers[i] = k; seen.add(k); });
  const rows = all.slice(1).map((r) => headers.map((_, i) => (r[i] ?? '').trim()));
  const numeric = headers.map((_, i) => { const cells = rows.map((r) => r[i]).filter((c) => c !== ''); return cells.length > 0 && cells.every((c) => !Number.isNaN(num(c))); });
  return { headers, rows, numeric };
}
/** Complete-case numeric columns for the chosen column indices. */
export function pick(t: Table, idx: number[]): { cols: number[][]; n: number; dropped: number } {
  const cols = idx.map(() => [] as number[]); let dropped = 0;
  for (const r of t.rows) {
    const v = idx.map((i) => (r[i] === '' ? NaN : num(r[i])));
    if (v.some((x) => !Number.isFinite(x))) { dropped++; continue; }
    v.forEach((x, k) => cols[k].push(x));
  }
  return { cols, n: cols[0]?.length ?? 0, dropped };
}
