// #T1354 Forest plot: plain TypeScript, no DOM. Reads rows of estimates with intervals and draws them with the Painter of plot.ts.
// Plotting only: pooling is done by the meta-analysis tool.
import { niceTicks, niceRange, tickLabel, OKABE_ITO, type Painter } from './plot.ts';
import { parseTable, num } from './num.ts';

export type Mode = 'ratio' | 'logratio' | 'diff';
export type FRow = { kind: 'study' | 'pooled' | 'header'; name: string; est: number; lo: number; hi: number; weight: number; extras: string[]; error?: string };
export type Parsed = { rows: FRow[]; extraCols: string[]; notes: string[]; errors: string[] };

/** z for a two-sided interval level (0.90, 0.95, 0.99). */
export const zFor = (level: number) => (level >= 0.99 ? 2.5758293035489 : level >= 0.95 ? 1.959963984540054 : 1.6448536269514722);

const RE = {
  name: /^(study|studies|name|label|trial|subgroup|id|author|group|variable|row)/i,
  est: /^(est|estimate|effect|or|rr|hr|md|smd|rd|ln|log|beta|coef|coefficient|mean|point|ratio|value)/i,
  lo: /^(low|lower|lci|ll|ci ?low|ci_?l|lb|min|2\.5)/i,
  hi: /^(up|upper|uci|ul|ci ?up|ci ?high|ci_?u|ub|max|97\.5|high)/i,
  se: /^(se|s\.e\.|sem|stderr|std\.? ?err|standard error)/i,
  weight: /^(w|wt|weight|weights)/i,
  type: /^(type|kind|row ?type)$/i,
};
const POOLED_NAME = /^\s*(\*|overall|pooled|total|summary|combined|subtotal)/i;

/** Rows from a pasted table. Columns are found by header (name, estimate, lower, upper or SE, weight, type); any other column becomes a text column. */
export function parseForest(text: string, mode: Mode, level = 0.95): Parsed {
  const out: Parsed = { rows: [], extraCols: [], notes: [], errors: [] };
  const t = parseTable(text);
  if (!t.length) return out;
  const hasHead = t[0].some((c) => c !== '' && Number.isNaN(num(c))) && !(t[0].length > 1 && Number.isFinite(num(t[0][1])));
  const width = Math.max(...t.map((r) => r.length));
  const heads = hasHead ? t[0] : ['Study', 'Estimate', 'Lower', 'Upper', ...Array(Math.max(0, width - 4)).fill('')];
  const body = hasHead ? t.slice(1) : t;
  const idx = { name: -1, est: -1, lo: -1, hi: -1, se: -1, weight: -1, type: -1 };
  heads.forEach((h, i) => {
    const s = h.trim();
    for (const k of ['type', 'se', 'weight', 'lo', 'hi', 'name', 'est'] as const) if ((idx as any)[k] < 0 && RE[k].test(s)) { (idx as any)[k] = i; break; }
  });
  if (idx.name < 0) idx.name = 0;
  if (idx.est < 0) idx.est = [1, 2, 3, 4].find((i) => i !== idx.name && !Object.values(idx).includes(i)) ?? 1;
  if (!hasHead) { idx.lo = 2; idx.hi = 3; }
  const used = new Set(Object.values(idx));
  const extra = heads.map((h, i) => i).filter((i) => !used.has(i) && i < width && heads[i].trim() !== '');
  out.extraCols = extra.map((i) => heads[i].trim());
  const z = zFor(level);
  const cell = (r: string[], i: number) => (i >= 0 ? (r[i] ?? '').trim() : '');
  body.forEach((r, ri) => {
    const name = cell(r, idx.name), estS = cell(r, idx.est);
    if (!name && !estS) return;
    const row: FRow = { kind: 'study', name, est: NaN, lo: NaN, hi: NaN, weight: NaN, extras: extra.map((i) => cell(r, i)) };
    const ty = cell(r, idx.type).toLowerCase();
    if (estS === '' && cell(r, idx.lo) === '' && cell(r, idx.hi) === '') { row.kind = 'header'; out.rows.push(row); return; }
    let est = num(estS), lo = num(cell(r, idx.lo)), hi = num(cell(r, idx.hi));
    const se = num(cell(r, idx.se));
    row.weight = num(cell(r, idx.weight));
    if (/pool|diamond|total|summary|overall/.test(ty) || POOLED_NAME.test(name)) { row.kind = 'pooled'; row.name = name.replace(/^\s*\*\s*/, ''); }
    const label = `Row ${ri + 1}${name ? ` (${name})` : ''}`;
    if (!Number.isFinite(est)) { row.error = `${label}: the estimate is not a number.`; out.errors.push(row.error); out.rows.push(row); return; }
    if (!(Number.isFinite(lo) && Number.isFinite(hi))) {
      if (Number.isFinite(se) && se >= 0) {
        // SE is on the log scale for ratios, as published.
        if (mode === 'ratio') { if (est <= 0) { row.error = `${label}: a ratio must be above zero.`; out.errors.push(row.error); out.rows.push(row); return; } lo = Math.exp(Math.log(est) - z * se); hi = Math.exp(Math.log(est) + z * se); }
        else { lo = est - z * se; hi = est + z * se; }
      } else { row.error = `${label}: needs a lower and upper limit, or a standard error.`; out.errors.push(row.error); out.rows.push(row); return; }
    }
    if (mode === 'logratio') { est = Math.exp(est); lo = Math.exp(lo); hi = Math.exp(hi); }
    if (lo > hi) [lo, hi] = [hi, lo];
    if (mode !== 'diff' && !(lo > 0 && est > 0)) { row.error = `${label}: ratios and their limits must be above zero (use the "difference" setting for values that can be negative).`; out.errors.push(row.error); out.rows.push(row); return; }
    if (est < lo - 1e-9 * Math.abs(est) || est > hi + 1e-9 * Math.abs(est)) out.notes.push(`${label}: the estimate lies outside its interval.`);
    row.est = est; row.lo = lo; row.hi = hi;
    out.rows.push(row);
  });
  if (!out.rows.some((r) => r.kind !== 'header' && !r.error)) out.errors.push('No rows with an estimate and an interval were found.');
  return out;
}

