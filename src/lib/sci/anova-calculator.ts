// Two-way ANOVA (Type I, II or III sums of squares, balanced or not) and one-way repeated-measures ANOVA with
// Mauchly's sphericity test and the Greenhouse-Geisser and Huynh-Feldt corrections, plus post hoc comparisons
// (Tukey, Bonferroni, Holm, Sidak) and effect sizes. Plain TypeScript, no DOM. Sums of squares come from
// comparing least-squares fits (sum-to-zero coding for Type III), the way car::Anova and statsmodels anova_lm do.
import { lstsq } from './regression.ts';
import { fSf, tInv } from './stats.ts';
import { levene, ptukey, qtukey, tP, chi2Sf, shapiroWilk } from './hyptest.ts';
import { adjust } from './p-value-adjuster.ts';

export type SsType = 'I' | 'II' | 'III';
export type PostHoc = 'tukey' | 'bonferroni' | 'holm' | 'sidak';
export const POSTHOC_NAME: Record<PostHoc, string> = { tukey: 'Tukey HSD', bonferroni: 'Bonferroni', holm: 'Holm', sidak: 'Šidák' };
export type Obs = { a: string; b: string; y: number };
export type AovRow = { source: string; ss: number; df: number; ms: number; F: number; p: number; peta2: number; omega2: number };
export type Cell = { a: string; b: string; n: number; mean: number; sd: number; se: number };
export type Pair = { by?: string; x: string; y: string; diff: number; se: number; t: number; df: number; p: number; lo: number; hi: number };

const uniq = (v: string[]) => [...new Set(v)];
const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const varOf = (a: number[]) => { const m = mean(a); return a.length > 1 ? a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1) : NaN; };

/** Residual sum of squares of a least-squares fit; throws a plain message when columns are redundant. */
function rss(X: number[][], y: number[]): number {
  if (!X[0].length) return y.reduce((s, v) => s + v * v, 0);
  const f = lstsq(X, y);
  return f.resid.reduce((s, r) => s + r * r, 0);
}

export type TwoWay = {
  aLevels: string[]; bLevels: string[]; cells: Cell[]; rows: AovRow[]; error: { ss: number; df: number; ms: number }; total: { ss: number; df: number };
  n: number; balanced: boolean; interaction: boolean; type: SsType; r2: number;
  residuals: number[]; fitted: number[]; note?: string;
};

