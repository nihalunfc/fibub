// Outlier tests for one column of numbers: Grubbs (one outlier, or repeated), generalised ESD (Rosner 1983),
// IQR fences and the modified z-score (Iglewicz and Hoaglin 1993). Plain TypeScript, no DOM.
// Dixon's Q is left out: its critical values have no closed formula (they come from a numerical integral of
// the order statistics) and fibub only lists values it can compute and check.
import { tInv } from './stats.ts';
import { tSf } from './hyptest.ts';
import { quantile, type QType } from './descriptive-stats.ts';

const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const sdOf = (a: number[]) => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

/** Grubbs' critical value G for n values. `alpha` is the total risk; two-sided uses alpha/(2n), one-sided alpha/n. */
export function grubbsCritical(n: number, alpha: number, sided: 1 | 2 = 2): number {
  const t = tInv(1 - alpha / (sided * n), n - 2);
  return ((n - 1) / Math.sqrt(n)) * Math.sqrt((t * t) / (n - 2 + t * t));
}
/** p-value of Grubbs' G (Bonferroni-style, as in the NIST handbook and R outliers::grubbs.test). */
export function grubbsP(G: number, n: number, sided: 1 | 2 = 2): number {
  const t2 = (G * G * n * (n - 2)) / ((n - 1) ** 2 - n * G * G);
  if (!(t2 > 0)) return 1;
  const t = Math.sqrt(t2);
  return Math.min(1, sided * n * tSf(t, n - 2));
}
export type Side = 'both' | 'high' | 'low';
export type Step = { index: number; value: number; stat: number; crit: number; p: number; flagged: boolean };

/** Grubbs' test on the most extreme point. With `iterate`, remove it and test again until a point is not flagged. */
export function grubbs(x: number[], alpha = 0.05, side: Side = 'both', iterate = false): { steps: Step[]; flagged: number[] } {
  if (x.length < 3) throw new Error("Grubbs' test needs at least 3 values.");
  const alive = x.map((_, i) => i), steps: Step[] = [], flagged: number[] = [];
  for (;;) {
    const v = alive.map((i) => x[i]), n = v.length;
    if (n < 3) break;
    const m = mean(v), s = sdOf(v);
    if (!(s > 0)) throw new Error('All the values are the same, so there is no spread to test.');
    let pick = 0;
    for (let k = 1; k < n; k++) {
      const a = side === 'both' ? Math.abs(v[k] - m) : side === 'high' ? v[k] - m : m - v[k];
      const b = side === 'both' ? Math.abs(v[pick] - m) : side === 'high' ? v[pick] - m : m - v[pick];
      if (a > b) pick = k;
    }
    const G = (side === 'both' ? Math.abs(v[pick] - m) : side === 'high' ? v[pick] - m : m - v[pick]) / s;
    const sided = side === 'both' ? 2 : 1, crit = grubbsCritical(n, alpha, sided), p = grubbsP(G, n, sided), hit = G > crit;
    steps.push({ index: alive[pick], value: v[pick], stat: G, crit, p, flagged: hit });
    if (!hit) break;
    flagged.push(alive[pick]); alive.splice(pick, 1);
    if (!iterate) break;
  }
  return { steps, flagged };
}

/** Rosner's generalised ESD: up to `maxOut` outliers, the number found is the largest i with R_i > λ_i. */
export function generalizedEsd(x: number[], maxOut: number, alpha = 0.05) {
  const n = x.length;
  if (n < 5) throw new Error('The generalised ESD test needs at least 5 values.');
  const r = Math.max(1, Math.min(maxOut, n - 3));
  const alive = x.map((_, i) => i), rows: { i: number; index: number; value: number; R: number; lambda: number }[] = [];
  for (let i = 1; i <= r; i++) {
    const v = alive.map((k) => x[k]), m = mean(v), s = sdOf(v);
    if (!(s > 0)) break;
    let pick = 0; for (let k = 1; k < v.length; k++) if (Math.abs(v[k] - m) > Math.abs(v[pick] - m)) pick = k;
    const R = Math.abs(v[pick] - m) / s, df = n - i - 1, t = tInv(1 - alpha / (2 * (n - i + 1)), df);
    rows.push({ i, index: alive[pick], value: v[pick], R, lambda: ((n - i) * t) / Math.sqrt((df + t * t) * (n - i + 1)) });
    alive.splice(pick, 1);
  }
  let count = 0; rows.forEach((row, k) => { if (row.R > row.lambda) count = k + 1; });
  return { rows, count, flagged: rows.slice(0, count).map((row) => row.index) };
}

/** Tukey's fences: below Q1 − k·IQR or above Q3 + k·IQR. */
export function iqrFences(x: number[], k = 1.5, qtype: QType = 7) {
  const s = [...x].sort((a, b) => a - b), q1 = quantile(s, 0.25, qtype), q3 = quantile(s, 0.75, qtype), iqr = q3 - q1;
  const lo = q1 - k * iqr, hi = q3 + k * iqr;
  return { q1, q3, iqr, lo, hi, flagged: x.map((v, i) => (v < lo || v > hi ? i : -1)).filter((i) => i >= 0) };
}

/** Modified z-score M = 0.6745 (x − median) / MAD; flagged when |M| exceeds the cut-off (3.5 recommended). */
export function modifiedZ(x: number[], cut = 3.5) {
  const med = median(x), mad = median(x.map((v) => Math.abs(v - med)));
  if (!(mad > 0)) throw new Error('More than half of the values are identical, so the median absolute deviation is 0 and this score cannot be worked out. Use Grubbs or the IQR fences.');
  const z = x.map((v) => (0.6745 * (v - med)) / mad);
  return { median: med, mad, z, flagged: z.map((v, i) => (Math.abs(v) > cut ? i : -1)).filter((i) => i >= 0) };
}
