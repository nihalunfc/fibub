// Equivalence and non-inferiority tests (two one-sided tests, TOST; Schuirmann 1987) for one sample, paired samples and
// two independent samples (Welch or Student), from raw data or summary statistics. Bounds are in raw units or in
// Cohen's d. Equivalence is declared when both one-sided tests reject, which is the same as the (1 - 2 alpha)
// confidence interval lying inside the bounds. Plain TypeScript, no DOM. Checked against statsmodels ttost_ind/ttost_paired.
import { tSf } from './hyptest.ts';
import { tInv, tCdf } from './stats.ts';

export type EqDesign = 'one' | 'paired' | 'two';
export type EqKind = 'equivalence' | 'noninf-lower' | 'noninf-upper';
export type EqSummary = { n1: number; m1: number; s1: number; n2?: number; m2?: number; s2?: number };
export type EqInput = {
  design: EqDesign; kind?: EqKind; welch?: boolean; alpha?: number;
  /** One sample: the value to be equivalent to (default 0). */
  mu0?: number;
  /** Raw data (one: x; paired: x and y of equal length; two: x and y). */
  x?: number[]; y?: number[];
  /** Or summary statistics. For paired, use n1, m1, s1 of the differences. */
  summary?: EqSummary;
  /** Bounds: lower is negative (or zero), upper positive. Units depend on boundsIn. For non-inferiority only the relevant bound is used. */
  lower: number; upper: number; boundsIn?: 'raw' | 'd';
};
export type EqResult = {
  design: EqDesign; kind: EqKind; estimate: number; se: number; df: number; sdRef: number; d: number; n: number | [number, number];
  lowerRaw: number; upperRaw: number; tL: number; tU: number; pL: number; pU: number; p: number; equivalent: boolean;
  ciLo: number; ciHi: number; ciLevel: number; alpha: number; tTwo: number; pTwo: number; ciTwoLo: number; ciTwoHi: number; method: string; sourceLabel: string; verdict: string;
};

const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const sdOf = (a: number[]) => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
const fin = (...v: number[]) => v.every((x) => Number.isFinite(x));