export type FOpts = {
  w: number; font: number; rows: FRow[]; extraCols: string[]; mode: Mode; level: number; axisLabel: string; favLeft: string; favRight: string;
  showEst: boolean; showWeight: boolean; decimals: number; xMin?: number; xMax?: number; title: string; note: string; nameHeader: string; estHeader: string;
  grey: boolean; ink: string; muted: string; bg: string | null; gridColor: string; color?: string;
};
const LOGCAND = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];

/** Axis range and ticks: ratios on a log scale, differences on a straight one; the null line (1 or 0) always inside. */
export function axisFor(rows: FRow[], mode: Mode, xMin?: number, xMax?: number): { a: number; b: number; ticks: number[]; log: boolean; nul: number } {
  const log = mode !== 'diff', nul = log ? 1 : 0;
  const ok = rows.filter((r) => r.kind !== 'header' && !r.error && Number.isFinite(r.lo));
  let lo = Math.min(nul, ...ok.map((r) => r.lo)), hi = Math.max(nul, ...ok.map((r) => r.hi));
  if (!ok.length) { lo = log ? 0.5 : -1; hi = log ? 2 : 1; }
  let a: number, b: number, ticks: number[];
  if (log) {
    a = [...LOGCAND].reverse().find((c) => c <= lo * 1.0000001) ?? lo; b = LOGCAND.find((c) => c >= hi * 0.9999999) ?? hi;
    if (xMin && xMin > 0) a = xMin; if (xMax && xMax > 0) b = xMax;
    if (!(b > a)) { a = Math.min(a, 0.5); b = Math.max(b, 2); }
    ticks = LOGCAND.filter((c) => c >= a * 0.999 && c <= b * 1.001);
    if (ticks.length > 7) ticks = ticks.filter((c) => [0.001, 0.01, 0.1, 1, 10, 100, 1000, 0.5, 2, 5, 0.2, 20].includes(c)).filter((_, i, arr) => arr.length <= 8 || i % 2 === 0 || _ === 1);
    if (ticks.length < 2) ticks = [a, nul, b].sort((x, y) => x - y);
  } else {
    [a, b] = niceRange(lo, hi);
    if (xMin != null && Number.isFinite(xMin)) a = xMin; if (xMax != null && Number.isFinite(xMax)) b = xMax;
    if (!(b > a)) { a -= 1; b += 1; }
    ticks = niceTicks(a, b, 6).filter((v) => v >= a - 1e-9 && v <= b + 1e-9);
  }
  return { a, b, ticks, log, nul };
}
const fx = (v: number, d: number) => (Number.isFinite(v) ? v.toFixed(d).replace('-', '−') : '');
export const estText = (r: FRow, d: number) => `${fx(r.est, d)} [${fx(r.lo, d)}, ${fx(r.hi, d)}]`;