export function twoWay(obs: Obs[], type: SsType = 'III', nameA = 'Factor A', nameB = 'Factor B'): TwoWay {
  const data = obs.filter((o) => Number.isFinite(o.y));
  const aL = uniq(data.map((o) => o.a)), bL = uniq(data.map((o) => o.b)), a = aL.length, b = bL.length, N = data.length;
  if (a < 2 || b < 2) throw new Error('Each factor needs at least 2 levels. Check that the factor columns are the right way round.');
  const y = data.map((o) => o.y);
  const ia = data.map((o) => aL.indexOf(o.a)), ib = data.map((o) => bL.indexOf(o.b));
  const counts = Array.from({ length: a }, () => new Array<number>(b).fill(0));
  data.forEach((_, i) => counts[ia[i]][ib[i]]++);
  const empty: string[] = [];
  counts.forEach((r, i) => r.forEach((c, j) => { if (!c) empty.push(`${aL[i]} × ${bL[j]}`); }));
  if (empty.length) throw new Error(`No data for ${empty.slice(0, 3).join(', ')}${empty.length > 3 ? ' and more' : ''}. Every combination of the two factors needs at least one value.`);
  const code = (idx: number[], levels: number) => Array.from({ length: levels - 1 }, (_, l) => idx.map((k) => (k === l ? 1 : k === levels - 1 ? -1 : 0)));
  const cA = code(ia, a), cB = code(ib, b);
  const cAB = cA.flatMap((u) => cB.map((v) => u.map((x, i) => x * v[i])));
  const mk = (cols: number[][][]) => { const all = cols.flat(); return Array.from({ length: N }, (_, i) => [1, ...all.map((c) => c[i])]); };
  const none = Array.from({ length: N }, () => [1]);
  const nCell = N - a * b;
  const interaction = nCell > 0;
  if (N - a - b + 1 < 1) throw new Error('Too few values: you need more observations than the two factors have levels.');
  let rssOf: Record<string, number>;
  try {
    rssOf = { '0': rss(none, y), A: rss(mk([cA]), y), B: rss(mk([cB]), y), AB: rss(mk([cA, cB]), y) };
    if (interaction) { rssOf.full = rss(mk([cA, cB, cAB]), y); rssOf.noA = rss(mk([cB, cAB]), y); rssOf.noB = rss(mk([cA, cAB]), y); }
  } catch (e) { throw new Error((e as Error).message.includes('copy or combination') ? 'The design is too lopsided to separate the two factors (some combinations are empty or perfectly confounded).' : (e as Error).message); }
  const full = interaction ? rssOf.full : rssOf.AB, dfE = interaction ? nCell : N - a - b + 1;
  let ssA: number, ssB: number;
  if (type === 'III' && interaction) { ssA = rssOf.noA - full; ssB = rssOf.noB - full; }
  else if (type === 'I') { ssA = rssOf['0'] - rssOf.A; ssB = rssOf.A - rssOf.AB; }
  else { ssA = rssOf.B - rssOf.AB; ssB = rssOf.A - rssOf.AB; } // Type II (and Type III without replication: no interaction in the model)
  const ssAB = interaction ? rssOf.AB - full : NaN;
  const mse = full / dfE, mean0 = mean(y), sst = y.reduce((s, v) => s + (v - mean0) ** 2, 0);
  const mkRow = (source: string, ss: number, df: number): AovRow => {
    const F = ss / df / mse;
    return { source, ss, df, ms: ss / df, F, p: fSf(F, df, dfE), peta2: ss / (ss + full), omega2: (ss - df * mse) / (sst + mse) };
  };
  const rows = [mkRow(nameA, ssA, a - 1), mkRow(nameB, ssB, b - 1)];
  if (interaction) rows.push(mkRow(`${nameA} × ${nameB}`, ssAB, (a - 1) * (b - 1)));
  const cells: Cell[] = [], fitted = new Array<number>(N), residuals = new Array<number>(N);
  for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) {
    const v = data.filter((_, k) => ia[k] === i && ib[k] === j).map((o) => o.y), m = mean(v), s = Math.sqrt(varOf(v));
    cells.push({ a: aL[i], b: bL[j], n: v.length, mean: m, sd: s, se: s / Math.sqrt(v.length) });
  }
  if (interaction) data.forEach((_, k) => { const c = cells[ia[k] * b + ib[k]]; fitted[k] = c.mean; residuals[k] = y[k] - c.mean; });
  else {
    const f = lstsq(mk([cA, cB]), y); f.fitted.forEach((v, k) => { fitted[k] = v; residuals[k] = y[k] - v; });
  }
  const flat = counts.flat();
  return {
    aLevels: aL, bLevels: bL, cells, rows, error: { ss: full, df: dfE, ms: mse }, total: { ss: sst, df: N - 1 }, n: N,
    balanced: flat.every((c) => c === flat[0]), interaction, type: interaction ? type : 'II', r2: 1 - full / sst, residuals, fitted,
    note: interaction ? undefined : 'Each combination has a single value, so the interaction cannot be tested. The table shows the two main effects only, and the error is what is left after them.',
  };
}

