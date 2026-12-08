// Propensity score matching and weighting. Plain TypeScript, no DOM.
// Propensity score: logistic regression of the treatment on the covariates (the GLM calculator's fitter, which matches
// statsmodels). Matching: greedy nearest neighbour on the logit of the score, treated units taken from the highest score
// down (MatchIt's default order), 1:k, with or without replacement, optional caliper in standard deviations of the logit
// (the SD is taken over all units, as MatchIt does). Weights: inverse probability (ATE or ATT, optionally stabilised).
// Balance: standardised mean difference = difference of means / sqrt((var treated + var control) / 2) using the
// UNADJUSTED variances, so before and after are on the same scale. Effect: weighted difference in means (a weighted least
// squares of the outcome on the treatment) with HC1 robust standard errors, normal-based interval.
import { fitGlm } from './glm-calculator.ts';
import { num } from './num.ts';
import { normCdf, normInv } from './stats.ts';

export type Covariate = { name: string; numeric: boolean; levels?: string[] };
export type Prepared = {
  treat: number[]; X: number[][]; names: string[]; outcome?: number[]; rows: number[]; dropped: number;
  covariates: Covariate[]; notes: string[]; treatLabels: [string, string];
};
export type PrepSpec = { treat: string; covariates: string[]; outcome?: string };

const blank = (s: string | undefined) => s === undefined || s.trim() === '' || /^(na|n\/a|nan|null|\.)$/i.test(s.trim());

/** Read the table (header row first): treatment (two values: the first in sorted order is "control", or 0/1), covariates (numbers, or text turned into 0/1 dummies), optional outcome. Rows with a missing value are left out. */
export function prepare(table: string[][], spec: PrepSpec): Prepared {
  const head = table[0] ?? [], body = table.slice(1);
  const idx = (n: string) => { const i = head.indexOf(n); if (i < 0) throw new Error(`There is no column called "${n}".`); return i; };
  const ti = idx(spec.treat), ci = spec.covariates.map(idx), oi = spec.outcome ? idx(spec.outcome) : -1;
  if (!spec.covariates.length) throw new Error('Pick at least one covariate (a column that may affect who gets the treatment).');
  if (new Set([ti, ...ci, oi]).size < 2 + ci.length - (oi < 0 ? 1 : 0) || ci.includes(ti) || (oi >= 0 && (ci.includes(oi) || oi === ti))) throw new Error('The treatment, outcome and each covariate must be different columns.');
  const used: number[] = [];
  for (let r = 0; r < body.length; r++) {
    const row = body[r];
    if ([ti, ...ci, ...(oi >= 0 ? [oi] : [])].some((c) => blank(row[c]))) continue;
    if (oi >= 0 && !Number.isFinite(num(row[oi]))) continue;
    used.push(r);
  }
  const dropped = body.filter((r) => r.some((c) => c !== undefined && c !== '')).length - used.length;
  // Treatment: two distinct values.
  const tv = [...new Set(used.map((r) => body[r][ti].trim()))];
  if (tv.length !== 2) throw new Error(tv.length < 2 ? 'The treatment column has only one value. It needs two groups: treated and not treated (for example 1 and 0).' : `The treatment column has ${tv.length} different values. It needs exactly two groups, such as 1 and 0 or yes and no.`);
  const isNum = tv.every((v) => Number.isFinite(num(v)));
  const sorted = isNum ? [...tv].sort((a, b) => num(a) - num(b)) : [...tv].sort((a, b) => (/^(1|yes|true|treated|y|t)$/i.test(a) ? 1 : /^(1|yes|true|treated|y|t)$/i.test(b) ? -1 : a.localeCompare(b)));
  const treat = used.map((r) => (body[r][ti].trim() === sorted[1] ? 1 : 0));
  const nT = treat.reduce((s, v) => s + v, 0);
  if (nT < 2 || treat.length - nT < 2) throw new Error('Each group needs at least 2 rows with complete data.');
  // Covariates.
  const names: string[] = [], cols: number[][] = [], covariates: Covariate[] = [], notes: string[] = [];
  spec.covariates.forEach((nm, k) => {
    const raw = used.map((r) => body[r][ci[k]].trim());
    if (raw.every((v) => Number.isFinite(num(v)))) {
      const v = raw.map(num);
      if (new Set(v).size < 2) { notes.push(`"${nm}" has the same value in every row, so it was left out.`); return; }
      names.push(nm); cols.push(v); covariates.push({ name: nm, numeric: true });
    } else {
      const levels = [...new Set(raw)].sort((a, b) => a.localeCompare(b));
      if (levels.length < 2) { notes.push(`"${nm}" has the same value in every row, so it was left out.`); return; }
      if (levels.length > 12) throw new Error(`"${nm}" has ${levels.length} different text values. Use a column with up to 12 groups, or one with numbers.`);
      for (const lv of levels.slice(1)) { names.push(`${nm} = ${lv}`); cols.push(raw.map((v) => (v === lv ? 1 : 0))); }
      covariates.push({ name: nm, numeric: false, levels });
      notes.push(`"${nm}" is text: it was turned into 0/1 columns, with "${levels[0]}" as the reference.`);
    }
  });
  if (!cols.length) throw new Error('None of the covariates varies, so there is nothing to balance on.');
  const X = used.map((_, i) => cols.map((c) => c[i]));
  const outcome = oi >= 0 ? used.map((r) => num(body[r][oi])) : undefined;
  return { treat, X, names, outcome, rows: used, dropped, covariates, notes, treatLabels: [sorted[0], sorted[1]] };
}

