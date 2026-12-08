// Everyday microplate analysis, the jobs people open SoftMax Pro or Gen5 for: read a 96- or 384-well export (grid or
// long format, one read or a kinetic series), map wells to groups, subtract blanks, flag outliers, fit a 4PL or 5PL
// standard curve and back-calculate samples, Z' factor and edge-effect checks for screens, growth rate, lag and
// doubling time from log-linear fits, and initial rate (Vmax) from the steepest linear stretch. Plain TypeScript.
import { num } from './num.ts';
import { levenbergMarquardt } from './fit.ts';
import { tSf } from './hyptest.ts';

// ---------- reading a plate ----------
export type Plate = { rows: number; cols: number; reads: number; times: number[]; hasTimes: boolean; v: Float64Array };
export const rowName = (r: number) => String.fromCharCode(65 + r);
export const wellName = (r: number, c: number) => `${rowName(r)}${c + 1}`;
export const wellIndex = (cols: number, r: number, c: number) => r * cols + c;
const NO = NaN;

function splitLine(l: string): string[] {
  const t = l.includes('\t') ? '\t' : l.includes(';') ? ';' : /,/.test(l) && !/^\s*\d+,\d+\s*$/.test(l) ? ',' : null;
  return (t ? l.split(t) : l.trim().split(/\s+/)).map((c) => c.trim().replace(/^"(.*)"$/, '$1'));
}
const isNum = (s: string) => s !== '' && !Number.isNaN(num(s));
function parseWell(s: string): { r: number; c: number } | null {
  const m = s.trim().match(/^([A-Pa-p])\s*0*(\d{1,2})$/); if (!m) return null;
  return { r: m[1].toUpperCase().charCodeAt(0) - 65, c: Number(m[2]) - 1 };
}

/** Reads grid blocks (header row of column numbers, then rows A, B, ...; several blocks = several reads) or long tables (Well, Time, Value). */
export function parsePlates(text: string): Plate {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').map((l) => l.trim());
  const nonEmpty = lines.filter((l) => l && !l.startsWith('#'));
  if (!nonEmpty.length) throw new Error('Paste a plate: a grid with rows A to H and columns 1 to 12, or a table with Well and Value columns.');
  const head = splitLine(nonEmpty[0]).map((h) => h.toLowerCase());
  const wcol = head.findIndex((h) => /^well/.test(h));
  if (wcol >= 0 && head.length >= 2) return parseLong(nonEmpty.map(splitLine), head, wcol);
  type Blk = { rows: Map<number, string[]>; time: number | null };
  const blocks: Blk[] = []; let cur: Blk | null = null, pendingTime: number | null = null, lastRow = -1;
  for (const raw of lines) {
    if (!raw || raw.startsWith('#')) { cur = null; continue; }
    const cells = splitLine(raw), first = cells[0];
    const lab = /^[A-Pa-p]$/.test(first) ? first.toUpperCase().charCodeAt(0) - 65 : -1;
    if (lab >= 0 && cells.length > 1 && cells.slice(1).some((c) => isNum(c))) {
      if (!cur || lab <= lastRow) { cur = { rows: new Map(), time: pendingTime }; blocks.push(cur); pendingTime = null; }
      cur.rows.set(lab, cells.slice(1)); lastRow = lab; continue;
    }
    const nums = cells.filter((c) => c !== '');
    if (nums.length >= 2 && nums.every((c) => isNum(c)) && nums.map(num).every((v, i) => v === i + 1)) { cur = null; lastRow = -1; continue; } // column number header
    const t = raw.match(/(?:time|^t)\s*(?:\([^)]*\))?\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)/i) ?? raw.match(/(-?\d+(?:[.,]\d+)?)\s*(?:s|sec|seconds|min|minutes|h|hr|hours)\b/i);
    pendingTime = t ? num(t[1]) : pendingTime; cur = null; lastRow = -1;
  }
  if (!blocks.length) {
    // a bare matrix of numbers, rows A, B, C ... in order, blocks split by blank lines
    const bl: string[][][] = []; let group: string[][] = [];
    for (const raw of lines) { if (!raw) { if (group.length) { bl.push(group); group = []; } continue; } const cells = splitLine(raw); if (cells.every(isNum)) group.push(cells); else if (group.length) { bl.push(group); group = []; } }
    if (group.length) bl.push(group);
    if (!bl.length) throw new Error('No plate found. A grid needs row letters (A, B, ...) at the start of each line, or use a table with Well and Value columns.');
    bl.forEach((g2) => blocks.push({ rows: new Map(g2.map((r, i) => [i, r] as [number, string[]])), time: null }));
  }
  let maxR = 0, maxC = 0; for (const b of blocks) for (const [r, cells] of b.rows) { maxR = Math.max(maxR, r); maxC = Math.max(maxC, cells.length - 1); }
  const rows = maxR < 8 ? 8 : maxR < 16 ? 16 : maxR + 1, cols = maxC < 12 ? 12 : maxC < 24 ? 24 : maxC + 1;
  if (rows * cols > 1536) throw new Error('This looks bigger than a 384-well plate. Plates up to 16 rows by 24 columns are supported.');
  const reads = blocks.length, v = new Float64Array(rows * cols * reads).fill(NO);
  blocks.forEach((b, k) => { for (const [r, cells] of b.rows) cells.forEach((cell, c) => { if (isNum(cell)) v[wellIndex(cols, r, c) * reads + k] = num(cell); }); });
  const hasTimes = blocks.every((b) => b.time !== null) && reads > 1;
  return { rows, cols, reads, times: hasTimes ? blocks.map((b) => b.time!) : blocks.map((_, i) => i), hasTimes, v };
}
function parseLong(t: string[][], head: string[], wcol: number): Plate {
  const vcol = head.findIndex((h, i) => i !== wcol && /value|od|abs|signal|rfu|rlu|fluor|lum|intens|read|data|raw|result/.test(h) && !/^read$/.test(h) && !/time/.test(h)), tcol = head.findIndex((h) => /time|cycle|^read$|kinetic|minute|hour|second/.test(h));
  const vc = vcol >= 0 ? vcol : head.findIndex((_, i) => i !== wcol && i !== tcol);
  if (vc < 0) throw new Error('The table needs a Well column and a Value column.');
  const recs: { r: number; c: number; t: number; x: number }[] = []; let bad = 0;
  for (const row of t.slice(1)) { const w = parseWell(row[wcol] ?? ''); if (!w) { bad++; continue; } const x = isNum(row[vc] ?? '') ? num(row[vc]) : NO; recs.push({ r: w.r, c: w.c, t: tcol >= 0 && isNum(row[tcol] ?? '') ? num(row[tcol]) : 0, x }); }
  if (!recs.length) throw new Error(`No well names such as A1 or B07 were found in the "${t[0][wcol]}" column.`);
  void bad;
  const times = [...new Set(recs.map((r) => r.t))].sort((a, b) => a - b), maxR = Math.max(...recs.map((r) => r.r)), maxC = Math.max(...recs.map((r) => r.c));
  const rows = maxR < 8 ? 8 : maxR < 16 ? 16 : maxR + 1, cols = maxC < 12 ? 12 : maxC < 24 ? 24 : maxC + 1, reads = times.length, v = new Float64Array(rows * cols * reads).fill(NO);
  for (const r of recs) v[wellIndex(cols, r.r, r.c) * reads + times.indexOf(r.t)] = r.x;
  return { rows, cols, reads, times: reads > 1 ? times : [0], hasTimes: tcol >= 0 && reads > 1, v };
}
export const valueAt = (p: Plate, w: number, k: number) => p.v[w * p.reads + k];
export const series = (p: Plate, w: number): number[] => Array.from({ length: p.reads }, (_, k) => p.v[w * p.reads + k]);

