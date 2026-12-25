// Circular statistics for angles, times of day and days of the year: mean direction, resultant length, circular
// variance and SD, confidence interval of the mean direction, Rayleigh and V tests, Watson-Williams test for two
// or more groups and the circular-linear correlation. Plain TypeScript, no DOM. Formulas follow Zar (1999) ch. 26-27
// as implemented in CircStat, pingouin (circ_*) and astropy.stats.circmean/circvar/circstd.
import { chi2Sf, normSf } from './hyptest.ts';
import { fSf } from './stats.ts';
import { num, parseTable } from './num.ts';

export type Unit = 'degrees' | 'radians' | 'time' | 'doy' | 'month';
export const UNITS: { id: Unit; name: string; period: number; hint: string }[] = [
  { id: 'degrees', name: 'Degrees (0 to 360)', period: 360, hint: 'Compass bearings, wind direction, phase angle.' },
  { id: 'radians', name: 'Radians (0 to 2π)', period: 2 * Math.PI, hint: 'Angles already in radians.' },
  { id: 'time', name: 'Time of day (hh:mm or hours)', period: 24, hint: 'Clock times such as 07:30 or 14.5. 24 hours is one full circle.' },
  { id: 'doy', name: 'Day of the year (1 to 365)', period: 365, hint: 'Day number in the year; 365 days is one full circle.' },
  { id: 'month', name: 'Month (1 to 12)', period: 12, hint: 'Month number; 12 months is one full circle.' },
];
const TAU = 2 * Math.PI;
export const toDeg = (r: number) => (r * 180) / Math.PI;
export const wrap = (a: number) => ((a % TAU) + TAU) % TAU;

/** One value in the chosen unit as an angle in radians (0 to 2π), or NaN when it is not a valid value. */
export function toAngle(s: string, unit: Unit): number {
  const t = (s ?? '').trim();
  if (!t) return NaN;
  const per = UNITS.find((u) => u.id === unit)!.period;
  let v: number;
  if (unit === 'time') {
    const m = t.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?$/i);
    if (m) {
      let h = +m[1]; const mi = +m[2], se = m[3] ? +m[3] : 0;
      if (m[4]) { if (h < 1 || h > 12) return NaN; h = (h % 12) + (m[4].toLowerCase() === 'pm' ? 12 : 0); }
      if (h > 24 || mi > 59 || se > 59) return NaN;
      v = h + mi / 60 + se / 3600;
    } else v = num(t);
  } else v = num(t);
  if (!Number.isFinite(v)) return NaN;
  return wrap((v / per) * TAU);
}
/** Back from an angle in radians to the unit's own scale. */
export function fromAngle(a: number, unit: Unit): number { return (wrap(a) / TAU) * UNITS.find((u) => u.id === unit)!.period; }
export function formatValue(a: number, unit: Unit): string {
  const v = fromAngle(a, unit);
  if (unit === 'time') { let m = Math.round(v * 60); m %= 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
  return String(+v.toFixed(unit === 'radians' ? 4 : 2));
}

export type Desc = { n: number; mean: number; R: number; C: number; S: number; r: number; variance: number; sd: number; angularDeviation: number; kappa: number };
/** Circular kappa estimate (Fisher 1993, as in CircStat circ_kappa). */
export function kappaHat(r: number, n?: number): number {
  let k: number;
  if (r < 0.53) k = 2 * r + r ** 3 + (5 * r ** 5) / 6;
  else if (r < 0.85) k = -0.4 + 1.39 * r + 0.43 / (1 - r);
  else k = 1 / (r ** 3 - 4 * r ** 2 + 3 * r);
  if (n !== undefined && n <= 15) { if (k < 2) k = Math.max(k - 2 / (n * k), 0); else k = ((n - 1) ** 3 * k) / (n ** 3 + n); }
  return k;
}
export function describe(a: number[]): Desc {
  const n = a.length;
  if (n < 1) throw new Error('Add at least one angle.');
  let C = 0, S = 0; for (const x of a) { C += Math.cos(x); S += Math.sin(x); }
  const R = Math.hypot(C, S), r = Math.min(1, R / n);
  return { n, mean: wrap(Math.atan2(S, C)), R, C, S, r, variance: 1 - r, sd: r > 0 ? Math.sqrt(-2 * Math.log(r)) : Infinity, angularDeviation: Math.sqrt(2 * (1 - r)), kappa: kappaHat(r, n) };
}
/** Confidence interval half-width for the mean direction (Zar 1999 eq. 26.? / CircStat circ_confmean). NaN when R is too small. */
export function meanCI(a: number[], conf = 0.95): { half: number; lo: number; hi: number } { return meanCIFromDesc(describe(a), conf); }
/** The same from a summary (n, r, mean direction) instead of the raw angles. */
export function meanCIFromDesc(d: Desc, conf = 0.95): { half: number; lo: number; hi: number } {
  const { n, r, mean } = d, R = n * r;
  const c2 = chi2Inv1(conf);
  let t: number;
  if (r < 0.9 && r > Math.sqrt(c2 / (2 * n))) t = Math.sqrt((2 * n * (2 * R * R - n * c2)) / (4 * n - c2));
  else if (r >= 0.9) t = Math.sqrt(n * n - (n * n - R * R) * Math.exp(c2 / n));
  else return { half: NaN, lo: NaN, hi: NaN };
  const half = Math.acos(Math.min(1, t / R));
  return { half, lo: wrap(mean - half), hi: wrap(mean + half) };
}
/** Chi-square quantile with 1 df: (z_{(1+p)/2})^2. */
function chi2Inv1(p: number) { let lo = 0, hi = 60; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (1 - chi2Sf(m, 1) < p) lo = m; else hi = m; } return (lo + hi) / 2; }