export function equivalence(inp: EqInput): EqResult {
  const alpha = inp.alpha ?? 0.05, kind = inp.kind ?? 'equivalence', welch = inp.welch ?? true, design = inp.design;
  if (!(alpha > 0 && alpha < 0.5)) throw new Error('The significance level must be between 0 and 0.5 (0.05 is usual).');
  let est: number, se: number, df: number, sdRef: number, n: number | [number, number], method: string, label: string;
  const clean = (a?: number[]) => (a ?? []).filter((v) => Number.isFinite(v));
  if (inp.summary) {
    const s = inp.summary;
    if (!fin(s.n1, s.m1, s.s1) || s.n1 < 2) throw new Error('Enter the sample size (2 or more), mean and standard deviation.');
    if (s.s1 < 0) throw new Error('A standard deviation cannot be negative.');
    if (design === 'two') {
      if (s.n2 === undefined || s.m2 === undefined || s.s2 === undefined || !fin(s.n2, s.m2, s.s2) || s.n2 < 2) throw new Error('Enter the sample size (2 or more), mean and standard deviation for both groups.');
      if (s.s2 < 0) throw new Error('A standard deviation cannot be negative.');
      est = s.m1 - s.m2; n = [s.n1, s.n2];
      if (welch) { const a = (s.s1 * s.s1) / s.n1, b = (s.s2 * s.s2) / s.n2; se = Math.sqrt(a + b); df = (a + b) ** 2 / ((a * a) / (s.n1 - 1) + (b * b) / (s.n2 - 1)); sdRef = Math.sqrt((s.s1 * s.s1 + s.s2 * s.s2) / 2); method = 'Welch (unequal variances)'; }
      else { df = s.n1 + s.n2 - 2; const sp = Math.sqrt(((s.n1 - 1) * s.s1 * s.s1 + (s.n2 - 1) * s.s2 * s.s2) / df); se = sp * Math.sqrt(1 / s.n1 + 1 / s.n2); sdRef = sp; method = 'Student (equal variances)'; }
      label = 'difference in means (group 1 − group 2)';
    } else {
      est = s.m1 - (design === 'one' ? inp.mu0 ?? 0 : 0); n = s.n1; df = s.n1 - 1; sdRef = s.s1; se = s.s1 / Math.sqrt(s.n1);
      method = design === 'one' ? 'One-sample t' : 'Paired t (on the differences)'; label = design === 'one' ? `mean − ${inp.mu0 ?? 0}` : 'mean difference';
    }
  } else if (design === 'two') {
    const a = clean(inp.x), b = clean(inp.y);
    if (a.length < 2 || b.length < 2) throw new Error('Each group needs at least 2 numbers.');
    return equivalence({ ...inp, x: undefined, y: undefined, summary: { n1: a.length, m1: mean(a), s1: sdOf(a), n2: b.length, m2: mean(b), s2: sdOf(b) } });
  } else if (design === 'paired') {
    const a = inp.x ?? [], b = inp.y ?? [];
    if (a.length !== b.length) throw new Error(`The two columns need the same number of rows (${a.length} and ${b.length}).`);
    const dd = a.map((v, i) => v - b[i]).filter((v) => Number.isFinite(v));
    if (dd.length < 2) throw new Error('Paired data needs at least 2 complete pairs.');
    return equivalence({ ...inp, x: undefined, y: undefined, summary: { n1: dd.length, m1: mean(dd), s1: sdOf(dd) } });
  } else {
    const a = clean(inp.x);
    if (a.length < 2) throw new Error('Enter at least 2 numbers.');
    return equivalence({ ...inp, x: undefined, y: undefined, summary: { n1: a.length, m1: mean(a), s1: sdOf(a) } });
  }
  if (!(se > 0)) throw new Error('The standard error is 0 (all values are identical), so the t tests cannot be worked out.');
  const mult = (inp.boundsIn ?? 'raw') === 'd' ? sdRef : 1;
  let lo = inp.lower * mult, up = inp.upper * mult;
  if (kind === 'equivalence') {
    if (!fin(lo, up)) throw new Error('Enter both bounds.');
    if (!(lo < up)) throw new Error('The lower bound must be below the upper bound (for example −0.5 and 0.5).');
    if (!(lo < 0 && up > 0)) { /* allowed (asymmetric about 0) but the estimate usually needs to be between them */ }
  } else if (kind === 'noninf-lower') { if (!fin(lo)) throw new Error('Enter the lower margin (a negative number: how much worse still counts as not inferior).'); up = Infinity; }
  else { if (!fin(up)) throw new Error('Enter the upper margin (a positive number: how much higher still counts as not inferior).'); lo = -Infinity; }
  const tL = Number.isFinite(lo) ? (est - lo) / se : Infinity, tU = Number.isFinite(up) ? (est - up) / se : -Infinity;
  const pL = Number.isFinite(lo) ? tSf(tL, df) : 0, pU = Number.isFinite(up) ? 1 - tSf(tU, df) : 0;
  const p = Math.max(pL, pU);
  const tc = tInv(1 - alpha, df), tc2 = tInv(1 - alpha / 2, df);
  const ciLo = kind === 'noninf-upper' ? -Infinity : est - tc * se, ciHi = kind === 'noninf-lower' ? Infinity : est + tc * se;
  const tTwo = est / se, pTwo = Math.min(1, 2 * (1 - tCdf(Math.abs(tTwo), df)));
  const equivalent = p < alpha;
  const what = kind === 'equivalence' ? 'within the equivalence bounds' : 'non-inferior';
  const verdict = equivalent
    ? `Yes: both one-sided tests reject at ${alpha}, so the difference is ${what}.${pTwo < alpha && kind === 'equivalence' ? ' It is also statistically different from 0, but by less than your margin, so it is practically negligible.' : ''}`
    : `Not shown: the larger one-sided p-value is ${+p.toPrecision(3)} (not below ${alpha}). ${kind === 'equivalence' && pTwo < alpha ? 'The groups differ from 0 and the difference is not shown to be small enough.' : 'This does not prove a difference; the data (or the sample size) cannot rule out a difference larger than your margin.'}`;
  return {
    design, kind, estimate: est, se, df, sdRef, d: est / sdRef, n, lowerRaw: lo, upperRaw: up, tL, tU, pL, pU, p, equivalent, ciLo, ciHi, ciLevel: 1 - 2 * alpha, alpha,
    tTwo, pTwo, ciTwoLo: est - tc2 * se, ciTwoHi: est + tc2 * se, method, sourceLabel: label, verdict,
  };
}