// ---------- layout ----------
export type Kind = 'sample' | 'blank' | 'standard' | 'pos' | 'neg';
export const KINDS: { kind: Kind; label: string }[] = [{ kind: 'sample', label: 'Sample' }, { kind: 'standard', label: 'Standard' }, { kind: 'blank', label: 'Blank' }, { kind: 'pos', label: 'Positive control' }, { kind: 'neg', label: 'Negative control' }];
export type WellDef = { kind: Kind; name: string; conc?: number; dil: number };
export type Layout = (WellDef | undefined)[];
export const groupKey = (d: WellDef) => `${d.kind}|${d.name}|${d.conc ?? ''}`;
export type Group = { key: string; kind: Kind; name: string; conc?: number; dil: number; wells: number[] };
export function groupsOf(lay: Layout, kinds?: Kind[]): Group[] {
  const m = new Map<string, Group>();
  lay.forEach((d, w) => { if (!d || (kinds && !kinds.includes(d.kind))) return; const k = groupKey(d); let g = m.get(k); if (!g) { g = { key: k, kind: d.kind, name: d.name, conc: d.conc, dil: d.dil, wells: [] }; m.set(k, g); } g.wells.push(w); });
  return [...m.values()];
}
export function layoutToCsv(lay: Layout, cols: number): string {
  const out = ['well,kind,name,concentration,dilution'];
  lay.forEach((d, w) => { if (d) out.push(`${wellName(Math.floor(w / cols), w % cols)},${d.kind},${/[",]/.test(d.name) ? `"${d.name.replace(/"/g, '""')}"` : d.name},${d.conc ?? ''},${d.dil}`); });
  return out.join('\n') + '\n';
}
export function layoutFromCsv(text: string, rows: number, cols: number): Layout {
  const lay: Layout = new Array(rows * cols).fill(undefined), lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim());
  if (!lines.length) return lay;
  const start = /^well/i.test(lines[0]) ? 1 : 0;
  for (const l of lines.slice(start)) {
    const c = l.match(/("([^"]|"")*"|[^,]*)(,|$)/g)?.map((s) => s.replace(/,$/, '').replace(/^"(.*)"$/, '$1').replace(/""/g, '"').trim()) ?? [];
    const w = parseWell(c[0] ?? ''); if (!w) throw new Error(`Layout line "${l}": the first item must be a well such as A1.`);
    if (w.r >= rows || w.c >= cols) throw new Error(`Layout line "${l}": ${c[0]} is outside this ${rows * cols}-well plate.`);
    const kind = (c[1] ?? '').toLowerCase() as Kind; if (!KINDS.some((k) => k.kind === kind)) throw new Error(`Layout line "${l}": the kind must be one of sample, standard, blank, pos, neg.`);
    lay[wellIndex(cols, w.r, w.c)] = { kind, name: c[2] ?? '', conc: c[3] !== undefined && c[3] !== '' && isNum(c[3]) ? num(c[3]) : undefined, dil: c[4] && isNum(c[4]) ? num(c[4]) : 1 };
  }
  return lay;
}

