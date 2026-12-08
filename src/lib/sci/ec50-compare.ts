// EC50 compare: fit 4-parameter logistic curves to 2 to 6 dose-response data sets at once and compare them as GraphPad
// Prism does. Each test sets a "shared" model (some parameters forced equal across the curves) against a "separate" model
// and uses the extra sum-of-squares F test: F = ((SS0 − SS1) / (df0 − df1)) / (SS1 / df1), with SS the residual sum of
// squares and df the degrees of freedom (points minus fitted parameters) of the simpler (0) and the more general (1) model.
// Akaike's criterion with the small-sample correction (AICc = n ln(SS/n) + 2K + 2K(K+1)/(n − K − 1), K = fitted parameters + 1
// for the variance, as in Prism) compares the same two models. Relative potency = EC50 of the reference ÷ EC50 of the other
// curve with an interval from the covariance of the log10 EC50 estimates (Student t, residual df of the separate model).
// Single curves start from fitDose (src/lib/sci/dose.ts); this file adds the multi-curve global fit. Plain TypeScript, no DOM.
import { levenbergMarquardt } from './fit.ts';
import { fitDose, fourPL } from './dose.ts';
import { fSf, tInv, tTwoSided } from './stats.ts';
import { num } from './num.ts';

export type Dataset = { name: string; x: number[]; y: number[] };
export type Key = 'bottom' | 'top' | 'logEc50' | 'hill';
export const KEYS: Key[] = ['bottom', 'top', 'logEc50', 'hill'];
export type Share = Record<Key, boolean>;
export type Fixed = { bottom?: number; top?: number };
export type CurveParams = { bottom: number; top: number; logEc50: number; hill: number };

export type GlobalFit = {
  share: Share; sse: number; df: number; n: number; k: number; aicc: number; converged: boolean;
  /** Parameters of each data set (shared ones repeat). */
  curves: CurveParams[];
  /** Covariance of log10 EC50 estimates: cov[a][b] for data sets a and b. */
  covLogEc50: number[][];
  seLogEc50: number[];
  f: (d: number, x: number) => number;
};

/** Read pasted data: wide (dose, then one column per curve; columns with the same name are replicates) or long (dose, response, curve name). */
export function parseDatasets(table: string[][]): { datasets: Dataset[]; notes: string[] } {
  const notes: string[] = [];
  if (table.length < 2) throw new Error('Paste a table: doses in the first column, then one column of responses per curve.');
  const width = Math.max(...table.map((r) => r.length));
  if (width < 2) throw new Error('Need at least two columns: doses, then responses.');
  const first = table[0];
  const hasHead = first.some((c, i) => i > 0 && c.trim() !== '' && !Number.isFinite(num(c))) || !Number.isFinite(num(first[0]));
  const body = hasHead ? table.slice(1) : table;
  const map = new Map<string, Dataset>();
  const get = (name: string) => { let d = map.get(name); if (!d) { d = { name, x: [], y: [] }; map.set(name, d); } return d; };
  const longFormat = width === 3 && body.some((r) => (r[2] ?? '').trim() !== '' && !Number.isFinite(num(r[2]))) ;
  if (longFormat) {
    for (const r of body) { const x = num(r[0]), y = num(r[1]), g = (r[2] ?? '').trim(); if (g && Number.isFinite(x) && Number.isFinite(y)) { const d = get(g); d.x.push(x); d.y.push(y); } }
    notes.push('Read as long format: dose, response, curve name.');
  } else {
    const names = Array.from({ length: width }, (_, i) => (hasHead && (first[i] ?? '').trim() ? first[i].trim() : `Curve ${i}`));
    for (const r of body) {
      const x = num(r[0]); if (!Number.isFinite(x)) continue;
      for (let c = 1; c < width; c++) { const y = num(r[c]); if (Number.isFinite(y)) { const d = get(names[c]); d.x.push(x); d.y.push(y); } }
    }
    if (new Set(names.slice(1)).size < width - 1) notes.push('Columns with the same name are treated as replicates of one curve.');
  }
  const datasets = [...map.values()];
  if (datasets.length < 2) throw new Error(datasets.length ? 'Only one curve found. Add at least one more response column (or curve name) to compare.' : 'No numbers found. Doses go in the first column, responses in the others.');
  if (datasets.length > 6) throw new Error(`${datasets.length} curves found; this tool compares 2 to 6.`);
  for (const d of datasets) {
    if (d.x.some((v) => v < 0)) throw new Error(`"${d.name}": doses cannot be negative.`);
    if (d.x.filter((v) => v > 0).length < 4 || new Set(d.x.filter((v) => v > 0)).size < 4) throw new Error(`"${d.name}" needs at least 4 different doses above zero (a 4-parameter curve needs more doses than parameters).`);
  }
  return { datasets, notes };
}

