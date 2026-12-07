// ANCOVA maths: one grouping factor plus 1 to 3 numeric covariates. Tests the equal-slopes assumption (group x covariate
// interactions), gives the ANCOVA table (Type II/III, which agree when there are no interactions, or sequential Type I with
// the covariates first), adjusted means (group means at the average covariate values, as R emmeans) with SE and
// confidence intervals, and pairwise comparisons with Bonferroni, Holm or Tukey adjustment. Plain TypeScript, no DOM.
// Sums of squares come from comparing least-squares fits, as statsmodels anova_lm. Checked against statsmodels.
import { lstsq } from './regression.ts';
import { fSf, tInv } from './stats.ts';
import { ptukey, qtukey, tP } from './hyptest.ts';
import { adjust } from './p-value-adjuster.ts';

export type AncovaSs = 'III' | 'I';
export type AncovaPost = 'tukey' | 'bonferroni' | 'holm';
export const POST_NAME: Record<AncovaPost, string> = { tukey: 'Tukey', bonferroni: 'Bonferroni', holm: 'Holm' };
export type AncovaRow = { source: string; ss: number; df: number; ms: number; F: number; p: number; peta2: number };
export type AdjMean = { group: string; n: number; raw: number; adj: number; se: number; lo: number; hi: number };
export type AncovaPair = { x: string; y: string; diff: number; se: number; t: number; df: number; p: number; lo: number; hi: number };
export type Slopes = { source: string; F: number; df1: number; df2: number; p: number };
export type AncovaFit = {
  n: number; groups: string[]; covNames: string[]; rows: AncovaRow[]; error: { ss: number; df: number; ms: number }; total: { ss: number; df: number }; r2: number;
  coef: { name: string; est: number; se: number; t: number; p: number }[]; slopes: number[]; adjusted: AdjMean[]; covMeans: number[];
  slopeTests: Slopes[]; slopeAll: Slopes | null; ss: AncovaSs; conf: number;
  /** For the plot: the common slope on each covariate, the group intercepts (at covariates = 0) and the points. */
  points: { group: number; x: number[]; y: number }[]; intercepts: number[]; fitted: number[]; resid: number[];
  L: number[][]; XtXi: number[][]; beta: number[];
};

const rssOf = (X: number[][], y: number[]) => { const f = lstsq(X, y); return f.resid.reduce((s, r) => s + r * r, 0); };

export function ancova(groupLabels: string[], y: number[], covs: number[][], covNames: string[], ss: AncovaSs = 'III', groupName = 'Group', conf = 0.95): AncovaFit {
  const n = y.length, k = covs.length;
  if (k < 1 || k > 3) throw new Error('Choose 1 to 3 covariates.');
  const groups = [...new Set(groupLabels)];
  const g = groups.length;
  if (g < 2) throw new Error('The group column needs at least 2 different groups.');
  const counts = groups.map((s) => groupLabels.filter((v) => v === s).length);
  if (counts.some((c) => c < 2)) throw new Error(`Each group needs at least 2 rows (${groups[counts.findIndex((c) => c < 2)]} has 1).`);
  const gi = groupLabels.map((s) => groups.indexOf(s));
  const dum = Array.from({ length: g - 1 }, (_, l) => gi.map((v) => (v === l + 1 ? 1 : 0)));
  const cols = (parts: number[][][]) => Array.from({ length: n }, (_, i) => [1, ...parts.flat().map((c) => c[i])]);
  const X = cols([dum, covs]);
  const p = X[0].length, dfE = n - p;
  if (dfE < 1) throw new Error(`There are ${n} rows but ${p} coefficients. You need more rows than coefficients.`);
  const fit = lstsq(X, y, ['Intercept', ...groups.slice(1).map((s) => `${groupName}[${s}]`), ...covNames]);
  const rss = fit.resid.reduce((s, r) => s + r * r, 0), mse = rss / dfE;
  const ybar = y.reduce((s, v) => s + v, 0) / n, sst = y.reduce((s, v) => s + (v - ybar) ** 2, 0);
  const row = (source: string, sumsq: number, df: number): AncovaRow => { const F = sumsq / df / mse; return { source, ss: sumsq, df, ms: sumsq / df, F, p: fSf(F, df, dfE), peta2: sumsq / (sumsq + rss) }; };
  const rows: AncovaRow[] = [];
  if (ss === 'III') {
    rows.push(row(groupName, rssOf(cols([covs]), y) - rss, g - 1));
    covs.forEach((_, j) => rows.push(row(covNames[j], rssOf(cols([dum, covs.filter((__, m) => m !== j)]), y) - rss, 1)));
  } else {
    // Sequential: covariates first, group last.
    let prev = rssOf(cols([]), y);
    covs.forEach((_, j) => { const cur = rssOf(cols([covs.slice(0, j + 1)]), y); rows.push(row(covNames[j], prev - cur, 1)); prev = cur; });
    rows.push(row(groupName, prev - rss, g - 1));
    rows.unshift(...rows.splice(rows.length - 1, 1)); // group first in the listing
  }
  const coefNames = ['Intercept', ...groups.slice(1).map((s) => `${groupName}[${s}] (vs ${groups[0]})`), ...covNames];
  const coef = fit.beta.map((b, j) => { const se = Math.sqrt(mse * fit.XtXi[j][j]), t = b / se; return { name: coefNames[j], est: b, se, t, p: tP(t, dfE, 'two-sided') }; });
  const covMeans = covs.map((c) => c.reduce((s, v) => s + v, 0) / n);
  // Group rows of the contrast matrix at the covariate means.
  const L = groups.map((_, a) => [1, ...Array.from({ length: g - 1 }, (_, l) => (a === l + 1 ? 1 : 0)), ...covMeans]);
  const tcrit = tInv(1 - (1 - conf) / 2, dfE);
  const quad = (v: number[]) => Math.sqrt(mse * v.reduce((s, a, i) => s + v.reduce((t, b, j) => t + a * b * fit.XtXi[i][j], 0) * 1, 0));
  const adjusted: AdjMean[] = groups.map((grp, a) => {
    const adj = L[a].reduce((s, v, j) => s + v * fit.beta[j], 0), se = quad(L[a]);
    const idx = gi.map((v, i) => (v === a ? i : -1)).filter((i) => i >= 0);
    return { group: grp, n: idx.length, raw: idx.reduce((s, i) => s + y[i], 0) / idx.length, adj, se, lo: adj - tcrit * se, hi: adj + tcrit * se };
  });
  // Equal-slopes tests: add group x covariate columns, one covariate at a time and all together.
  const inter = (js: number[]) => js.flatMap((j) => dum.map((d) => d.map((v, i) => v * covs[j][i])));
  const slopeTest = (js: number[], label: string): Slopes | null => {
    const extra = inter(js), df1 = extra.length;
    const Xf = Array.from({ length: n }, (_, i) => [...X[i], ...extra.map((c) => c[i])]);
    if (n - Xf[0].length < 1) return null;
    try {
      const rf = rssOf(Xf, y), df2 = n - Xf[0].length, F = (rss - rf) / df1 / (rf / df2);
      return { source: label, F, df1, df2, p: fSf(F, df1, df2) };
    } catch { return null; }
  };
  const slopeTests = covs.map((_, j) => slopeTest([j], `${groupName} × ${covNames[j]}`)).filter((x): x is Slopes => !!x);
  const slopeAll = k > 1 ? slopeTest(covs.map((_, j) => j), `${groupName} × all covariates`) : slopeTests[0] ?? null;
  const intercepts = groups.map((_, a) => fit.beta[0] + (a ? fit.beta[a] : 0));
  return {
    n, groups, covNames, rows, error: { ss: rss, df: dfE, ms: mse }, total: { ss: sst, df: n - 1 }, r2: 1 - rss / sst, coef, slopes: fit.beta.slice(g), adjusted, covMeans,
    slopeTests, slopeAll, ss, conf, points: gi.map((a, i) => ({ group: a, x: covs.map((c) => c[i]), y: y[i] })), intercepts, fitted: fit.fitted, resid: fit.resid, L, XtXi: fit.XtXi, beta: fit.beta,
  };
}