// ---------- small statistics ----------
export const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);
export const sd = (a: number[]) => { if (a.length < 2) return NaN; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
export const median = (a: number[]) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
export const mad = (a: number[]) => { const m = median(a); return median(a.map((x) => Math.abs(x - m))); };
const finite = (a: number[]) => a.filter((x) => Number.isFinite(x));

// ---------- endpoint signal, blanks, replicates ----------
export type ReadSel = { mode: 'last' | 'first' | 'index' | 'mean'; index?: number };
export function endpoint(p: Plate, sel: ReadSel): Float64Array {
  const out = new Float64Array(p.rows * p.cols);
  for (let w = 0; w < out.length; w++) {
    const s = series(p, w);
    out[w] = sel.mode === 'last' ? s[p.reads - 1] : sel.mode === 'first' ? s[0] : sel.mode === 'index' ? s[Math.min(Math.max(sel.index ?? 0, 0), p.reads - 1)] : mean(finite(s));
  }
  return out;
}
export function blankValue(lay: Layout, x: ArrayLike<number>): { mean: number; n: number; sd: number } {
  const v = lay.map((d, w) => (d?.kind === 'blank' ? x[w] : NaN)).filter(Number.isFinite);
  return { mean: v.length ? mean(v) : 0, n: v.length, sd: sd(v) };
}
export type RepStat = { key: string; kind: Kind; name: string; conc?: number; dil: number; n: number; mean: number; sd: number; cv: number; values: number[]; wells: number[]; flagged: number[]; usable: number[] };
/** Replicate statistics per group; outlier wells are flagged by a robust z-score (n of 3 or more) or by a large spread (duplicates). */
export function replicateStats(lay: Layout, x: ArrayLike<number>, opt: { cvMax: number; zMax: number; exclude: Set<number> }): RepStat[] {
  return groupsOf(lay).map((g) => {
    const all = g.wells.map((w) => ({ w, x: x[w] })).filter((o) => Number.isFinite(o.x)), flagged: number[] = [];
    if (all.length >= 3) { const m = median(all.map((o) => o.x)), md = mad(all.map((o) => o.x)) || 1e-12; all.forEach((o) => { if (Math.abs((0.6745 * (o.x - m)) / md) > opt.zMax) flagged.push(o.w); }); }
    else if (all.length === 2) { const mm = mean(all.map((o) => o.x)); if (mm !== 0 && Math.abs(all[0].x - all[1].x) / 2 / Math.abs(mm) * Math.SQRT2 * 100 > opt.cvMax) flagged.push(...all.map((o) => o.w)); }
    const use = all.filter((o) => !opt.exclude.has(o.w) && !(flagged.includes(o.w) && all.length >= 3));
    const vals = use.map((o) => o.x), m = mean(vals), s = sd(vals);
    return { key: g.key, kind: g.kind, name: g.name, conc: g.conc, dil: g.dil, n: vals.length, mean: m, sd: s, cv: vals.length > 1 && m !== 0 ? (100 * s) / Math.abs(m) : NaN, values: vals, wells: g.wells, flagged, usable: use.map((o) => o.w) };
  });
}

// ---------- 4PL and 5PL standard curve ----------
export type Model = '4PL' | '5PL';
export type Weighting = 'none' | '1/y' | '1/y2';
export type Curve = { model: Model; a: number; d: number; c: number; b: number; g: number; se: { a: number; d: number; c: number; b: number; g: number }; sse: number; df: number; s: number; r2: number; converged: boolean; weighting: Weighting; f: (x: number) => number; inv: (y: number) => number; increasing: boolean };
const logistic = (x: number, a: number, d: number, c: number, b: number, g: number) => (x <= 0 ? a : d + (a - d) / Math.pow(1 + Math.pow(x / c, b), g));
export function fitCurve(x: number[], y: number[], model: Model, weighting: Weighting = 'none'): Curve {
  const pts = x.map((v, i) => ({ x: v, y: y[i] })).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && p.x > 0).sort((p, q) => p.x - q.x);
  const np = model === '4PL' ? 4 : 5, uniq = new Set(pts.map((p) => p.x)).size;
  if (pts.length < np + 1 || uniq < np + 1) throw new Error(`A ${model} curve has ${np} numbers, so it needs at least ${np + 1} different standard concentrations above zero (found ${uniq}).`);
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), yLo = ys[0], yHi = ys[ys.length - 1], rng = Math.max(...ys) - Math.min(...ys), eps = (0.01 * rng) ** 2 || 1e-12;
  const w = ys.map((v) => (weighting === 'none' ? 1 : weighting === '1/y' ? 1 / Math.max(Math.abs(v), Math.sqrt(eps)) : 1 / Math.max(v * v, eps)));
  const up = yHi >= yLo, mid = (yLo + yHi) / 2; let c0 = Math.sqrt(xs[0] * xs[xs.length - 1]);
  for (let i = 1; i < pts.length; i++) if ((ys[i - 1] - mid) * (ys[i] - mid) <= 0 && ys[i] !== ys[i - 1]) { const f = (mid - ys[i - 1]) / (ys[i] - ys[i - 1]); c0 = Math.exp(Math.log(xs[i - 1]) + f * (Math.log(xs[i]) - Math.log(xs[i - 1]))); break; }
  const ext = rng * 0.1 * (up ? 1 : -1);
  const model1 = (xv: number, p: number[]) => logistic(xv, p[0], p[1], Math.exp(p[2]), Math.exp(p[3]), model === '5PL' ? Math.exp(p[4]) : 1);
  let best: ReturnType<typeof levenbergMarquardt> | null = null;
  for (const b0 of [1, 0.5, 2, 3]) for (const dd of [0, 1, 3]) for (const cf of [1, 0.3, 3]) for (const g0 of model === '5PL' ? [1, 0.5, 2] : [1]) {
    const p0 = [yLo - 0.3 * ext * (dd === 0 ? 0 : 1), yHi + dd * ext, Math.log(c0 * cf), Math.log(b0), ...(model === '5PL' ? [Math.log(g0)] : [])];
    try { const r = levenbergMarquardt(model1, xs, ys, p0, { w, maxIter: 300 }); if (Number.isFinite(r.sse) && (!best || r.sse < best.sse - 1e-14)) best = r; } catch { /* next start */ }
    if (best && best.r2 > 0.9999 && dd === 0) break;
  }
  if (!best) throw new Error('The curve could not be fitted. Check the standards: they should rise or fall smoothly with concentration.');
  const [a, d, lc, lb, lg] = best.p, c = Math.exp(lc), b = Math.exp(lb), g = model === '5PL' ? Math.exp(lg) : 1;
  const se = { a: best.se[0], d: best.se[1], c: c * best.se[2], b: b * best.se[3], g: model === '5PL' ? g * best.se[4] : 0 };
  const inv = (yv: number) => { const r = (a - d) / (yv - d); if (!(r > 1)) return NaN; const q = Math.pow(r, 1 / g) - 1; return q > 0 ? c * Math.pow(q, 1 / b) : NaN; };
  return { model, a, d, c, b, g, se, sse: best.sse, df: best.df, s: best.s, r2: best.r2, converged: best.converged, weighting, f: (xv: number) => logistic(xv, a, d, c, b, g), inv, increasing: d > a };
}
export type Back = { conc: number; status: 'ok' | 'below' | 'above' | 'off' };
/** Concentration from a signal, with a flag when the signal lies outside the standards' range or the curve's asymptotes. */
export function backCalc(cur: Curve, y: number, lo: number, hi: number): Back {
  if (!Number.isFinite(y)) return { conc: NaN, status: 'off' };
  const c = cur.inv(y); if (!Number.isFinite(c)) return { conc: NaN, status: 'off' };
  const mn = Math.min(lo, hi), mx = Math.max(lo, hi);
  return { conc: c, status: y < mn ? (cur.increasing ? 'below' : 'above') : y > mx ? (cur.increasing ? 'above' : 'below') : 'ok' };
}
export type StdRow = { conc: number; signal: number; n: number; back: number; recovery: number; ok: boolean };
export type SampleRow = { name: string; dil: number; n: number; signal: number; sd: number; cv: number; conc: number; concSd: number; concCv: number; status: Back['status']; final: number; wells: number[] };
export type StdAnalysis = { curve: Curve; stds: StdRow[]; samples: SampleRow[]; blank: { mean: number; n: number; sd: number }; lloq: number; uloq: number; lod: number; excluded: number[] };
export function standardCurve(p: Plate, lay: Layout, sel: ReadSel, o: { model: Model; weighting: Weighting; subtractBlank: boolean; cvMax: number; zMax: number; exclude: Set<number> }): StdAnalysis {
  const raw = endpoint(p, sel), blank = blankValue(lay, raw), x = Float64Array.from(raw, (v) => v - (o.subtractBlank ? blank.mean : 0));
  const stats = replicateStats(lay, x, { cvMax: o.cvMax, zMax: o.zMax, exclude: o.exclude });
  const std = stats.filter((s) => s.kind === 'standard' && s.conc !== undefined && s.n > 0 && s.conc > 0);
  if (std.length < 1) throw new Error('Label some wells as Standard with a concentration above zero (use the Standards helper).');
  const curve = fitCurve(std.map((s) => s.conc!), std.map((s) => s.mean), o.model, o.weighting);
  const lo = Math.min(...std.map((s) => s.mean)), hi = Math.max(...std.map((s) => s.mean));
  const stds: StdRow[] = std.sort((a, b) => a.conc! - b.conc!).map((s) => { const back = curve.inv(s.mean), rec = (100 * back) / s.conc!; return { conc: s.conc!, signal: s.mean, n: s.n, back, recovery: rec, ok: Number.isFinite(rec) && rec >= 80 && rec <= 120 }; });
  const samples: SampleRow[] = stats.filter((s) => s.kind === 'sample' && s.n > 0).map((s) => {
    const b = backCalc(curve, s.mean, lo, hi), per = s.values.map((v) => curve.inv(v)).filter(Number.isFinite), cs = sd(per);
    return { name: s.name, dil: s.dil, n: s.n, signal: s.mean, sd: s.sd, cv: s.cv, conc: b.conc, concSd: cs, concCv: per.length > 1 && mean(per) ? (100 * cs) / mean(per) : NaN, status: b.status, final: b.conc * s.dil, wells: s.wells };
  });
  const okC = stds.filter((r) => r.ok).map((r) => r.conc);
  // LOD from the blank: signal blank mean + 3 SD, as concentration (when blanks are given)
  const lod = blank.n > 1 && o.subtractBlank ? curve.inv(3 * blank.sd) : NaN;
  return { curve, stds, samples, blank, lloq: okC.length ? Math.min(...okC) : NaN, uloq: okC.length ? Math.max(...okC) : NaN, lod, excluded: stats.flatMap((s) => s.flagged) };
}