/** Smallest symmetric bound (raw units) at which the data would be called equivalent: the larger absolute 1 - 2 alpha CI limit. */
export function smallestEquivalentBound(r: EqResult): number { return Math.max(Math.abs(r.ciLo), Math.abs(r.ciHi)); }

export type SmallestMargin = { raw: number; d: number; sdRef: number; kind: EqKind; symmetric: boolean; closedForm: number; text: string };
/**
 * The tightest margin at which TOST is still significant at the chosen alpha, found by bisection on the TOST p-value
 * (it falls steadily as the margin widens). For equivalence this is the symmetric margin +-m (lower -m, upper +m); for
 * non-inferiority it is the single margin m on the chosen side. The input's own bounds are ignored; everything else
 * (data or summary, design, Welch/Student, alpha, reference value) is as given. d is the margin over the same SD as Cohen's d.
 */
export function smallestMargin(inp: EqInput): SmallestMargin {
  const kind = inp.kind ?? 'equivalence', alpha = inp.alpha ?? 0.05;
  const at = (m: number) => equivalence({ ...inp, kind, boundsIn: 'raw', lower: -m, upper: m });
  const probe = at(1), scale = Math.abs(probe.estimate) + probe.se * 50 + 1e-300;
  const pAt = (m: number) => at(m).p;
  let a = kind === 'equivalence' ? scale * 1e-14 : -scale, b = scale;
  for (let i = 0; i < 80 && !(pAt(b) < alpha); i++) b *= 2;
  if (!(pAt(a) >= alpha)) { /* already significant at the smallest margin tried (non-inferiority well beyond zero) */ }
  for (let i = 0; i < 300 && b - a > 1e-14 * (Math.abs(a) + Math.abs(b) + 1e-300); i++) { const m = (a + b) / 2; if (pAt(m) < alpha) b = m; else a = m; }
  const raw = (a + b) / 2, closed = kind === 'equivalence' ? smallestEquivalentBound(probe) : kind === 'noninf-lower' ? -probe.ciLo : probe.ciHi;
  const d = raw / probe.sdRef;
  const f = (v: number) => String(Number(v.toPrecision(4))).replace('-', '\u2212');
  const text = kind === 'equivalence'
    ? `The tightest symmetric margin the data support is \u00b1${f(raw)} in data units (d = \u00b1${f(d)}): TOST is significant at ${alpha} for any margin wider than this and not for any narrower one. Choose the margin from the subject before you look; this number is only for reading how strong the claim is.`
    : `The tightest ${kind === 'noninf-lower' ? 'lower' : 'upper'} margin the data support is ${f(kind === 'noninf-lower' ? -raw : raw)} in data units (d = ${f(kind === 'noninf-lower' ? -d : d)})${raw <= 0 ? ', which is on the better side of zero: the data support non-inferiority at any margin you could choose' : ''}. Choose the margin from the subject before you look.`;
  return { raw, d, sdRef: probe.sdRef, kind, symmetric: kind === 'equivalence', closedForm: closed, text };
}

export const EXAMPLE_EQ_ONE = '98.4\n98.9\n99.1\n98.2\n98.6\n99.0\n98.7\n98.5\n98.8\n98.3\n98.9\n98.6';
export const EXAMPLE_EQ_X = '24.1\n23.8\n25.2\n24.6\n23.9\n24.4\n25.0\n24.2\n24.7\n23.7\n24.5\n24.9';
export const EXAMPLE_EQ_Y = '24.5\n24.0\n25.1\n24.9\n24.3\n24.2\n25.3\n24.0\n24.4\n24.1\n24.8\n25.2';