export type MatchOptions = {
  k?: number; replace?: boolean;
  /** Caliper in standard deviations of the logit of the score; 0 or undefined = none. */
  caliper?: number;
  weights?: boolean; estimand?: 'ATT' | 'ATE'; stabilise?: boolean; level?: number;
};

export type BalanceRow = { name: string; meanT: number; meanC: number; smd: number; meanT2: number; meanC2: number; smd2: number; meanT3?: number; meanC3?: number; smd3?: number };
export type Effect = { label: string; est: number; se: number; lo: number; hi: number; p: number; nT: number; nC: number; effectiveN?: number };

export const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
export const variance = (a: number[]) => { const m = mean(a); return a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1); };
export const sd = (a: number[]) => Math.sqrt(variance(a));
const wmean = (v: number[], w: number[]) => { let s = 0, t = 0; for (let i = 0; i < v.length; i++) { s += w[i] * v[i]; t += w[i]; } return t > 0 ? s / t : NaN; };

/** Weighted difference in means: weighted least squares of y on [1, treat], HC1 robust standard error (statsmodels WLS, cov_type 'HC1'). Rows with weight 0 are ignored. */
export function weightedEffect(y: number[], treat: number[], w: number[], level = 0.95, label = 'Effect'): Effect {
  const idx = w.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0);
  const t = idx.filter((i) => treat[i] === 1), c = idx.filter((i) => treat[i] === 0);
  const nan = { label, est: NaN, se: NaN, lo: NaN, hi: NaN, p: NaN, nT: t.length, nC: c.length };
  if (!t.length || !c.length) return nan;
  const m1 = wmean(t.map((i) => y[i]), t.map((i) => w[i])), m0 = wmean(c.map((i) => y[i]), c.map((i) => w[i]));
  const n = idx.length;
  // Two groups: X'WX is diagonal in (control, treated) coding; meat = sum w^2 e^2 x x'.
  const W1 = t.reduce((s, i) => s + w[i], 0), W0 = c.reduce((s, i) => s + w[i], 0);
  const S1 = t.reduce((s, i) => s + w[i] ** 2 * (y[i] - m1) ** 2, 0), S0 = c.reduce((s, i) => s + w[i] ** 2 * (y[i] - m0) ** 2, 0);
  // Var(m1 - m0) = S1/W1² + S0/W0², times HC1 factor n / (n - 2).
  const se = Math.sqrt((S1 / (W1 * W1) + S0 / (W0 * W0)) * n / (n - 2));
  const est = m1 - m0, z = normInv(1 - (1 - level) / 2);
  const effN = (ws: number[]) => { const s = ws.reduce((a, b) => a + b, 0); return (s * s) / ws.reduce((a, b) => a + b * b, 0); };
  return { label, est, se, lo: est - z * se, hi: est + z * se, p: se > 0 ? 2 * (1 - normCdf(Math.abs(est / se))) : NaN, nT: t.length, nC: c.length, effectiveN: effN(idx.map((i) => w[i])) };
}