// ---------- screens: Z', normalisation, hits, edge effect ----------
export type ZStats = { zp: number; sb: number; sn: number; sw: number; mp: number; mn: number; sp: number; sd: number; cvp: number; cvn: number; np: number; nn: number };
export function zFactor(pos: number[], neg: number[]): ZStats {
  const mp = mean(pos), mn = mean(neg), sp = sd(pos), s2 = sd(neg), win = Math.abs(mp - mn);
  const hiM = Math.max(Math.abs(mp), Math.abs(mn)), loM = Math.min(Math.abs(mp), Math.abs(mn)), loS = Math.abs(mp) < Math.abs(mn) ? sp : s2;
  return { zp: 1 - (3 * (sp + s2)) / win, sb: hiM / loM, sn: win / loS, sw: (win - 3 * (sp + s2)) / Math.max(sp, s2), mp, mn, sp, sd: s2, cvp: (100 * sp) / Math.abs(mp), cvn: (100 * s2) / Math.abs(mn), np: pos.length, nn: neg.length };
}
export const zComment = (z: number) => (!Number.isFinite(z) ? 'Not available' : z >= 0.5 ? 'Excellent: a screen can separate hits from the rest' : z > 0 ? 'Marginal: usable, but expect some false calls' : 'Not usable: the controls overlap');
export type Hit = { well: number; name: string; value: number; pct: number; z: number; hit: boolean };
export type ScreenAnalysis = { z: ZStats; pct: Float64Array; hits: Hit[]; threshold: number; centre: number; spread: number };
export function screen(p: Plate, lay: Layout, sel: ReadSel, o: { subtractBlank: boolean; zMin: number; exclude: Set<number> }): ScreenAnalysis {
  const raw = endpoint(p, sel), blank = blankValue(lay, raw), x = Float64Array.from(raw, (v) => v - (o.subtractBlank ? blank.mean : 0));
  const take = (k: Kind) => lay.map((d, w) => (d?.kind === k && !o.exclude.has(w) ? x[w] : NaN)).filter(Number.isFinite);
  const pos = take('pos'), neg = take('neg');
  if (pos.length < 2 || neg.length < 2) throw new Error('Label at least two positive-control and two negative-control wells (the Z′ factor needs both).');
  const z = zFactor(pos, neg), span = z.mp - z.mn;
  if (!span) throw new Error('The positive and negative controls have the same average, so there is no assay window.');
  const pct = Float64Array.from(x, (v) => (100 * (v - z.mn)) / span);
  const smp = lay.map((d, w) => (d?.kind === 'sample' && !o.exclude.has(w) && Number.isFinite(pct[w]) ? w : -1)).filter((w) => w >= 0);
  const centre = median(smp.map((w) => pct[w])), spread = 1.4826 * mad(smp.map((w) => pct[w])) || sd(smp.map((w) => pct[w])) || 1e-9;
  const hits = smp.map((w) => { const zz = (pct[w] - centre) / spread; return { well: w, name: lay[w]!.name, value: x[w], pct: pct[w], z: zz, hit: Math.abs(zz) >= o.zMin }; });
  return { z, pct, hits, threshold: o.zMin, centre, spread };
}
export type Edge = { nEdge: number; nInner: number; meanEdge: number; meanInner: number; diffPct: number; p: number; rowSlope: number; rowP: number; colSlope: number; colP: number };
function slopeP(xs: number[], ys: number[]): { slope: number; p: number } {
  const n = xs.length; if (n < 4) return { slope: NaN, p: NaN };
  const mx = mean(xs), my = mean(ys); let sxx = 0, sxy = 0, syy = 0; xs.forEach((x, i) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (ys[i] - my); syy += (ys[i] - my) ** 2; });
  if (sxx === 0) return { slope: NaN, p: NaN };
  const slope = sxy / sxx, sse = syy - slope * sxy, t = slope / Math.sqrt(Math.max(sse, 1e-300) / (n - 2) / sxx);
  return { slope, p: Math.min(1, 2 * tSf(Math.abs(t), n - 2)) };
}
/** Compares the outer ring of wells with the inner wells (same kind of material assumed) and looks for row or column drift. */
export function edgeEffect(p: Plate, lay: Layout, x: ArrayLike<number>, kinds: Kind[], skip: Set<number> = new Set()): Edge {
  const e: number[] = [], i: number[] = [], rs: number[] = [], rv: number[] = [], cs: number[] = [], cv: number[] = [];
  lay.forEach((d, w) => { if (!d || !kinds.includes(d.kind) || !Number.isFinite(x[w]) || skip.has(w)) return; const r = Math.floor(w / p.cols), c = w % p.cols; (r === 0 || c === 0 || r === p.rows - 1 || c === p.cols - 1 ? e : i).push(x[w]); rs.push(r); rv.push(x[w]); cs.push(c); cv.push(x[w]); });
  if (e.length < 3 || i.length < 3) throw new Error('The edge check needs at least 3 wells on the outer ring and 3 inside, all of the kinds ticked.');
  const me = mean(e), mi = mean(i), se2 = sd(e) ** 2 / e.length, si2 = sd(i) ** 2 / i.length, t = (me - mi) / Math.sqrt(se2 + si2), df = (se2 + si2) ** 2 / (se2 ** 2 / (e.length - 1) + si2 ** 2 / (i.length - 1));
  const r = slopeP(rs, rv), c = slopeP(cs, cv);
  return { nEdge: e.length, nInner: i.length, meanEdge: me, meanInner: mi, diffPct: (100 * (me - mi)) / Math.abs(mi), p: Math.min(1, 2 * tSf(Math.abs(t), df)), rowSlope: r.slope, rowP: r.p, colSlope: c.slope, colP: c.p };
}