// ---------- post hoc ----------
type Fam = { x: string; y: string; diff: number; se: number }[];
function finish(fam: Fam, dfE: number, k: number, method: PostHoc, conf: number, by?: string): Pair[] {
  const m = fam.length;
  const ts = fam.map((f) => f.diff / f.se);
  let ps: number[];
  if (method === 'tukey') ps = ts.map((t) => Math.min(1, Math.max(0, 1 - ptukey(Math.SQRT2 * Math.abs(t), k, dfE))));
  else ps = adjust(ts.map((t) => tP(t, dfE, 'two-sided')), method, 0);
  const crit = method === 'tukey' ? qtukey(conf, k, dfE) / Math.SQRT2 : method === 'bonferroni' ? tInv(1 - (1 - conf) / (2 * m), dfE) : method === 'sidak' ? tInv(1 - (1 - conf ** (1 / m)) / 2, dfE) : NaN;
  return fam.map((f, i) => ({ by, x: f.x, y: f.y, diff: f.diff, se: f.se, t: ts[i], df: dfE, p: ps[i], lo: f.diff - crit * f.se, hi: f.diff + crit * f.se }));
}
const pairsOf = (n: number) => { const r: [number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) r.push([i, j]); return r; };

/** Main-effect comparisons between estimated marginal means (the unweighted mean of the cell means, as emmeans). diff = first − second. */
export function mainEffectPairs(r: TwoWay, factor: 'a' | 'b', method: PostHoc, conf = 0.95): Pair[] {
  const lv = factor === 'a' ? r.aLevels : r.bLevels, other = factor === 'a' ? r.bLevels.length : r.aLevels.length;
  const emm = lv.map((l) => { const cs = r.cells.filter((c) => c[factor] === l); return { m: mean(cs.map((c) => c.mean)), c: cs.reduce((s, c) => s + 1 / c.n, 0) / (other * other) }; });
  const fam: Fam = pairsOf(lv.length).map(([i, j]) => ({ x: lv[i], y: lv[j], diff: emm[i].m - emm[j].m, se: Math.sqrt(r.error.ms * (emm[i].c + emm[j].c)) }));
  return finish(fam, r.error.df, lv.length, method, conf);
}
/** Simple effects: compare the levels of one factor inside each level of the other, with the pooled error of the whole model. */
export function simpleEffectPairs(r: TwoWay, factor: 'a' | 'b', method: PostHoc, conf = 0.95): Pair[] {
  const lv = factor === 'a' ? r.aLevels : r.bLevels, by = factor === 'a' ? r.bLevels : r.aLevels, out: Pair[] = [];
  for (const g of by) {
    const cs = lv.map((l) => r.cells.find((c) => c[factor] === l && c[factor === 'a' ? 'b' : 'a'] === g)!);
    const fam: Fam = pairsOf(lv.length).map(([i, j]) => ({ x: lv[i], y: lv[j], diff: cs[i].mean - cs[j].mean, se: Math.sqrt(r.error.ms * (1 / cs[i].n + 1 / cs[j].n)) }));
    out.push(...finish(fam, r.error.df, lv.length, method, conf, g));
  }
  return out;
}

/** Levene (median-centred) across the cells and Shapiro-Wilk on the residuals. */
export function checkAssumptions(obs: Obs[], r: TwoWay) {
  const data = obs.filter((o) => Number.isFinite(o.y));
  const g = new Map<string, number[]>();
  data.forEach((o) => { const k = `${o.a}\u0001${o.b}`; (g.get(k) ?? g.set(k, []).get(k)!).push(o.y); });
  const groups = [...g.values()];
  let lev: { W: number; p: number; df1: number; df2: number } | null = null;
  if (groups.every((v) => v.length >= 1) && groups.some((v) => v.length > 1)) { const l = levene(groups); lev = Number.isFinite(l.p) ? l : null; }
  let sw: { W: number; p: number } | null = null;
  try { if (r.residuals.length >= 3) sw = shapiroWilk(r.residuals); } catch { sw = null; }
  return { levene: lev, shapiro: sw };
}