/** Rayleigh test of uniformity (Zar 1999 p. 617 approximation, as pingouin circ_rayleigh). */
export function rayleigh(a: number[]) { return rayleighFromDesc(describe(a)); }
export function rayleighFromDesc(d: Desc) {
  const n = d.n, R = d.R, z = (R * R) / n;
  const p = Math.min(1, Math.exp(Math.sqrt(1 + 4 * n + 4 * (n * n - R * R)) - (1 + 2 * n)));
  return { z, p, n, r: d.r };
}
/** V test of uniformity against a stated direction (radians). One-sided: is the data clustered around that direction? */
export function vTest(a: number[], dir: number) { return vTestFromDesc(describe(a), dir); }
export function vTestFromDesc(d: Desc, dir: number) {
  const v = d.R * Math.cos(d.mean - dir), u = v * Math.sqrt(2 / d.n);
  return { V: v, u, p: normSf(u) };
}
export type WW = { F: number; df1: number; df2: number; p: number; k: number; N: number; rw: number; kappa: number; beta: number; groups: Desc[]; minR: number };
/** Watson-Williams test: do 2 or more groups share one mean direction? Assumes similar concentrations (all r above about 0.45). */
export function watsonWilliams(groups: number[][]): WW {
  if (groups.length < 2) throw new Error('The Watson-Williams test needs at least 2 groups.');
  if (groups.some((g) => g.length < 2)) throw new Error('Each group needs at least 2 angles.');
  return watsonWilliamsFromDesc(groups.map(describe));
}
/** The same from each group's summary (n, R and mean direction); the pooled resultant is the sum of the group resultants as vectors. */
export function watsonWilliamsFromDesc(ds: Desc[]): WW {
  const k = ds.length;
  if (k < 2) throw new Error('The Watson-Williams test needs at least 2 groups.');
  if (ds.some((d) => d.n < 2)) throw new Error('Each group needs at least 2 angles.');
  const N = ds.reduce((s, d) => s + d.n, 0);
  const all = poolDesc(ds), sumR = ds.reduce((s, d) => s + d.R, 0);
  const rw = sumR / N, kappa = kappaHat(rw), beta = 1 + 3 / (8 * kappa);
  const A = sumR - all.R, B = N - sumR;
  if (!(B > 0)) throw new Error('Every angle in every group is identical, so there is no spread to compare.');
  const F = (beta * (N - k) * A) / ((k - 1) * B);
  return { F, df1: k - 1, df2: N - k, p: fSf(F, k - 1, N - k), k, N, rw, kappa, beta, groups: ds, minR: Math.min(...ds.map((d) => d.r)) };
}
/** Pools group summaries by their resultant vectors: each row of a published table (mean direction, r, n) is the vector n r (cos, sin). */
export function poolDesc(ds: Desc[]): Desc {
  if (!ds.length) throw new Error('Add at least one row.');
  let C = 0, S = 0, n = 0; for (const d of ds) { C += d.C; S += d.S; n += d.n; }
  const R = Math.hypot(C, S), r = Math.min(1, R / n);
  return { n, mean: wrap(Math.atan2(S, C)), R, C, S, r, variance: 1 - r, sd: r > 0 ? Math.sqrt(-2 * Math.log(r)) : Infinity, angularDeviation: Math.sqrt(2 * (1 - r)), kappa: kappaHat(r, n) };
}
/** One summary row (mean direction in radians, r from 0 to 1, n) as a Desc. */
export function descFromSummary(mean: number, r: number, n: number): Desc {
  if (!(n > 0)) throw new Error('Every n must be above 0.');
  if (!(r >= 0 && r <= 1)) throw new Error('Every r must be between 0 and 1.');
  const R = n * r;
  return { n, mean: wrap(mean), R, C: R * Math.cos(mean), S: R * Math.sin(mean), r, variance: 1 - r, sd: r > 0 ? Math.sqrt(-2 * Math.log(r)) : Infinity, angularDeviation: Math.sqrt(2 * (1 - r)), kappa: kappaHat(r, n) };
}
/** Circular-linear correlation (Mardia; Zar eq. 27.47), as pingouin circ_corrcl. */
export function circLinear(a: number[], y: number[]) {
  const n = a.length;
  if (n < 4) throw new Error('Circular-linear correlation needs at least 4 pairs.');
  const s = a.map(Math.sin), c = a.map(Math.cos);
  const cor = (u: number[], v: number[]) => { const mu = u.reduce((t, x) => t + x, 0) / n, mv = v.reduce((t, x) => t + x, 0) / n; let su = 0, sv = 0, sp = 0; for (let i = 0; i < n; i++) { su += (u[i] - mu) ** 2; sv += (v[i] - mv) ** 2; sp += (u[i] - mu) * (v[i] - mv); } return su > 0 && sv > 0 ? sp / Math.sqrt(su * sv) : NaN; };
  const rxs = cor(y, s), rxc = cor(y, c), rcs = cor(s, c);
  if (![rxs, rxc, rcs].every(Number.isFinite)) throw new Error('The linear values (or the angles) are all identical, so a correlation cannot be worked out.');
  const r2 = (rxc * rxc + rxs * rxs - 2 * rxc * rxs * rcs) / (1 - rcs * rcs);
  const r = Math.sqrt(Math.max(0, Math.min(1, r2)));
  return { r, r2: r * r, p: chi2Sf(n * r * r, 2), n };
}
/** Counts per bin for a rose diagram (bins start at 0 and run clockwise from north). */
export function binCounts(a: number[], bins: number): number[] {
  const c = new Array(bins).fill(0);
  for (const x of a) c[Math.min(bins - 1, Math.floor((wrap(x) / TAU) * bins))]++;
  return c;
}