// ---------- kinetics ----------
function ols(t: number[], y: number[]) {
  const n = t.length, mt = mean(t), my = mean(y); let sxx = 0, sxy = 0, syy = 0; t.forEach((x, i) => { sxx += (x - mt) ** 2; sxy += (x - mt) * (y[i] - my); syy += (y[i] - my) ** 2; });
  const slope = sxx > 0 ? sxy / sxx : NaN, r2 = syy > 0 ? (sxy * sxy) / (sxx * syy) : 1;
  return { slope, intercept: my - slope * mt, r2, n, mt, my };
}
export type Growth = { ok: boolean; reason?: string; mu: number; doubling: number; lag: number; ymax: number; y0: number; r2: number; t1: number; t2: number; intercept: number; points: number };
/** Maximum specific growth rate from the steepest window of ln(y) against time, lag by the tangent method, doubling time ln2/mu. */
export function growth(t: number[], y: number[], o: { window: number; minY: number }): Growth {
  const bad = (reason: string): Growth => ({ ok: false, reason, mu: NaN, doubling: NaN, lag: NaN, ymax: NaN, y0: NaN, r2: NaN, t1: NaN, t2: NaN, intercept: NaN, points: 0 });
  const idx = y.map((v, i) => (Number.isFinite(v) && v > o.minY && Number.isFinite(t[i]) ? i : -1)).filter((i) => i >= 0);
  if (idx.length < o.window) return bad(`fewer than ${o.window} readings above ${o.minY}`);
  let best: (ReturnType<typeof ols> & { a: number }) | null = null;
  for (let a = 0; a + o.window <= y.length; a++) {
    const ix = Array.from({ length: o.window }, (_, k) => a + k); if (ix.some((i) => !(Number.isFinite(y[i]) && y[i] > o.minY))) continue;
    const r = ols(ix.map((i) => t[i]), ix.map((i) => Math.log(y[i])));
    if (Number.isFinite(r.slope) && (!best || r.slope > best.slope)) best = { ...r, a };
  }
  if (!best || !(best.slope > 0)) return bad('no rising stretch');
  const first = idx.slice(0, Math.min(3, idx.length)).map((i) => y[i]), y0 = median(first), lag = best.mt + (Math.log(y0) - best.my) / best.slope;
  return { ok: true, mu: best.slope, doubling: Math.LN2 / best.slope, lag, ymax: Math.max(...y.filter(Number.isFinite)), y0, r2: best.r2, t1: t[best.a], t2: t[best.a + o.window - 1], intercept: best.intercept, points: o.window };
}
export type Rate = { ok: boolean; reason?: string; slope: number; intercept: number; r2: number; t1: number; t2: number; points: number };
/** Initial rate: the steepest straight stretch of `window` points (or a fixed time range), signal per time unit. */
export function steepestRate(t: number[], y: number[], o: { window: number; range?: [number, number]; direction?: 'up' | 'down' | 'either' }): Rate {
  const bad = (reason: string): Rate => ({ ok: false, reason, slope: NaN, intercept: NaN, r2: NaN, t1: NaN, t2: NaN, points: 0 });
  if (o.range) {
    const ix = t.map((v, i) => (v >= o.range![0] - 1e-9 && v <= o.range![1] + 1e-9 && Number.isFinite(y[i]) ? i : -1)).filter((i) => i >= 0);
    if (ix.length < 3) return bad('fewer than 3 readings in the chosen time range');
    const r = ols(ix.map((i) => t[i]), ix.map((i) => y[i])); return { ok: true, slope: r.slope, intercept: r.intercept, r2: r.r2, t1: t[ix[0]], t2: t[ix[ix.length - 1]], points: ix.length };
  }
  let best: (ReturnType<typeof ols> & { a: number }) | null = null; const dir = o.direction ?? 'up';
  for (let a = 0; a + o.window <= y.length; a++) {
    const ix = Array.from({ length: o.window }, (_, k) => a + k); if (ix.some((i) => !Number.isFinite(y[i]))) continue;
    const r = ols(ix.map((i) => t[i]), ix.map((i) => y[i])), score = dir === 'up' ? r.slope : dir === 'down' ? -r.slope : Math.abs(r.slope);
    if (Number.isFinite(r.slope) && (!best || score > (dir === 'up' ? best.slope : dir === 'down' ? -best.slope : Math.abs(best.slope)))) best = { ...r, a };
  }
  if (!best) return bad('not enough readings');
  return { ok: true, slope: best.slope, intercept: best.intercept, r2: best.r2, t1: t[best.a], t2: t[best.a + o.window - 1], points: o.window };
}
export type MM = { vmax: number; km: number; seV: number; seK: number; r2: number; n: number };
/** Michaelis-Menten fit v = Vmax S / (Km + S) to group rates. */
export function michaelisMenten(s: number[], v: number[]): MM {
  if (s.length < 3) throw new Error('Michaelis-Menten needs at least 3 different concentrations.');
  const vm = Math.max(...v), half = s[v.findIndex((x) => x >= vm / 2)] ?? mean(s);
  const r = levenbergMarquardt((x, p) => (p[0] * x) / (p[1] + x), s, v, [vm * 1.2, Math.max(half, 1e-9)]);
  return { vmax: r.p[0], km: r.p[1], seV: r.se[0], seK: r.se[1], r2: r.r2, n: s.length };
}
export type KinRow = { well: number; name: string; kind: Kind; group: string; g?: Growth; r?: Rate };
export function kinetics(p: Plate, lay: Layout, o: { mode: 'growth' | 'rate'; window: number; minY: number; subtractBlank: boolean; range?: [number, number]; exclude: Set<number> }): { rows: KinRow[]; blank: number[]; times: number[] } {
  if (p.reads < 4) throw new Error('Kinetic analysis needs at least 4 reads. Paste one plate block per time point, or a long table with a Time column.');
  const blankWells = lay.map((d, w) => (d?.kind === 'blank' ? w : -1)).filter((w) => w >= 0), blank = Array.from({ length: p.reads }, (_, k) => (o.subtractBlank && blankWells.length ? mean(finite(blankWells.map((w) => valueAt(p, w, k)))) : 0));
  const rows: KinRow[] = [];
  lay.forEach((d, w) => {
    if (!d || d.kind === 'blank' || o.exclude.has(w)) return;
    const y = series(p, w).map((v, k) => v - blank[k]);
    rows.push({ well: w, name: wellName(Math.floor(w / p.cols), w % p.cols), kind: d.kind, group: d.name, ...(o.mode === 'growth' ? { g: growth(p.times, y, { window: o.window, minY: o.minY }) } : { r: steepestRate(p.times, y, { window: o.window, range: o.range }) }) });
  });
  return { rows, blank, times: p.times };
}