// ---------- long and wide input ----------
export function parseLong(rows: string[][], numFn: (s: string) => number): { obs: Obs[]; names: [string, string, string]; skipped: number } {
  if (!rows.length) return { obs: [], names: ['Factor A', 'Factor B', 'Value'], skipped: 0 };
  const header = rows[0].length >= 3 && Number.isNaN(numFn(rows[0][2] ?? ''));
  const body = header ? rows.slice(1) : rows, obs: Obs[] = []; let skipped = 0;
  for (const r of body) {
    const y = numFn(r[2] ?? '');
    if (r.length >= 3 && r[0] !== '' && r[1] !== '' && Number.isFinite(y)) obs.push({ a: r[0], b: r[1], y }); else skipped++;
  }
  return { obs, names: header ? [rows[0][0] || 'Factor A', rows[0][1] || 'Factor B', rows[0][2] || 'Value'] : ['Factor A', 'Factor B', 'Value'], skipped };
}
/** Wide grid: row 1 holds the level of factor A for each column, row 2 the level of factor B, then the replicates underneath. */
export function parseWide(rows: string[][], numFn: (s: string) => number): { obs: Obs[]; skipped: number } {
  if (rows.length < 3) return { obs: [], skipped: 0 };
  const obs: Obs[] = []; let skipped = 0, la = '', lb = '';
  const width = Math.max(...rows.map((r) => r.length));
  for (let j = 0; j < width; j++) {
    la = rows[0][j] || la; lb = rows[1][j] ?? ''; // merged header cells: carry the A label to the right
    if (!lb) { skipped++; continue; }
    for (const r of rows.slice(2)) { const c = (r[j] ?? '').trim(); if (c === '') continue; const y = numFn(c); if (Number.isFinite(y)) obs.push({ a: la, b: lb, y }); else skipped++; }
  }
  return { obs, skipped };
}