/** Pairwise differences of adjusted means with the chosen multiplicity adjustment. diff = first − second. */
export function adjustedPairs(f: AncovaFit, method: AncovaPost, conf = f.conf): AncovaPair[] {
  const g = f.groups.length, dfE = f.error.df, mse = f.error.ms;
  const fam: { x: string; y: string; diff: number; se: number }[] = [];
  for (let a = 0; a < g; a++) for (let b = a + 1; b < g; b++) {
    const d = f.L[a].map((v, j) => v - f.L[b][j]);
    const se = Math.sqrt(mse * d.reduce((s, u, i) => s + d.reduce((t, w, j) => t + u * w * f.XtXi[i][j], 0), 0));
    fam.push({ x: f.groups[a], y: f.groups[b], diff: d.reduce((s, v, j) => s + v * f.beta[j], 0), se });
  }
  const m = fam.length, ts = fam.map((q) => q.diff / q.se);
  const ps = method === 'tukey' ? ts.map((t) => Math.min(1, Math.max(0, 1 - ptukey(Math.SQRT2 * Math.abs(t), g, dfE)))) : adjust(ts.map((t) => tP(t, dfE, 'two-sided')), method, 0);
  const crit = method === 'tukey' ? qtukey(conf, g, dfE) / Math.SQRT2 : method === 'bonferroni' ? tInv(1 - (1 - conf) / (2 * m), dfE) : tInv(1 - (1 - conf) / 2, dfE);
  return fam.map((q, i) => ({ x: q.x, y: q.y, diff: q.diff, se: q.se, t: ts[i], df: dfE, p: ps[i], lo: q.diff - crit * q.se, hi: q.diff + crit * q.se }));
}

/** Plain-language read-out of the equal-slopes test. */
export function slopesVerdict(f: AncovaFit, alpha = 0.05): { ok: boolean; text: string } {
  const s = f.slopeAll;
  if (!s) return { ok: true, text: 'Too few rows to test whether the slopes are equal.' };
  const bad = f.slopeTests.filter((t) => t.p < alpha);
  if (s.p < alpha || bad.length) return { ok: false, text: `The slopes differ between groups (${s.source}: F(${s.df1}, ${s.df2}) = ${+s.F.toPrecision(4)}, p = ${s.p < 1e-4 ? '< 0.0001' : +s.p.toPrecision(3)}). ANCOVA assumes parallel lines, so the adjusted means depend on where you compare the groups. Consider reporting the groups at several covariate values, or fitting separate slopes.` };
  return { ok: true, text: `The slopes look parallel (${s.source}: F(${s.df1}, ${s.df2}) = ${+s.F.toPrecision(4)}, p = ${+s.p.toPrecision(3)}), so the ANCOVA assumption holds. A non-significant test does not prove the slopes are equal, especially with few rows.` };
}

export const EXAMPLE_ANCOVA = `method,pretest,posttest
A,12,17.6
A,15,22.0
A,9,12.1
A,14,21.1
A,11,16.1
A,17,21.9
A,13,17.5
B,13,19.7
B,10,17.3
B,16,24.9
B,12,20.3
B,18,26.9
B,8,13.6
B,14,20.3
C,14,19.5
C,11,15.6
C,9,14.6
C,16,21.3
C,12,14.7
C,15,20.3
C,10,14.1`;