// ---------- example plates (made up, seeded) ----------
function lcg(seed: number) { let s = seed >>> 0; const next = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; let spare: number | null = null; const normal = () => { if (spare !== null) { const v = spare; spare = null; return v; } let u = 0; while (u === 0) u = next(); const m = Math.sqrt(-2 * Math.log(u)), a = 2 * Math.PI * next(); spare = m * Math.sin(a); return m * Math.cos(a); }; return { next, normal }; }
const gridText = (rows: number, cols: number, f: (r: number, c: number) => number, d = 3) => ['\t' + Array.from({ length: cols }, (_, c) => c + 1).join('\t'), ...Array.from({ length: rows }, (_, r) => rowName(r) + '\t' + Array.from({ length: cols }, (_, c) => f(r, c).toFixed(d)).join('\t'))].join('\n');
export type Example = { id: string; label: string; text: string; layout: string; mode: 'std' | 'screen' | 'growth' | 'rate'; note: string };
export function examples(): Example[] {
  // 1. ELISA-like endpoint, 4PL
  const R = lcg(4195), curve = (x: number) => 0.06 + (2.4 - 0.06) / (1 + Math.pow(x / 150, -1.15));
  const stdConc = [1000, 500, 250, 125, 62.5, 31.25, 15.625], sampleConc: number[] = [];
  for (let i = 0; i < 40; i++) sampleConc.push(20 + (i * 83.7) % 780);
  const e1 = gridText(8, 12, (r, c) => { let x: number; if (c < 2) x = r < 7 ? stdConc[r] : 0; else { const k = (r * 5 + Math.floor((c - 2) / 2)); x = sampleConc[k] / (r < 4 ? 1 : 10); } return Math.max(0.01, curve(x) * (1 + 0.025 * R.normal()) + 0.004 * R.normal() + (x === 0 ? 0.002 : 0)); });
  const l1: string[] = ['well,kind,name,concentration,dilution'];
  for (let r = 0; r < 8; r++) { for (let c = 0; c < 2; c++) l1.push(r < 7 ? `${wellName(r, c)},standard,Std${r + 1},${stdConc[r]},1` : `${wellName(r, c)},blank,Blank,,1`); for (let c = 2; c < 12; c++) l1.push(`${wellName(r, c)},sample,S${r * 5 + Math.floor((c - 2) / 2) + 1},,${r < 4 ? 1 : 10}`); }
  // 2. 384-well screen with controls and a mild edge effect
  const S = lcg(384), neg = 1000, pos = 100, e2 = gridText(16, 24, (r, c) => { let m: number; if (c === 0 || c === 1) m = neg; else if (c === 22 || c === 23) m = pos; else m = S.next() < 0.03 ? 30 + 200 * S.next() : neg; const edge = r === 0 || r === 15 || c === 0 || c === 23 ? 0.93 : 1; return Math.max(1, m * edge * (1 + 0.06 * S.normal())); }, 1);
  const l2: string[] = ['well,kind,name,concentration,dilution'];
  for (let r = 0; r < 16; r++) for (let c = 0; c < 24; c++) l2.push(`${wellName(r, c)},${c < 2 ? 'neg' : c > 21 ? 'pos' : 'sample'},${c < 2 ? 'DMSO' : c > 21 ? 'Inhibitor' : `Cmpd${r * 20 + c - 1}`},,1`);
  // 3. growth curves: 4 strains x 3 replicates, OD600 each 20 min for 12 h
  const G = lcg(600), reads = 37, strains = [{ mu: 0.9, lag: 1.5, K: 1.2 }, { mu: 0.7, lag: 2.0, K: 1.15 }, { mu: 0.5, lag: 2.5, K: 1.0 }, { mu: 0.35, lag: 3.5, K: 0.85 }];
  const od = (w: number, tm: number) => { if (w < 0) return 0.04; const q = strains[w]; return 0.04 + q.K / (1 + (q.K / 0.05 - 1) * Math.exp(-q.mu * Math.max(0, tm - q.lag))); };
  const strainOf = (r: number, c: number) => (r < 6 && c > 0 && c < 11 ? ((r < 3 ? 0 : 2) + (c < 6 ? 0 : 1)) : -1);
  const wellNoise = Array.from({ length: 96 }, () => 1 + 0.03 * G.normal());
  const e3 = Array.from({ length: reads }, (_, k) => `Time (h): ${(k / 3).toFixed(3)}\n` + gridText(8, 12, (r, c) => { const s = strainOf(r, c); return od(s, k / 3) * (s >= 0 ? wellNoise[r * 12 + c] : 1) + 0.003 * G.normal(); }, 4)).join('\n\n');
  const l3: string[] = ['well,kind,name,concentration,dilution'];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) { const s = strainOf(r, c); if (s >= 0) l3.push(`${wellName(r, c)},sample,Strain ${'ABCD'[s]},,1`); else if (r >= 6) l3.push(`${wellName(r, c)},blank,Medium,,1`); }
  // 4. enzyme rate: 8 substrate concentrations in triplicate, A405 every 30 s for 10 min
  const E = lcg(405), subs = [0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.4], vmax = 0.05, km = 0.6, reads4 = 21;
  const e4 = Array.from({ length: reads4 }, (_, k) => `Time (min): ${(k * 0.5).toFixed(1)}\n` + gridText(8, 12, (r, c) => { if (c >= 3) return 0.05; const v = (vmax * subs[r]) / (km + subs[r]) * (1 + 0.04 * E.normal()), t = k * 0.5; return 0.05 + Math.min(v * t, 0.9) + 0.002 * E.normal(); }, 4)).join('\n\n');
  const l4: string[] = ['well,kind,name,concentration,dilution']; for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) l4.push(`${wellName(r, c)},sample,S ${subs[r]} mM,${subs[r]},1`); for (let r = 0; r < 8; r += 7) for (let c = 8; c < 12; c++) l4.push(`${wellName(r, c)},blank,Buffer,,1`);
  return [
    { id: 'std', label: 'Standard curve (4PL, one read)', text: e1, layout: l1.join('\n') + '\n', mode: 'std', note: 'An ELISA-style plate: standards in columns 1 and 2 (1000 down to 15.6 in two-fold steps, plus a zero), then 40 samples in duplicate, rows E to H diluted 1 to 10. Made up.' },
    { id: 'screen', label: 'Screen with controls (384 wells)', text: e2, layout: l2.join('\n') + '\n', mode: 'screen', note: 'A 384-well screen: negative controls in columns 1 and 2, positive controls in 23 and 24, compounds between, a few real hits and a 7 % lower signal on the outer ring. Made up.' },
    { id: 'growth', label: 'Growth curves (OD600, 12 h)', text: e3, layout: l3.join('\n') + '\n', mode: 'growth', note: 'Four strains in triplicate (two plate halves each), a read every 20 minutes for 12 hours, medium blanks in the last rows. Made up.' },
    { id: 'rate', label: 'Enzyme rates (A405, 10 min)', text: e4, layout: l4.join('\n') + '\n', mode: 'rate', note: 'Eight substrate concentrations in triplicate, a read every 30 seconds. Rates from the steepest straight stretch, then Michaelis-Menten. Made up.' },
  ];
}