// ---------- one-way repeated measures ----------
export type Rm = {
  conditions: string[]; n: number; k: number; means: number[]; sds: number[]; ses: number[];
  ss: { cond: number; subj: number; err: number; total: number }; df: { cond: number; subj: number; err: number }; F: number; p: number;
  peta2: number; geta2: number; omega2: number;
  sphericity: { applicable: boolean; W: number; chi2: number; df: number; p: number };
  gg: number; hf: number; pGG: number; pHF: number; dfGG: [number, number]; dfHF: [number, number];
  residuals: number[]; subjects: number[][]; dropped: number;
};
function det(M: number[][]): number {
  const n = M.length, A = M.map((r) => r.slice()); let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-300) return 0;
    if (p !== c) { [A[p], A[c]] = [A[c], A[p]]; d = -d; }
    d *= A[c][c];
    for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; }
  }
  return d;
}
export function repeatedMeasures(matrix: number[][], conditions: string[]): Rm {
  const k = conditions.length, rowsAll = matrix, rowsOk = rowsAll.filter((r) => r.length === k && r.every(Number.isFinite));
  const n = rowsOk.length;
  if (k < 2) throw new Error('Repeated measures needs at least 2 columns (one per condition or time point).');
  if (n < 3) throw new Error('Repeated measures needs at least 3 subjects with a value in every column.');
  const cm = Array.from({ length: k }, (_, j) => mean(rowsOk.map((r) => r[j])));
  const sm = rowsOk.map((r) => mean(r)), gm = mean(sm);
  const ssCond = n * cm.reduce((s, m) => s + (m - gm) ** 2, 0), ssSubj = k * sm.reduce((s, m) => s + (m - gm) ** 2, 0);
  const resid: number[] = []; let ssTot = 0;
  rowsOk.forEach((r, i) => r.forEach((v, j) => { ssTot += (v - gm) ** 2; resid.push(v - cm[j] - sm[i] + gm); }));
  const ssErr = resid.reduce((s, v) => s + v * v, 0), df1 = k - 1, df2 = (k - 1) * (n - 1);
  if (!(ssErr > 0)) throw new Error('There is no variation left after removing subject and condition effects, so the F ratio cannot be worked out.');
  const F = ssCond / df1 / (ssErr / df2), p = fSf(F, df1, df2);
  // Covariance of the conditions, projected on k-1 orthonormal (Helmert) contrasts.
  const S = Array.from({ length: k }, (_, a) => Array.from({ length: k }, (_, b) => rowsOk.reduce((s, r) => s + (r[a] - cm[a]) * (r[b] - cm[b]), 0) / (n - 1)));
  const C = Array.from({ length: k - 1 }, (_, r0) => { const r = r0 + 1, nr = Math.sqrt(r * (r + 1)); return Array.from({ length: k }, (_, j) => (j < r ? 1 / nr : j === r ? -r / nr : 0)); });
  const Sc = C.map((ci) => C.map((cj) => ci.reduce((s, x, a) => s + x * S[a].reduce((t, sv, b) => t + sv * cj[b], 0), 0)));
  const tr = Sc.reduce((s, r, i) => s + r[i], 0), tr2 = Sc.reduce((s, r) => s + r.reduce((t, v) => t + v * v, 0), 0), pp = k - 1;
  const gg = Math.min(1, (tr * tr) / (pp * tr2));
  const hfRaw = (n * pp * gg - 2) / (pp * (n - 1 - pp * gg)), hf = Math.min(1, hfRaw);
  const applicable = k >= 3 && n - 1 >= pp;
  const W = applicable ? Math.max(0, det(Sc)) / (tr / pp) ** pp : NaN;
  const c = 1 - (2 * pp * pp + pp + 2) / (6 * pp * (n - 1)), chi2 = applicable ? -(n - 1) * c * Math.log(W) : NaN, sdf = (pp * (pp + 1)) / 2 - 1;
  const sp = applicable ? chi2Sf(Math.max(0, chi2), sdf) : NaN;
  const sds = Array.from({ length: k }, (_, j) => Math.sqrt(varOf(rowsOk.map((r) => r[j]))));
  return {
    conditions, n, k, means: cm, sds, ses: sds.map((s) => s / Math.sqrt(n)),
    ss: { cond: ssCond, subj: ssSubj, err: ssErr, total: ssTot }, df: { cond: df1, subj: n - 1, err: df2 }, F, p,
    peta2: ssCond / (ssCond + ssErr), geta2: ssCond / (ssCond + ssSubj + ssErr), omega2: (ssCond - df1 * (ssErr / df2)) / (ssTot + ssSubj / (n - 1)) ,
    sphericity: { applicable, W, chi2, df: sdf, p: sp }, gg, hf, pGG: fSf(F, df1 * gg, df2 * gg), pHF: fSf(F, df1 * hf, df2 * hf),
    dfGG: [df1 * gg, df2 * gg], dfHF: [df1 * hf, df2 * hf], residuals: resid, subjects: rowsOk, dropped: rowsAll.length - n,
  };
}
/** Pairwise comparisons for repeated measures: paired t tests (or Tukey with the pooled error) with the chosen adjustment. diff = first − second. */
export function rmPairs(r: Rm, method: PostHoc, conf = 0.95): Pair[] {
  const fam: Fam = [];
  const mseErr = r.ss.err / r.df.err;
  const dfUsed = method === 'tukey' ? r.df.err : r.n - 1;
  for (const [i, j] of pairsOf(r.k)) {
    const d = r.subjects.map((s) => s[i] - s[j]);
    fam.push({ x: r.conditions[i], y: r.conditions[j], diff: mean(d), se: method === 'tukey' ? Math.sqrt((2 * mseErr) / r.n) : Math.sqrt(varOf(d) / r.n) });
  }
  return finish(fam, dfUsed, r.k, method, conf);
}
export function rmAssumptions(r: Rm) {
  let sw: { W: number; p: number } | null = null;
  try { sw = shapiroWilk(r.residuals); } catch { sw = null; }
  return { shapiro: sw };
}
