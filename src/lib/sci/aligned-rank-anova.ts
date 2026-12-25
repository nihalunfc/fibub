// Aligned rank transform ANOVA (ART; Wobbrock, Findlay, Gergle and Higgins 2011), the nonparametric factorial
// ANOVA that R's ARTool package runs. For every effect (each main effect and interaction) the response is aligned
// (the other effects are removed, this effect kept), ranked, and a full-factorial ANOVA is run on the ranks; only the
// row for that effect is read. Post-hoc contrasts for main effects follow ART-C (Elkin, Kay, Higgins and Wobbrock 2021)
// with Holm's adjustment. Plain TypeScript, no DOM. Least squares by QR (regression.ts).
import { lstsq } from './regression.ts';
import { fSf } from './stats.ts';
import { tSf } from './hyptest.ts';
import { readTable } from './mediation-analysis.ts';
import { num } from './num.ts';

type Mat = number[][];
export type Term = { name: string; factors: number[]; df: number; cols: number[] };
export type ArtInput = {
  y: number[]; factors: string[][]; names: string[];
  /** Index (in factors) of a within-subject factor, with a subject id per row. Needs balanced data. */
  within?: number; subject?: string[];
};
export type Row = { term: string; df1: number; df2: number; F: number; p: number; ss: number; ssErr: number; etaP: number; sumAligned: number; maxOtherF: number; error: string };
export type Contrast = { level1: string; level2: string; diff: number; se: number; t: number; df: number; p: number; pHolm: number };
export type CellStat = { levels: string[]; n: number; mean: number; median: number; sd: number; se: number };
export type Art = { rows: Row[]; levels: string[][]; cells: CellStat[]; n: number; balanced: boolean; mixed: boolean; ranks: Record<string, number[]>; contrasts: Record<string, Contrast[]>; notes: string[] };

/** Average ranks (ties share the mean of their positions), as R's rank(). */
export function midranks(x: number[]): number[] {
  const idx = x.map((_, i) => i).sort((a, b) => x[a] - x[b]), r = new Array(x.length).fill(0);
  for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && x[idx[j + 1]] === x[idx[i]]) j++; const m = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k]] = m; i = j + 1; }
  return r;
}
const collator = new Intl.Collator('en', { numeric: true });
/** Levels in the order they first appear, or in number order when every level is a number. */
const sortLevels = (v: string[]) => { const u = [...new Set(v)]; return u.every((x) => x !== '' && Number.isFinite(Number(x))) ? u.sort(collator.compare) : u; };

function subsets(k: number): number[][] {
  const out: number[][] = [];
  for (let m = 1; m < 1 << k; m++) out.push([...Array(k).keys()].filter((i) => m & (1 << i)));
  return out.sort((a, b) => a.length - b.length || 0);
}
/** Design with sum-to-zero contrasts, one block of columns per term. Column 0 is the intercept. */
function design(factors: string[][], names: string[], levels: string[][]) {
  const k = factors.length, n = factors[0].length;
  const lv = factors.map((f, i) => f.map((v) => levels[i].indexOf(v)));
  const terms: Term[] = []; let nc = 1;
  const contrast = (fi: number, level: number, j: number) => (level === levels[fi].length - 1 ? -1 : level === j ? 1 : 0);
  const termCols = (t: number[], lvIdx: number[]) => {
    let cols: number[] = [1];
    for (const fi of t) { const next: number[] = []; for (const c of cols) for (let j = 0; j < levels[fi].length - 1; j++) next.push(c * contrast(fi, lvIdx[fi], j)); cols = next; }
    return cols;
  };
  const sub = subsets(k);
  for (const t of sub) { const df = t.reduce((p, fi) => p * (levels[fi].length - 1), 1); terms.push({ name: t.map((i) => names[i]).join(' × '), factors: t, df, cols: Array.from({ length: df }, (_, i) => nc + i) }); nc += df; }
  const rowOf = (lvIdx: number[]) => { const r = [1]; for (const t of sub) r.push(...termCols(t, lvIdx)); return r; };
  const X: Mat = lv[0].map((_, i) => rowOf(lv.map((a) => a[i])));
  void n;
  return { X, terms, rowOf, lv };
}
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