// ---------- potency: IC50 / EC50 and pIC50 from a fitted curve ----------
export const CONC_UNITS: { id: string; label: string; molar: number }[] = [{ id: 'M', label: 'M', molar: 1 }, { id: 'mM', label: 'mM', molar: 1e-3 }, { id: 'uM', label: 'µM', molar: 1e-6 }, { id: 'nM', label: 'nM', molar: 1e-9 }, { id: 'pM', label: 'pM', molar: 1e-12 }];
export type Potency = { ic50: number; ic50Se: number; pic50: number; pic50Se: number; halfPoint: boolean; molar: number };
/** Concentration at the half-way response (a + d) / 2 (for the 4PL this is the fitted c), as IC50/EC50, with pIC50 = −log10(IC50 in mol/L). The standard error comes from the SE of c by the delta method and is given for the 4PL only (the 5PL half-way point also depends on b and g, whose covariance is not kept). */
export function potency(cur: Curve, unit: string): Potency {
  const u = CONC_UNITS.find((x) => x.id === unit) ?? CONC_UNITS[0], ic50 = cur.model === '4PL' ? cur.c : cur.c * Math.pow(Math.pow(2, 1 / cur.g) - 1, 1 / cur.b);
  const pic50 = -Math.log10(ic50 * u.molar), isFour = cur.model === '4PL';
  return { ic50, ic50Se: isFour ? cur.se.c : NaN, pic50, pic50Se: isFour ? cur.se.c / (cur.c * Math.LN10) : NaN, halfPoint: !isFour, molar: u.molar };
}