export type MatchResult = {
  n: number; nTreated: number; nControl: number; prevalence: number;
  coefs: { name: string; est: number; se: number; p: number; odds: number }[]; converged: boolean;
  ps: number[]; logit: number[]; caliperAbs: number; sdLogit: number;
  /** For each treated unit (by index), the controls matched to it, nearest first. */
  matches: Map<number, number[]>;
  unmatchedTreated: number[];
  /** Match weight per unit: treated 1 if matched, control = sum of 1/(number of controls) over the treated it serves. */
  matchWeight: number[];
  ipw?: number[];
  balance: BalanceRow[];
  effects: Effect[];
  warnings: string[];
};

/** Fit the propensity model, match, optionally weight, and report balance and effects. */
export function propensityMatch(p: Prepared, o: MatchOptions = {}): MatchResult {
  const k = Math.max(1, Math.round(o.k ?? 1)), level = o.level ?? 0.95;
  const n = p.treat.length, nT = p.treat.reduce((s, v) => s + v, 0), nC = n - nT;
  const warnings: string[] = [];
  if (n <= p.names.length + 1) throw new Error(`There are ${n} complete rows but ${p.names.length + 1} coefficients to estimate. Use fewer covariates or more rows.`);
  const X = p.X.map((r) => [1, ...r]);
  let fit;
  try { fit = fitGlm({ X, y: p.treat, names: ['Intercept', ...p.names], family: 'binomial', link: 'logit', conf: level }); } catch (e) { throw new Error('The propensity model could not be fitted: ' + (e as Error).message); }
  if (!fit.converged) warnings.push('The propensity model did not fully settle: a covariate may predict the treatment perfectly, so scores are near 0 or 1. Drop that covariate or merge rare groups.');
  const ps = fit.mu.slice(), logit = fit.eta.slice();
  if (ps.some((v) => v < 1e-6 || v > 1 - 1e-6)) warnings.push('Some scores are almost exactly 0 or 1 (near-perfect separation). Matching and weights will be unreliable for those rows.');
  const sdLogit = sd(logit), caliperAbs = o.caliper && o.caliper > 0 ? o.caliper * sdLogit : Infinity;
  // Greedy nearest neighbour, in rounds: round r gives every treated unit its r-th control.
  const treated = p.treat.map((t, i) => (t === 1 ? i : -1)).filter((i) => i >= 0).sort((a, b) => logit[b] - logit[a] || a - b);
  const controls = p.treat.map((t, i) => (t === 0 ? i : -1)).filter((i) => i >= 0);
  const used = new Set<number>(), matches = new Map<number, number[]>();
  for (const t of treated) matches.set(t, []);
  for (let r = 0; r < k; r++) {
    for (const t of treated) {
      const mine = matches.get(t)!;
      let best = -1, bd = Infinity;
      for (const c of controls) {
        if (!o.replace && used.has(c)) continue;
        if (mine.includes(c)) continue;
        const d = Math.abs(logit[t] - logit[c]);
        if (d <= caliperAbs && d < bd) { bd = d; best = c; }
      }
      if (best >= 0) { mine.push(best); used.add(best); }
    }
  }
  const matchWeight = new Array(n).fill(0);
  const unmatchedTreated: number[] = [];
  for (const [t, cs] of matches) {
    if (!cs.length) { unmatchedTreated.push(t); continue; }
    matchWeight[t] = 1;
    for (const c of cs) matchWeight[c] += 1 / cs.length;
  }
  unmatchedTreated.sort((a, b) => a - b);
  const nMatchedT = nT - unmatchedTreated.length;
  if (unmatchedTreated.length) warnings.push(`${unmatchedTreated.length} of ${nT} treated rows found no control${Number.isFinite(caliperAbs) ? ' inside the caliper' : ''} and were left out.`);
  if (nMatchedT === 0) warnings.push('No treated row could be matched. Widen the caliper or allow matching with replacement.');
  if (!o.replace && nC < nT * k) warnings.push(`Matching without replacement needs ${nT * k} controls for ${nT} treated rows at 1:${k}, and there are ${nC}. Some treated rows get fewer matches.`);

  let ipw: number[] | undefined;
  if (o.weights) {
    const P = nT / n, att = (o.estimand ?? 'ATE') === 'ATT';
    ipw = ps.map((e, i) => {
      const t = p.treat[i] === 1;
      if (att) return t ? 1 : (e / (1 - e)) * (o.stabilise ? (1 - P) / P : 1);
      return t ? (o.stabilise ? P : 1) / e : (o.stabilise ? 1 - P : 1) / (1 - e);
    });
    const mx = Math.max(...ipw);
    if (mx > 20) warnings.push(`The largest weight is ${mx.toFixed(1)}: a few rows dominate the weighted result. Consider trimming, or matching instead.`);
  }

  // Balance on each covariate column and on the propensity score.
  const cols: { name: string; v: number[] }[] = [{ name: 'Propensity score', v: ps }, ...p.names.map((nm, j) => ({ name: nm, v: p.X.map((r) => r[j]) }))];
  const ti = p.treat.map((t, i) => (t === 1 ? i : -1)).filter((i) => i >= 0), ci = p.treat.map((t, i) => (t === 0 ? i : -1)).filter((i) => i >= 0);
  const mT = ti.filter((i) => matchWeight[i] > 0), mC = ci.filter((i) => matchWeight[i] > 0);
  const balance: BalanceRow[] = cols.map(({ name, v }) => {
    const a = ti.map((i) => v[i]), b = ci.map((i) => v[i]);
    const denom = Math.sqrt((variance(a) + variance(b)) / 2);
    const sm = (d: number) => (denom > 0 ? d / denom : 0);
    const meanT = mean(a), meanC = mean(b);
    const meanT2 = mT.length ? wmean(mT.map((i) => v[i]), mT.map((i) => matchWeight[i])) : NaN, meanC2 = mC.length ? wmean(mC.map((i) => v[i]), mC.map((i) => matchWeight[i])) : NaN;
    const row: BalanceRow = { name, meanT, meanC, smd: sm(meanT - meanC), meanT2, meanC2, smd2: sm(meanT2 - meanC2) };
    if (ipw) {
      row.meanT3 = wmean(a, ti.map((i) => ipw![i])); row.meanC3 = wmean(b, ci.map((i) => ipw![i]));
      row.smd3 = sm(row.meanT3 - row.meanC3);
    }
    return row;
  });

  const effects: Effect[] = [];
  if (p.outcome) {
    effects.push(weightedEffect(p.outcome, p.treat, p.treat.map(() => 1), level, 'Unadjusted (all rows)'));
    effects.push(weightedEffect(p.outcome, p.treat, matchWeight, level, `Matched sample (effect on the treated, ATT)`));
    if (ipw) effects.push(weightedEffect(p.outcome, p.treat, ipw, level, `Weighted sample (${o.estimand ?? 'ATE'}${o.stabilise ? ', stabilised' : ''})`));
  }
  const odds = (e: number) => Math.exp(e);
  return {
    n, nTreated: nT, nControl: nC, prevalence: nT / n,
    coefs: fit.coefs.map((c) => ({ name: c.name, est: c.est, se: c.se, p: c.p, odds: odds(c.est) })), converged: fit.converged,
    ps, logit, caliperAbs, sdLogit, matches, unmatchedTreated, matchWeight, ipw, balance, effects, warnings,
  };
}

/** Counts of values in equal-width bins over [lo, hi] (the last bin includes hi), with optional weights. */
export function histogram(v: number[], bins: number, lo = 0, hi = 1, w?: number[]): number[] {
  const out = new Array(bins).fill(0);
  v.forEach((x, i) => { if (x < lo || x > hi || !Number.isFinite(x)) return; const b = Math.min(bins - 1, Math.floor(((x - lo) / (hi - lo)) * bins)); out[b] += w ? w[i] : 1; });
  return out;
}

/** Share of rows that are within the other group's score range ("common support"). */
export function overlap(ps: number[], treat: number[]) {
  const t = ps.filter((_, i) => treat[i] === 1), c = ps.filter((_, i) => treat[i] === 0);
  const lo = Math.max(Math.min(...t), Math.min(...c)), hi = Math.min(Math.max(...t), Math.max(...c));
  const inside = ps.filter((v) => v >= lo && v <= hi).length;
  return { lo, hi, share: inside / ps.length };
}

export const EXAMPLE_NOTE = 'Made-up job-training study.';
