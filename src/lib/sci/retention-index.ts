// Retention index (gas chromatography): the pure part. Kovats (isothermal, logarithmic) and van den Dool and Kratz
// (temperature programmed, linear) indices from an n-alkane ladder, back-calculation of retention times, a regression
// calibration, conversion between two columns and matching against a user's own index list. No DOM.

export type Ladder = { n: number; t: number }[];
export type Mode = 'kovats' | 'vdk';
export class RiError extends Error {}

/** Parses "carbon number, time" lines (separators: comma, tab, semicolon or spaces; "C10" is accepted for the carbon number). */
export function parseLadder(text: string): { ladder: Ladder; notes: string[] } {
  const ladder: Ladder = [], notes: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line || /^#/.test(line)) continue;
    const p = line.split(/[\s,;]+/).filter(Boolean);
    if (p.length < 2) { notes.push(`Skipped "${line}": two numbers are needed.`); continue; }
    const n = Number(p[0].replace(/^c/i, '')), t = Number(p[1]);
    if (!Number.isFinite(n) || !Number.isFinite(t)) { if (ladder.length || /\d/.test(line)) notes.push(`Skipped "${line}": not numbers.`); continue; }
    ladder.push({ n, t });
  }
  ladder.sort((a, b) => a.n - b.n);
  return { ladder, notes };
}

/** Peaks: "name, time" or just "time" per line. */
export function parsePeaks(text: string): { name: string; t: number }[] {
  const out: { name: string; t: number }[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line || /^#/.test(line)) continue;
    const p = line.split(/[\t;,]+/).map((s) => s.trim()).filter(Boolean);
    let t = NaN, name = '';
    if (p.length === 1) { const w = p[0].split(/\s+/); t = Number(w[w.length - 1]); name = w.slice(0, -1).join(' '); }
    else { t = Number(p[p.length - 1]); name = p.slice(0, -1).join(' '); if (!Number.isFinite(t) && Number.isFinite(Number(p[0]))) { t = Number(p[0]); name = p.slice(1).join(' '); } }
    if (Number.isFinite(t)) out.push({ name: name || `Peak ${out.length + 1}`, t });
  }
  return out;
}

function check(ladder: Ladder, t0: number, mode: Mode) {
  if (ladder.length < 2) throw new RiError('Give at least two n-alkanes (carbon number and retention time).');
  for (let i = 1; i < ladder.length; i++) {
    if (ladder[i].n === ladder[i - 1].n) throw new RiError(`Carbon number ${ladder[i].n} appears twice.`);
    if (ladder[i].t <= ladder[i - 1].t) throw new RiError(`Retention times must rise with carbon number (C${ladder[i].n} comes at or before C${ladder[i - 1].n}).`);
  }
  if (mode === 'kovats' && ladder[0].t - t0 <= 0) throw new RiError('The first alkane comes at or before the dead time: Kovats needs adjusted times (t minus dead time) above zero.');
}
const adj = (t: number, t0: number, mode: Mode) => (mode === 'kovats' ? t - t0 : t);

export type IndexResult = { index: number; lower: number; upper: number; extrapolated: boolean };
/**
 * Index of a peak at time t. Kovats: I = 100 [ n + (log t'x - log t'n) / (log t'(n+1) - log t'n) ] with t' = t - t0.
 * van den Dool and Kratz: I = 100 [ n + (tx - tn) / (t(n+1) - tn) ]. The two alkanes that bracket the peak are used;
 * outside the ladder the nearest two are used and the result is flagged.
 */
export function retentionIndex(t: number, ladder: Ladder, t0: number, mode: Mode): IndexResult {
  check(ladder, t0, mode);
  const f = (x: number) => (mode === 'kovats' ? Math.log10(x) : x);
  let k = -1; ladder.forEach((a, i) => { if (a.t <= t) k = i; });
  const ex = t < ladder[0].t || t > ladder[ladder.length - 1].t;
  k = Math.max(0, Math.min(ladder.length - 2, k));
  const a = ladder[k], b = ladder[k + 1];
  const x = adj(t, t0, mode);
  if (mode === 'kovats' && x <= 0) throw new RiError('This peak comes at or before the dead time.');
  const fa = f(adj(a.t, t0, mode)), fb = f(adj(b.t, t0, mode));
  const index = 100 * (a.n + ((b.n - a.n) * (f(x) - fa)) / (fb - fa));
  return { index, lower: a.n, upper: b.n, extrapolated: ex };
}

/** Expected retention time of a compound with index I (inverse of retentionIndex). */
export function expectedTime(index: number, ladder: Ladder, t0: number, mode: Mode): number {
  check(ladder, t0, mode);
  const nn = index / 100;
  let k = ladder.findIndex((a) => a.n > nn) - 1;
  if (k < 0) k = nn < ladder[0].n ? 0 : ladder.length - 2;
  const a = ladder[k], b = ladder[k + 1], fr = (nn - a.n) / (b.n - a.n);
  if (mode === 'vdk') return a.t + fr * (b.t - a.t);
  const la = Math.log10(a.t - t0), lb = Math.log10(b.t - t0);
  return t0 + Math.pow(10, la + fr * (lb - la));
}