// ---------- many plates: Z' per plate ----------
export type PlateZ = { plate: string; z: ZStats; window: number; cvPos: number; cvNeg: number; cv: number };
export type PlateSet = { names: string[]; values: Map<string, Map<number, number>> };
/** Reads several plates from one paste: a long table with Plate, Well and Value columns, or several grids each started by a line "Plate: name". */
export function parsePlateSet(text: string, rows: number, cols: number): PlateSet {
  const set: PlateSet = { names: [], values: new Map() }, add = (pl: string, w: number, v: number) => { if (!set.values.has(pl)) { set.values.set(pl, new Map()); set.names.push(pl); } if (Number.isFinite(v)) set.values.get(pl)!.set(w, v); };
  const lines = text.replace(/\r\n?/g, '\n').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  if (!lines.length) throw new Error('Paste the plates: a table with Plate, Well and Value columns, or grids each started by a line such as "Plate: P1".');
  const head = splitLine(lines[0]).map((h) => h.toLowerCase()), pc = head.findIndex((h) => /^(plate|barcode|batch|run)/.test(h)), wc = head.findIndex((h) => /^well/.test(h));
  if (pc >= 0 && wc >= 0) {
    const vc = head.findIndex((h, i) => i !== pc && i !== wc && /value|signal|read|od|rfu|rlu|fluor|lumin|abs|raw|intensity/.test(h)), v = vc >= 0 ? vc : head.findIndex((_, i) => i !== pc && i !== wc);
    for (const l of lines.slice(1)) { const c = splitLine(l), w = parseWell(c[wc] ?? ''); if (!w || w.r >= rows || w.c >= cols) continue; add(c[pc], w.r * cols + w.c, num(c[v] ?? '')); }
  } else {
    let cur = '', buf: string[] = []; const flush = () => { if (cur && buf.length) { const p = parsePlates(buf.join('\n')); if (p.rows !== rows || p.cols !== cols) throw new Error(`Plate ${cur} is ${p.rows} by ${p.cols} but the layout above is ${rows} by ${cols}.`); for (let w = 0; w < rows * cols; w++) add(cur, w, valueAt(p, w, p.reads - 1)); } buf = []; };
    for (const l of lines) { const m = l.match(/^plate\s*[:=#]?\s*(.+)$/i); if (m && !/^\d+(\.\d+)?$/.test(l)) { flush(); cur = m[1].trim(); } else buf.push(l); }
    flush();
  }
  if (!set.names.length) throw new Error('No plates found. Use a table with Plate and Well columns, or grids each started by "Plate: name".');
  return set;
}
/** Z′ factor, signal window and CV of the controls for each plate, with the same control wells (from the layout) on every plate. */
export function zPerPlate(set: PlateSet, lay: Layout, o: { subtractBlank: boolean; exclude: Set<number> }): PlateZ[] {
  const out: PlateZ[] = [];
  for (const name of set.names) {
    const m = set.values.get(name)!, get = (k: Kind) => lay.map((d, w) => (d?.kind === k && !o.exclude.has(w) && m.has(w) ? m.get(w)! : NaN)).filter(Number.isFinite);
    const bl = get('blank'), b = o.subtractBlank && bl.length ? mean(bl) : 0, pos = get('pos').map((v) => v - b), neg = get('neg').map((v) => v - b);
    if (pos.length < 2 || neg.length < 2) throw new Error(`Plate ${name} has fewer than two positive-control or two negative-control wells in the layout.`);
    const z = zFactor(pos, neg); out.push({ plate: name, z, window: Math.abs(z.mp - z.mn), cvPos: z.cvp, cvNeg: z.cvn, cv: Math.max(z.cvp, z.cvn) });
  }
  return out;
}