export type Dataset = { angles: number[]; group: string[]; linear: number[]; bad: number; header: string[]; names: string[] };
/** Reads the pasted table. `col` are zero-based column picks (angle, group or -1, linear or -1). */
export function readData(text: string, unit: Unit, col: { angle: number; group: number; linear: number }): Dataset {
  const rows = parseTable(text);
  const head = rows.length > 0 && rows[0].every((c) => Number.isNaN(toAngle(c, unit))) && rows[0].some((c) => c !== '');
  const width = Math.max(0, ...rows.map((r) => r.length));
  const header = Array.from({ length: width }, (_, i) => (head && rows[0][i] ? rows[0][i] : `Column ${i + 1}`));
  const body = head ? rows.slice(1) : rows;
  const angles: number[] = [], group: string[] = [], linear: number[] = []; let bad = 0;
  for (const r of body) {
    const a = toAngle(r[col.angle] ?? '', unit);
    const y = col.linear >= 0 ? num(r[col.linear] ?? '') : 0;
    if (!Number.isFinite(a) || (col.linear >= 0 && !Number.isFinite(y))) { bad++; continue; }
    angles.push(a); group.push(col.group >= 0 ? (r[col.group] ?? '').trim() || '(blank)' : ''); linear.push(y);
  }
  return { angles, group, linear, bad, header, names: [...new Set(group)] };
}
/** Compass name for a direction in degrees. */
export function compass(deg: number) { const n = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']; return n[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16]; }

export type SummaryData = { rows: { mean: number; r: number; n: number; group: string }[]; group: string[]; bad: number; header: string[]; names: string[] };
/** Reads a table of group summaries: one row per group (or species, site, animal) with its mean direction, r and n. */
export function readSummary(text: string, unit: Unit, col: { angle: number; r: number; n: number; group: number }): SummaryData {
  const table = parseTable(text);
  const head = table.length > 0 && table[0].every((c) => Number.isNaN(toAngle(c, unit))) && table[0].some((c) => c !== '');
  const width = Math.max(0, ...table.map((r) => r.length));
  const header = Array.from({ length: width }, (_, i) => (head && table[0][i] ? table[0][i] : `Column ${i + 1}`));
  const rows: SummaryData['rows'] = []; let bad = 0;
  for (const r of (head ? table.slice(1) : table)) {
    const a = toAngle(r[col.angle] ?? '', unit), rr = num(r[col.r] ?? ''), n = num(r[col.n] ?? '');
    if (!Number.isFinite(a) || !Number.isFinite(rr) || !Number.isFinite(n) || rr < 0 || rr > 1 || !(n > 0)) { bad++; continue; }
    rows.push({ mean: a, r: rr, n, group: col.group >= 0 ? (r[col.group] ?? '').trim() || '(blank)' : '' });
  }
  return { rows, group: rows.map((r) => r.group), bad, header, names: [...new Set(rows.map((r) => r.group))] };
}