export type Fit = { slope: number; intercept: number; r2: number; n: number; rmse: number; se: number[] };
export function linfit(x: number[], y: number[]): Fit {
  const n = x.length; if (n < 2) throw new RiError('At least two points are needed for a line.');
  const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0, syy = 0; for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
  if (sxx === 0) throw new RiError('All x values are the same, so no line can be fitted.');
  const slope = sxy / sxx, intercept = my - slope * mx;
  let ss = 0; for (let i = 0; i < n; i++) ss += (y[i] - intercept - slope * x[i]) ** 2;
  const s2 = n > 2 ? ss / (n - 2) : NaN;
  return { slope, intercept, r2: syy > 0 ? 1 - ss / syy : 1, n, rmse: Math.sqrt(ss / n), se: [Math.sqrt(s2 / sxx), Math.sqrt(s2 * (1 / n + mx * mx / sxx))] };
}

/** Isothermal regression: log10(t - t0) = a + b n over the whole ladder, so I = 100 (log t' - a) / b. Returns the line. */
export function ladderFit(ladder: Ladder, t0: number): Fit {
  check(ladder, t0, 'kovats');
  return linfit(ladder.map((a) => a.n), ladder.map((a) => Math.log10(a.t - t0)));
}
export const indexFromFit = (t: number, t0: number, f: Fit) => (100 * (Math.log10(t - t0) - f.intercept)) / f.slope;

/** Dead time estimated from three consecutive alkanes (Peterson and Hirsch): t0 = (t1 t3 - t2^2) / (t1 + t3 - 2 t2). */
export function deadTimeFromAlkanes(t1: number, t2: number, t3: number): number {
  const d = t1 + t3 - 2 * t2; if (Math.abs(d) < 1e-12) throw new RiError('The three times are evenly spaced, so the dead time cannot be found this way.');
  return (t1 * t3 - t2 * t2) / d;
}

/** Pairs "index on column A, index on column B" (two numbers per line, optionally a name first). */
export function parsePairs(text: string): { name: string; a: number; b: number }[] {
  const out: { name: string; a: number; b: number }[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line || /^#/.test(line)) continue;
    const p = line.split(/[\t;,]+|\s{2,}/).map((s) => s.trim()).filter(Boolean);
    const nums = p.map(Number);
    if (nums.length >= 2 && nums.slice(-2).every(Number.isFinite)) out.push({ name: p.slice(0, -2).join(' ') || `Compound ${out.length + 1}`, a: nums[nums.length - 2], b: nums[nums.length - 1] });
    else { const w = line.split(/\s+/), n2 = w.slice(-2).map(Number); if (n2.length === 2 && n2.every(Number.isFinite)) out.push({ name: w.slice(0, -2).join(' ') || `Compound ${out.length + 1}`, a: n2[0], b: n2[1] }); }
  }
  return out;
}
/** Linear conversion I_B = slope I_A + intercept from compounds measured on both columns. */
export function columnConversion(pairs: { a: number; b: number }[]): Fit {
  if (pairs.length < 2) throw new RiError('Give at least two compounds with an index on both columns.');
  return linfit(pairs.map((p) => p.a), pairs.map((p) => p.b));
}

export type LibEntry = { name: string; index: number; tol?: number };
/** Library lines: "name, index" or "name, index, tolerance". */
export function parseLibrary(text: string): LibEntry[] {
  const out: LibEntry[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line || /^#/.test(line)) continue;
    const p = line.split(/[\t;,]+/).map((s) => s.trim()).filter(Boolean);
    const nums = p.map(Number);
    if (p.length >= 3 && Number.isFinite(nums[p.length - 1]) && Number.isFinite(nums[p.length - 2])) out.push({ name: p.slice(0, -2).join(', '), index: nums[p.length - 2], tol: nums[p.length - 1] });
    else if (p.length >= 2 && Number.isFinite(nums[p.length - 1])) out.push({ name: p.slice(0, -1).join(', '), index: nums[p.length - 1] });
    else if (p.length === 1) { const w = line.split(/\s+/), v = Number(w[w.length - 1]); if (w.length > 1 && Number.isFinite(v)) out.push({ name: w.slice(0, -1).join(' '), index: v }); }
  }
  return out;
}
/** Library entries within the tolerance (default `tol`) of an index, closest first. */
export function matchLibrary(index: number, lib: LibEntry[], tol: number): { name: string; index: number; diff: number }[] {
  return lib.filter((e) => Math.abs(e.index - index) <= (e.tol ?? tol)).map((e) => ({ name: e.name, index: e.index, diff: index - e.index })).sort((a, b) => Math.abs(a.diff) - Math.abs(b.diff));
}

/** A made-up temperature-programmed run (times in minutes) for the page's first look. */
export const EXAMPLE = {
  t0: 1.2,
  ladder: 'C8, 4.52\nC9, 6.31\nC10, 8.37\nC11, 10.55\nC12, 12.78\nC13, 14.97\nC14, 17.06\nC15, 19.04\nC16, 20.91',
  peaks: 'limonene, 9.02\nlinalool, 10.58\nmenthol, 12.19\nunknown A, 7.15\nunknown B, 15.8',
  library: 'limonene, 1030, 10\nlinalool, 1100, 10\nmenthol, 1173, 10\nalpha-pinene, 934\nbeta-caryophyllene, 1420\nnonanal, 1104',
  pairs: 'alpha-pinene, 934, 1025\nlimonene, 1030, 1200\ngamma-terpinene, 1060, 1245\nterpinolene, 1088, 1285\nundecane, 1100, 1100\ndodecane, 1200, 1200',
};