const aiccOf = (sse: number, n: number, kFit: number) => { const K = kFit + 1; return n * Math.log(sse / n) + 2 * K + (n - K - 1 > 0 ? (2 * K * (K + 1)) / (n - K - 1) : Infinity); };

/** Fit all curves together; a parameter marked shared takes one value for every curve, otherwise each curve has its own. Fixed bottom or top are not fitted. */
export function fitGlobal(ds: Dataset[], share: Share, fixed: Fixed = {}): GlobalFit {
  const D = ds.length;
  const free = KEYS.filter((k) => !((k === 'bottom' && fixed.bottom != null) || (k === 'top' && fixed.top != null)));
  const slot: Record<string, number> = {};
  let m = 0;
  for (const k of free) { if (share[k]) slot[k] = m++; else { slot[k] = m; m += D; } }
  const idx = (k: Key, d: number) => (share[k] ? slot[k] : slot[k] + d);
  const x: number[] = [], y: number[] = [], who: number[] = [];
  ds.forEach((d, i) => d.x.forEach((xv, j) => { x.push(xv); y.push(d.y[j]); who.push(i); }));
  const n = x.length;
  // Starting values: each curve fitted alone with fitDose, else a rough guess.
  const starts: CurveParams[] = ds.map((d) => {
    try { const f = fitDose(d.x, d.y, fixed); return { bottom: fixed.bottom ?? f.bottom, top: fixed.top ?? f.top, logEc50: f.logEc50, hill: f.hill }; }
    catch {
      const pos = d.x.filter((v) => v > 0).map(Math.log10).sort((a, b) => a - b);
      return { bottom: fixed.bottom ?? Math.min(...d.y), top: fixed.top ?? Math.max(...d.y), logEc50: pos[Math.floor(pos.length / 2)], hill: 1 };
    }
  });
  const avg = (k: Key) => starts.reduce((s, c) => s + c[k], 0) / D;
  const sign = starts.filter((c) => c.hill > 0).length >= D / 2 ? 1 : -1;
  const pAt = (p: number[], k: Key, d: number) => (k === 'bottom' && fixed.bottom != null ? fixed.bottom : k === 'top' && fixed.top != null ? fixed.top : p[idx(k, d)]);
  const model = (i: number, p: number[]) => { const d = who[i]; return fourPL(x[i], pAt(p, 'bottom', d), pAt(p, 'top', d), pAt(p, 'logEc50', d), pAt(p, 'hill', d)); };
  let best: ReturnType<typeof levenbergMarquardt> | null = null;
  for (const hm of [1, 0.5, 2, 4]) {
    const p0 = new Array(m).fill(0);
    for (const k of free) for (let d = 0; d < (share[k] ? 1 : D); d++) {
      const v = share[k] ? avg(k) : starts[d][k];
      p0[idx(k, d)] = k === 'hill' ? sign * Math.abs(v) * hm : v;
    }
    try { const r = levenbergMarquardt(model, x.map((_, i) => i), y, p0); if (!best || r.sse < best.sse) best = r; } catch { /* next start */ }
  }
  if (!best) throw new Error('The curves could not be fitted together. Check that each data set has a clear S-shape.');
  const p = best.p;
  const curves = ds.map((_, d) => ({ bottom: pAt(p, 'bottom', d), top: pAt(p, 'top', d), logEc50: pAt(p, 'logEc50', d), hill: pAt(p, 'hill', d) }));
  const ecIdx = ds.map((_, d) => idx('logEc50', d));
  const covLogEc50 = ecIdx.map((a) => ecIdx.map((b) => best!.cov[a][b]));
  return {
    share, sse: best.sse, df: best.df, n, k: m, aicc: aiccOf(best.sse, n, m), converged: best.converged, curves, covLogEc50,
    seLogEc50: ecIdx.map((a) => Math.sqrt(best!.cov[a][a])),
    f: (d, xv) => fourPL(xv, curves[d].bottom, curves[d].top, curves[d].logEc50, curves[d].hill),
  };
}

export type TestKind = 'all' | 'ec50' | 'hill';
export type Options = { test: TestKind; shareTopBottom?: boolean; fixed?: Fixed; level?: number; reference?: number };
export type Potency = { name: string; ec50: number; ratio: number; lo: number; hi: number; p: number };
export type Comparison = {
  test: TestKind; datasets: Dataset[]; alt: GlobalFit; nul: GlobalFit;
  F: number; dfNum: number; dfDen: number; p: number;
  aic: { alt: number; nul: number; diff: number; probNull: number; probAlt: number; preferred: 'shared' | 'separate' };
  potency: Potency[]; reference: number; level: number; warnings: string[];
};