/** Type III sum of squares of a term by the Wald form beta' V^-1 beta, which equals the model-comparison difference. */
function termSS(fit: ReturnType<typeof lstsq>, term: Term): number {
  const b = term.cols.map((c) => fit.beta[c]), V = term.cols.map((i) => term.cols.map((j) => fit.XtXi[i][j]));
  const Vi = invSmall(V);
  let s = 0; for (let i = 0; i < b.length; i++) for (let j = 0; j < b.length; j++) s += b[i] * Vi[i][j] * b[j];
  return s;
}
function invSmall(A: Mat): Mat {
  const n = A.length, M = A.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; for (let j = 0; j < 2 * n; j++) M[c][j] /= d; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; } }
  return M.map((r) => r.slice(n));
}
const holm = (p: number[]) => { const o = p.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), out = new Array(p.length).fill(1); let run = 0; o.forEach(([v, i], k) => { run = Math.max(run, Math.min(1, (p.length - k) * v)); out[i] = run; }); return out; };

export function artAnova(inp: ArtInput): Art {
  const { y, factors, names } = inp, n = y.length, k = factors.length, notes: string[] = [];
  if (k < 1 || k > 3) throw new Error('Use 1 to 3 factors.');
  if (new Set(names).size !== k) throw new Error('Pick different columns for the factors.');
  const levels = factors.map(sortLevels);
  levels.forEach((l, i) => { if (l.length < 2) throw new Error(`The factor "${names[i]}" has only one level in the data.`); if (l.length > 12) throw new Error(`The factor "${names[i]}" has ${l.length} levels. Pick a column with groups, not a measurement.`); });
  const cellKey = (i: number) => factors.map((f) => f[i]).join('\u0001');
  const counts = new Map<string, number>(); for (let i = 0; i < n; i++) counts.set(cellKey(i), (counts.get(cellKey(i)) ?? 0) + 1);
  const nCells = levels.reduce((p, l) => p * l.length, 1);
  if (counts.size < nCells) throw new Error(`Some combinations of the factor levels have no rows (${counts.size} of ${nCells} cells are filled). Every combination needs at least one observation.`);
  const balanced = new Set(counts.values()).size === 1;
  const D = design(factors, names, levels), { X, terms } = D;
  if (n <= X[0].length) throw new Error(`Too few rows (${n}) for ${X[0].length} model terms. Each combination of levels needs more than one row.`);
  const mixed = inp.within !== undefined;
  let subj: string[] = [], nS = 0, nW = 0, wIdx = -1, bCells = 1, sIndex: number[] = [], sCell: number[] = [];
  if (mixed) {
    wIdx = inp.within!; subj = inp.subject!; nW = levels[wIdx].length;
    if (!balanced) throw new Error('A within-subject factor needs balanced data: every subject measured once at every level, and the same number of subjects in each group. For unbalanced repeated measures use a mixed model.');
    const ids = [...new Set(subj)]; nS = ids.length; sIndex = subj.map((s) => ids.indexOf(s));
    const per = new Map<string, Set<string>>(), bet = new Map<string, string>();
    for (let i = 0; i < n; i++) { const sid = subj[i], key = factors.filter((_, fi) => fi !== wIdx).map((f) => f[i]).join('\u0001'); if (!per.has(sid)) per.set(sid, new Set()); per.get(sid)!.add(factors[wIdx][i]); if (bet.has(sid) && bet.get(sid) !== key) throw new Error(`Subject "${sid}" appears in more than one between-subject group. A subject must stay in one group.`); bet.set(sid, key); }
    for (const [sid, s] of per) if (s.size !== nW) throw new Error(`Subject "${sid}" is missing some levels of "${names[wIdx]}". Every subject needs one row at every level.`);
    if (counts.size && nS * nW !== n) throw new Error('A subject has two rows at the same level of the within-subject factor.');
    const cellIds = [...new Set(bet.values())]; bCells = cellIds.length; sCell = ids.map((s) => cellIds.indexOf(bet.get(s)!));
    const sz = new Map<number, number>(); sCell.forEach((c) => sz.set(c, (sz.get(c) ?? 0) + 1)); if (new Set(sz.values()).size > 1) throw new Error('Every group needs the same number of subjects for this repeated-measures ANOVA.');
    notes.push('Repeated measures: the between-subject effects are tested against subjects within groups, and effects involving the within-subject factor against the subject × within-factor residual (balanced data only).');
  }
  const base = lstsq(X, y);
  const dfErr = n - X[0].length;
  const rows: Row[] = [], ranks: Record<string, number[]> = {};
  const aligned = (t: Term, resid: number[], beta: number[]) => resid.map((r, i) => r + t.cols.reduce((s, c) => s + X[i][c] * beta[c], 0));
  const alignedByTerm = terms.map((t) => aligned(t, base.resid, base.beta));
  const yScale = Math.max(...y.map(Math.abs), 1);
  for (let ti = 0; ti < terms.length; ti++) {
    const t = terms[ti], a = alignedByTerm[ti], z = midranks(a);
    ranks[t.name] = z;
    const fz = lstsq(X, z), ssT = termSS(fz, t);
    let ssErr: number, df2: number, F: number;
    const rss = fz.resid.reduce((s, v) => s + v * v, 0);
    if (mixed) {
      const zbar = new Array(nS).fill(0); for (let i = 0; i < n; i++) zbar[sIndex[i]] += z[i] / nW;
      const cellMean = new Array(bCells).fill(0), cellN = new Array(bCells).fill(0); zbar.forEach((m, s) => { cellMean[sCell[s]] += m; cellN[sCell[s]]++; }); cellMean.forEach((_, c) => (cellMean[c] /= cellN[c]));
      const ssB = nW * zbar.reduce((s, m, si) => s + (m - cellMean[sCell[si]]) ** 2, 0), dfB = nS - bCells;
      const within = t.factors.includes(wIdx);
      ssErr = within ? rss - ssB : ssB; df2 = within ? (nW - 1) * dfB : dfB;
      if (!(df2 > 0)) throw new Error('Not enough subjects: each group needs at least 2 subjects.');
    } else { ssErr = rss; df2 = dfErr; }
    F = ssT / t.df / (ssErr / df2);
    // checks of the alignment: the aligned values add to ~0, and an ANOVA on them (not ranked) finds nothing in the other effects
    const fa = lstsq(X, a), sumA = a.reduce((s, v) => s + v, 0), rssA = fa.resid.reduce((s, v) => s + v * v, 0);
    let maxF = 0;
    terms.forEach((o, oi) => { if (oi === ti || !(rssA > 1e-9 * yScale * yScale)) return; const f = termSS(fa, o) / o.df / (rssA / dfErr); if (Number.isFinite(f)) maxF = Math.max(maxF, Math.abs(f)); });
    rows.push({ term: t.name, df1: t.df, df2, F, p: Number.isFinite(F) ? fSf(F, t.df, df2) : NaN, ss: ssT, ssErr, etaP: ssT / (ssT + ssErr), sumAligned: sumA, maxOtherF: maxF, error: mixed ? (t.factors.includes(wIdx) ? 'Subject × ' + names[wIdx] : 'Subject') : 'Residual' });
  }
  // ART-C style contrasts for main effects (between-subject designs)
  const contrasts: Record<string, Contrast[]> = {};
  if (!mixed) {
    for (let fi = 0; fi < k; fi++) {
      const t = terms.find((q) => q.factors.length === 1 && q.factors[0] === fi)!, z = ranks[t.name], fz = lstsq(X, z);
      const rss = fz.resid.reduce((s, v) => s + v * v, 0), mse = rss / dfErr;
      const allCells: number[][] = [[]]; const idxs = levels.map((l) => l.map((_, i) => i));
      const cellsFor = (lvl: number) => { let out: number[][] = [[]]; for (let g = 0; g < k; g++) { const opts = g === fi ? [lvl] : idxs[g]; out = out.flatMap((p) => opts.map((o) => [...p, o])); } return out; };
      void allCells;
      const emRow = levels[fi].map((_, l) => { const cs = cellsFor(l), acc = new Array(X[0].length).fill(0); for (const c of cs) D.rowOf(c).forEach((v, j) => (acc[j] += v / cs.length)); return acc; });
      const list: Contrast[] = [];
      for (let a = 0; a < levels[fi].length; a++) for (let b = a + 1; b < levels[fi].length; b++) {
        const c = emRow[a].map((v, j) => v - emRow[b][j]), diff = dot(c, fz.beta);
        let v = 0; for (let i = 0; i < c.length; i++) for (let j = 0; j < c.length; j++) v += c[i] * fz.XtXi[i][j] * c[j];
        const se = Math.sqrt(mse * v), tt = se > 0 ? diff / se : 0;
        list.push({ level1: levels[fi][a], level2: levels[fi][b], diff, se, t: tt, df: dfErr, p: Math.min(1, 2 * tSf(Math.abs(tt), dfErr)), pHolm: 1 });
      }
      const ph = holm(list.map((c) => c.p)); list.forEach((c, i) => (c.pHolm = ph[i]));
      contrasts[names[fi]] = list;
    }
  } else notes.push('Post-hoc contrasts are given for designs without a within-subject factor. For repeated measures, run the pairwise tests on the aligned ranks of each effect in a paired test.');
  // cell statistics
  const cells: CellStat[] = [];
  const combos = levels.reduce<string[][]>((acc, l) => acc.flatMap((p) => l.map((v) => [...p, v])), [[]]);
  for (const c of combos) {
    const vals = y.filter((_, i) => factors.every((f, g) => f[i] === c[g])), m = vals.reduce((s, v) => s + v, 0) / vals.length, s = [...vals].sort((a, b) => a - b), mid = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
    const sd = vals.length > 1 ? Math.sqrt(vals.reduce((t, v) => t + (v - m) ** 2, 0) / (vals.length - 1)) : NaN;
    cells.push({ levels: c, n: vals.length, mean: m, median: mid, sd, se: sd / Math.sqrt(vals.length) });
  }
  if (!balanced) notes.push('The design is unbalanced (different numbers of rows per group). Sums of squares are Type III, with sum-to-zero contrasts.');
  return { rows, levels, cells, n, balanced, mixed, ranks, contrasts, notes };
}

/** Long-format table from pasted text: returns headers, the rows as strings and which columns are numbers. */
export function readLong(text: string) { return readTable(text); }
/** Response as numbers and the factor columns as text, complete rows only. */
export function extract(t: ReturnType<typeof readTable>, yCol: number, fCols: number[], subjCol = -1) {
  const y: number[] = [], f: string[][] = fCols.map(() => []), s: string[] = []; let dropped = 0;
  for (const r of t.rows) {
    const v = num(r[yCol]);
    if (!Number.isFinite(v) || fCols.some((c) => r[c] === '') || (subjCol >= 0 && r[subjCol] === '')) { dropped++; continue; }
    y.push(v); fCols.forEach((c, i) => f[i].push(r[c])); if (subjCol >= 0) s.push(r[subjCol]);
  }
  return { y, factors: f, subject: s, dropped };
}

export type Tbl = ReturnType<typeof readTable>;