const ROWH = 1.75;
/** Height of the figure in chart units, known from the rows alone. */
export function forestHeight(o: FOpts): number {
  const fs = o.font;
  return (o.title ? fs * 2.2 : fs * 0.8) + fs * ROWH * 1.25 + o.rows.length * fs * ROWH + 6 + 8 + fs * 1.1 + (o.axisLabel ? fs * 1.5 : 0) + (o.favLeft || o.favRight ? fs * 1.6 : 0) + (o.note ? fs * 1.8 : 0) + 8;
}

export function drawForest(P: Painter, o: FOpts) {
  const fs = o.font, rowH = fs * ROWH, ink = o.ink, muted = o.muted, col = o.color ?? (o.grey ? '#000000' : OKABE_ITO[0]);
  const h = forestHeight(o), pad = 8;
  if (o.bg) P.poly([[0, 0], [o.w, 0], [o.w, h], [0, h]], o.bg, null);
  const ax = axisFor(o.rows, o.mode, o.xMin, o.xMax);
  const lg = (v: number) => (ax.log ? Math.log10(v) : v);
  const studies = o.rows.filter((r) => r.kind === 'study' && Number.isFinite(r.weight) && r.weight > 0);
  const wSum = studies.reduce((s, r) => s + r.weight, 0), wMax = Math.max(0, ...studies.map((r) => r.weight));
  const clipName = (s: string, max: number, bold: boolean) => { if (P.measure(s, fs, bold) <= max) return s; let t = s; while (t.length > 1 && P.measure(t + '…', fs, bold) > max) t = t.slice(0, -1); return t + '…'; };
  // columns
  const indent = fs * 1.1;
  const nameW = Math.min(o.w * 0.34, Math.max(P.measure(o.nameHeader, fs, true), ...o.rows.map((r) => P.measure(r.name, fs, r.kind !== 'study') + (r.kind === 'study' && o.rows.some((x) => x.kind === 'header') ? indent : 0))) + 6);
  const colsL: { head: string; get: (r: FRow) => string; w: number }[] = o.extraCols.map((c, i) => ({ head: c, get: (r) => r.extras[i] ?? '', w: 0 }));
  for (const c of colsL) c.w = Math.max(P.measure(c.head, fs, true), ...o.rows.map((r) => P.measure(r.kind === 'header' ? '' : c.get(r), fs))) + 14;
  const lastPooled = [...o.rows].reverse().find((r) => r.kind === 'pooled');
  const colsR: { head: string; get: (r: FRow) => string; w: number }[] = [];
  if (o.showWeight && wSum > 0) colsR.push({ head: 'Weight', get: (r) => (r.kind === 'study' && r.weight > 0 ? `${((r.weight / wSum) * 100).toFixed(1)}%` : r.kind === 'pooled' && r === lastPooled ? '100%' : ''), w: 0 });
  if (o.showEst) colsR.push({ head: o.estHeader, get: (r) => (r.kind === 'header' || r.error ? '' : estText(r, o.decimals)), w: 0 });
  for (const c of colsR) c.w = Math.max(P.measure(c.head, fs, true), ...o.rows.map((r) => P.measure(c.get(r), fs, r.kind === 'pooled'))) + 14;
  const leftW = pad + nameW + colsL.reduce((s, c) => s + c.w, 0) + 10, rightW = colsR.reduce((s, c) => s + c.w, 0) + pad;
  const px0 = leftW, px1 = Math.max(px0 + 60, o.w - rightW - 4);
  const X = (v: number) => px0 + ((lg(Math.min(Math.max(v, ax.a), ax.b)) - lg(ax.a)) / (lg(ax.b) - lg(ax.a))) * (px1 - px0);
  const top = o.title ? fs * 2.2 : fs * 0.8;
  if (o.title) P.text(pad, fs * 0.4, o.title, fs * 1.08, ink, 'start', 'top', 0, true);
  // header row
  const headY = top + rowH * 0.6;
  let x = pad;
  P.text(x, headY, o.nameHeader, fs, ink, 'start', 'middle', 0, true); x += nameW;
  for (const c of colsL) { P.text(x + c.w - 14, headY, c.head, fs, ink, 'end', 'middle', 0, true); x += c.w; }
  let rx = o.w - pad;
  for (const c of [...colsR].reverse()) { P.text(rx, headY, c.head, fs, ink, 'end', 'middle', 0, true); rx -= c.w; }
  const y0 = top + rowH * 1.25;
  P.line([[pad, y0 - 2], [o.w - pad, y0 - 2]], ink, 1);
  const yAxis = y0 + o.rows.length * rowH + 6;
  // null line
  P.line([[X(ax.nul), y0], [X(ax.nul), yAxis]], muted, 1, [4, 3]);
  const grouped = o.rows.some((r) => r.kind === 'header');
  o.rows.forEach((r, i) => {
    const cy = y0 + rowH * (i + 0.5), bold = r.kind !== 'study';
    if (r.kind === 'header') { P.text(pad, cy, clipName(r.name, nameW, true), fs, ink, 'start', 'middle', 0, true); return; }
    P.text(pad + (r.kind === 'study' && grouped ? indent : 0), cy, clipName(r.name, nameW - (r.kind === 'study' && grouped ? indent : 0), bold), fs, ink, 'start', 'middle', 0, bold);
    let cx = pad + nameW;
    for (const c of colsL) { P.text(cx + c.w - 14, cy, c.get(r), fs, ink, 'end', 'middle', 0, bold); cx += c.w; }
    let rrx = o.w - pad;
    for (const c of [...colsR].reverse()) { P.text(rrx, cy, c.get(r), fs, ink, 'end', 'middle', 0, bold); rrx -= c.w; }
    if (r.error || !Number.isFinite(r.est)) return;
    if (r.kind === 'pooled') {
      const hh = rowH * 0.3;
      P.poly([[X(r.lo), cy], [X(r.est), cy - hh], [X(r.hi), cy], [X(r.est), cy + hh]], ink, ink, 1);
    } else {
      const s = r.weight > 0 && wMax > 0 ? Math.max(2.2, Math.min(rowH * 0.4, rowH * 0.4 * Math.sqrt(r.weight / wMax))) : rowH * 0.2;
      const xl = X(r.lo), xr = X(r.hi);
      P.line([[xl, cy], [xr, cy]], ink, 1.3);
      if (r.lo < ax.a) P.poly([[xl, cy], [xl + 5, cy - 3], [xl + 5, cy + 3]], ink, ink, 1);
      if (r.hi > ax.b) P.poly([[xr, cy], [xr - 5, cy - 3], [xr - 5, cy + 3]], ink, ink, 1);
      const xe = X(r.est);
      P.poly([[xe - s, cy - s], [xe + s, cy - s], [xe + s, cy + s], [xe - s, cy + s]], col, col, 1);
    }
  });
  // axis
  P.line([[px0, yAxis], [px1, yAxis]], ink, 1.2);
  let ty = yAxis;
  const step = ax.ticks.length > 1 ? ax.ticks[1] - ax.ticks[0] : 1;
  for (const v of ax.ticks) { P.line([[X(v), yAxis], [X(v), yAxis + 5]], ink, 1); P.text(X(v), yAxis + 8, ax.log ? (v >= 1 ? String(v) : String(+v.toPrecision(3))) : tickLabel(v, step), fs * 0.9, ink, 'middle', 'top'); }
  ty = yAxis + 8 + fs * 1.1;
  if (o.axisLabel) { P.text((px0 + px1) / 2, ty + 2, o.axisLabel, fs, ink, 'middle', 'top'); ty += fs * 1.5; }
  if (o.favLeft || o.favRight) {
    const mid = X(ax.nul);
    if (o.favLeft) P.text(mid - 4, ty + 2, `← ${o.favLeft}`, fs * 0.9, muted, 'end', 'top');
    if (o.favRight) P.text(mid + 4, ty + 2, `${o.favRight} →`, fs * 0.9, muted, 'start', 'top');
    ty += fs * 1.6;
  }
  if (o.note) P.text(pad, ty + 4, o.note, fs * 0.88, muted, 'start', 'top');
  return { h, ax };
}