/** The extra sum-of-squares F test, AICc comparison and relative potencies. */
export function compareCurves(ds: Dataset[], o: Options): Comparison {
  const level = o.level ?? 0.95, fixed = o.fixed ?? {};
  const stb = !!o.shareTopBottom && o.test !== 'all';
  const altShare: Share = { bottom: stb, top: stb, logEc50: false, hill: false };
  const nulShare: Share = { ...altShare };
  if (o.test === 'all') { nulShare.bottom = nulShare.top = nulShare.logEc50 = nulShare.hill = true; }
  else if (o.test === 'ec50') nulShare.logEc50 = true; else nulShare.hill = true;
  // With fixed bottom or top there is nothing to share for them.
  const alt = fitGlobal(ds, altShare, fixed), nul = fitGlobal(ds, nulShare, fixed);
  const warnings: string[] = [];
  const dfNum = nul.df - alt.df, dfDen = alt.df;
  if (dfDen <= 0) throw new Error('Not enough points: the separate fits use up every degree of freedom. Add doses or replicates, or fix the top and bottom.');
  if (dfNum <= 0) throw new Error('The two models have the same number of parameters, so there is nothing to test.');
  if (!alt.converged || !nul.converged) warnings.push('A fit stopped early: the answer may be approximate. Check the curves look right.');
  const F = Math.max(0, (nul.sse - alt.sse) / dfNum / (alt.sse / dfDen));
  const p = fSf(F, dfNum, dfDen);
  const dA = alt.aicc - nul.aicc; // negative: separate is better
  const probNull = 1 / (1 + Math.exp(-dA / 2)), probAlt = 1 - probNull;
  const ref = Math.min(Math.max(o.reference ?? 0, 0), ds.length - 1);
  const t = tInv(1 - (1 - level) / 2, alt.df);
  const potency: Potency[] = ds.map((d, i) => {
    const c = alt.curves[i];
    if (i === ref) return { name: d.name, ec50: 10 ** c.logEc50, ratio: 1, lo: 1, hi: 1, p: NaN };
    // relative potency = EC50(ref) / EC50(i): log10 = logRef − logI.
    const diff = alt.curves[ref].logEc50 - c.logEc50;
    const v = alt.covLogEc50[ref][ref] + alt.covLogEc50[i][i] - 2 * alt.covLogEc50[ref][i];
    const se = Math.sqrt(Math.max(v, 0));
    return { name: d.name, ec50: 10 ** c.logEc50, ratio: 10 ** diff, lo: 10 ** (diff - t * se), hi: 10 ** (diff + t * se), p: se > 0 ? tTwoSided(diff / se, alt.df) : NaN };
  });
  if (alt.curves.some((c) => Math.sign(c.hill) !== Math.sign(alt.curves[0].hill)))
    warnings.push('Some curves rise and some fall. Comparing EC50 across opposite directions is not meaningful.');
  for (const [i, d] of ds.entries()) {
    const pos = d.x.filter((v) => v > 0), e = 10 ** alt.curves[i].logEc50;
    if (e < Math.min(...pos) || e > Math.max(...pos)) warnings.push(`The EC50 of "${d.name}" is outside its doses, so it is an extrapolation.`);
  }
  return {
    test: o.test, datasets: ds, alt, nul, F, dfNum, dfDen, p,
    aic: { alt: alt.aicc, nul: nul.aicc, diff: dA, probNull, probAlt, preferred: dA < 0 ? 'separate' : 'shared' },
    potency, reference: ref, level, warnings,
  };
}

export const TEST_NAME: Record<TestKind, string> = { all: 'all four parameters', ec50: 'EC50', hill: 'Hill slope' };

export const EXAMPLE = `Dose (nM)\tDrug A\tDrug A\tDrug B\tDrug B\tDrug C\tDrug C
0.1\t98\t101\t99\t102\t100\t97
0.3\t95\t97\t97\t99\t96\t98
1\t84\t88\t93\t90\t90\t94
3\t63\t59\t80\t83\t76\t72
10\t32\t37\t57\t52\t51\t46
30\t14\t11\t30\t34\t24\t27
100\t6\t8\t12\t15\t12\t9
300\t3\t4\t6\t5\t5\t7
1000\t2\t3\t3\t4\t4\t2`;
