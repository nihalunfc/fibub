// #T1704 Broken axis plot: plain TypeScript, no DOM. Bar, column-of-points, scatter, line and Kaplan-Meier charts whose
// y (or x) axis has one or two breaks, drawn through the Painter of plot.ts so canvas, SVG and PDF are identical.
// Each axis segment has its own range, share of the height, tick spacing and optional log scale; the chart is drawn
// once per segment inside a clip, so bars, error bars, points and lines are cut cleanly at the breaks.
import { niceTicks, niceRange, logTicks, tickLabel, OKABE_ITO, GREYS, type Painter } from './plot.ts';
import { parseTable, num } from './num.ts';
import { parseGroups, summarise, tint, type Group } from './raincloud-plot.ts';
import { tInv } from './stats.ts';
import { gammaPQ } from './distributions.ts';

export { parseGroups, type Group };
export type Seg = { lo: number; hi: number; share: number; log?: boolean; tick?: number };
export type Kind = 'bar' | 'column' | 'scatter' | 'line' | 'km';
export type BreakStyle = 'slash' | 'zigzag' | 'gap';
export type ErrKind = 'sd' | 'sem' | 'ci95' | 'none';
export type XYSeries = { name: string; x: number[]; y: number[] };
export type KMGroup = { name: string; time: number[]; event: boolean[] };

// ---------- axis layout ----------
export type AxisSeg = Seg & { a: number; b: number; ticks: number[]; minor: number[]; labels: string[]; pos: (v: number) => number };
/** Check the segments; returns a plain message, or null when they are usable. */
export function checkSegs(segs: Seg[]): string | null {
  if (!segs.length) return 'Add at least one axis segment.';
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i], n = i + 1;
    if (![s.lo, s.hi, s.share].every(Number.isFinite)) return `Segment ${n}: fill in "from", "to" and the share of height with numbers.`;
    if (!(s.hi > s.lo)) return `Segment ${n}: "to" must be larger than "from".`;
    if (!(s.share > 0)) return `Segment ${n}: the share of height must be above 0.`;
    if (s.log && !(s.lo > 0)) return `Segment ${n} is logarithmic, so "from" must be above 0.`;
    if (s.tick != null && !(s.tick > 0)) return `Segment ${n}: the tick spacing must be above 0 (or empty for automatic).`;
    if (i && !(s.lo >= segs[i - 1].hi)) return `Segment ${n} must start at or above where segment ${i} ends, so the segments do not overlap.`;
  }
  return null;
}
/**
 * Place the segments along an axis from pixel p0 (the low end) to p1 (the high end), with `gap` pixels between them.
 * Heights follow the shares. `tickCount` gives the wanted number of ticks for a segment of that many pixels.
 */
export function layoutAxis(segs: Seg[], p0: number, p1: number, gap: number, tickPer: (px: number) => number): AxisSeg[] {
  const total = Math.abs(p1 - p0) - gap * (segs.length - 1), shareSum = segs.reduce((s, g) => s + g.share, 0), dir = Math.sign(p1 - p0) || 1;
  let at = p0;
  return segs.map((s) => {
    const len = (s.share / shareSum) * total, a = at, b = at + dir * len;
    at = b + dir * gap;
    const lv = (v: number) => (s.log ? Math.log10(v) : v), t = (v: number) => (lv(v) - lv(s.lo)) / (lv(s.hi) - lv(s.lo));
    let ticks: number[], minor: number[] = [];
    if (s.log) { const lt = logTicks(s.lo, s.hi); ticks = lt.major; minor = lt.minor; }
    else if (s.tick) { ticks = []; const first = Math.ceil(s.lo / s.tick - 1e-9); for (let i = 0, v = first * s.tick; v <= s.hi + s.tick * 1e-9 && i < 400; i++, v = (first + i) * s.tick) ticks.push(+v.toPrecision(12)); }
    else ticks = niceTicks(s.lo, s.hi, tickPer(len)).filter((v) => v >= s.lo - 1e-12 && v <= s.hi + 1e-12);
    const step = ticks.length > 1 ? ticks[1] - ticks[0] : 1;
    return { ...s, a, b, ticks, minor, labels: ticks.map((v) => tickLabel(v, step, s.log)), pos: (v: number) => a + t(v) * (b - a) };
  });
}
/** The segment that holds a value (null when it falls in a break or outside every segment). */
export const segOf = (axis: AxisSeg[], v: number) => axis.find((s) => v >= s.lo - 1e-12 && v <= s.hi + 1e-12) ?? null;

/** Suggest where to break: the widest empty stretch among the tops of the data, so a tall group does not squash the rest. */
export function suggestBreaks(tops: number[], low = 0): Seg[] | null {
  const v = [...new Set(tops.filter(Number.isFinite))].sort((a, b) => a - b);
  if (v.length < 2) return null;
  const span = v[v.length - 1] - Math.min(low, v[0]);
  let best = -1, gap = 0;
  for (let i = 0; i < v.length - 1; i++) if (v[i + 1] - v[i] > gap) { gap = v[i + 1] - v[i]; best = i; }
  if (best < 0 || gap < 0.3 * span) return null;
  const nice = (x: number, up: boolean) => { const m = 10 ** Math.floor(Math.log10(Math.abs(x) || 1)) / 2; return up ? Math.ceil(x / m) * m : Math.floor(x / m) * m; };
  const lo1 = Math.min(low, 0), hi1 = nice(v[best] + gap * 0.05, true), lo2 = nice(v[best + 1] - gap * 0.05, false), hi2 = nice(v[v.length - 1] + span * 0.04, true);
  if (!(hi1 < lo2)) return null;
  const s1 = hi1 - lo1, s2 = hi2 - lo2, tot = s1 + s2;
  const sh = Math.min(65, Math.max(35, Math.round((100 * s1) / tot)));
  return [{ lo: lo1, hi: hi1, share: sh }, { lo: lo2, hi: hi2, share: 100 - sh }];
}

// ---------- parsing ----------
export function parseXY(text: string): { series: XYSeries[]; note: string } {
  const rows = parseTable(text);
  if (!rows.length) return { series: [], note: '' };
  const width = Math.max(...rows.map((r) => r.length));
  const head = rows[0].some((c) => c !== '' && Number.isNaN(num(c)));
  const body = head ? rows.slice(1) : rows;
  if (width < 2) return { series: [], note: '' };
  const series: XYSeries[] = [];
  for (let c = 1; c < width; c++) {
    const x: number[] = [], y: number[] = [];
    for (const r of body) { const a = num(r[0]), b = num(r[c]); if (Number.isFinite(a) && Number.isFinite(b)) { x.push(a); y.push(b); } }
    if (x.length) series.push({ name: head ? rows[0][c] || `Series ${c}` : `Series ${c}`, x, y });
  }
  return { series, note: 'First column is x; each other column is one series.' };
}
const TRUE_RE = /^(1|true|yes|y|event|dead|death|died|deceased|failure)$/i;
/** Time, event (1 = event, 0 = censored) and optional group columns; headers are recognised by name. */
export function parseKM(text: string): { groups: KMGroup[]; note: string } {
  const rows = parseTable(text);
  if (rows.length < 2) return { groups: [], note: '' };
  const head = rows[0].some((c) => c !== '' && Number.isNaN(num(c)));
  const names = head ? rows[0].map((c) => c.toLowerCase()) : [];
  const find = (re: RegExp, d: number) => { const i = names.findIndex((n) => re.test(n)); return i >= 0 ? i : d; };
  const ti = head ? find(/time|day|month|week|year|duration|follow|surv|^t$/, 0) : 0, ei = head ? find(/event|status|dead|death|censor|cens|died|^e$/, 1) : 1, gi = head ? find(/group|arm|treat|strat|cohort|class|^g$/, 2) : 2;
  const invert = head && /^censor|^cens/.test(names[ei] ?? '');
  const map = new Map<string, KMGroup>();
  for (const r of (head ? rows.slice(1) : rows)) {
    const t = num(r[ti]); if (!Number.isFinite(t) || t < 0) continue;
    const raw = (r[ei] ?? '').trim(); if (raw === '') continue;
    let ev = TRUE_RE.test(raw) || (Number.isFinite(num(raw)) && num(raw) > 0);
    if (invert) ev = !ev;
    const g = r.length > gi && r[gi] !== undefined && r[gi] !== '' && gi !== ti && gi !== ei ? r[gi] : 'All';
    if (!map.has(g)) map.set(g, { name: g, time: [], event: [] });
    const m = map.get(g)!; m.time.push(t); m.event.push(ev);
  }
  return { groups: [...map.values()], note: 'Columns used: ' + (head ? [rows[0][ti], rows[0][ei], rows[0][gi] ?? '(none)'].join(', ') : 'time, event, group') + '. Event 1 = event happened, 0 = censored.' };
}

// ---------- summaries and survival ----------
export type Summ = { n: number; mean: number; center: number; err: number };
export function summary(values: number[], center: 'mean' | 'median', err: ErrKind): Summ {
  const s = summarise(values), n = s.n;
  const e = err === 'sd' ? s.sd : err === 'sem' ? s.sem : err === 'ci95' ? (n > 1 ? tInv(0.975, n - 1) * s.sem : 0) : 0;
  return { n, mean: s.mean, center: center === 'median' ? s.median : s.mean, err: e };
}
export type KMFit = { t: number[]; s: number[]; lo: number[]; hi: number[]; n: number; events: number; censorT: number[]; censorS: number[]; median: number };
/** Kaplan-Meier estimate with Greenwood log-log 95% limits (the default of most packages). */
export function kmFit(time: number[], event: boolean[]): KMFit {
  const n = time.length, ord = [...Array(n).keys()].sort((a, b) => time[a] - time[b]);
  let atRisk = n, S = 1, gw = 0;
  const t = [0], s = [1], lo = [1], hi = [1], censorT: number[] = [], censorS: number[] = [];
  let events = 0, i = 0;
  while (i < n) {
    const tt = time[ord[i]]; let d = 0, c = 0, j = i;
    while (j < n && time[ord[j]] === tt) { if (event[ord[j]]) d++; else c++; j++; }
    if (d > 0) {
      S *= 1 - d / atRisk; events += d;
      if (atRisk > d) gw += d / (atRisk * (atRisk - d)); else gw = Infinity;
      const se = Math.sqrt(gw) / Math.abs(Math.log(S)), L = Math.log(-Math.log(S));
      t.push(tt); s.push(S);
      if (S > 0 && Number.isFinite(se)) { lo.push(Math.exp(-Math.exp(L + 1.959963984540054 * se))); hi.push(Math.exp(-Math.exp(L - 1.959963984540054 * se))); } else { lo.push(0); hi.push(S > 0 ? 1 : 0); }
    }
    if (c > 0) for (let k = 0; k < c; k++) { censorT.push(tt); censorS.push(S); }
    atRisk -= d + c; i = j;
  }
  let median = NaN; for (let k = 0; k < t.length; k++) if (s[k] <= 0.5) { median = t[k]; break; }
  return { t, s, lo, hi, n, events, censorT, censorS, median };
}
export const atRiskAt = (g: KMGroup, t: number) => g.time.filter((x) => x >= t).length;
/** Log-rank test (Mantel-Cox) for two or more groups. */
export function logRank(groups: KMGroup[]): { chi2: number; df: number; p: number } | null {
  const k = groups.length; if (k < 2) return null;
  const times = [...new Set(groups.flatMap((g, gi) => g.time.filter((_, i) => g.event[i])))].sort((a, b) => a - b);
  const O = new Array(k).fill(0), E = new Array(k).fill(0), V = Array.from({ length: k }, () => new Array(k).fill(0));
  for (const t of times) {
    const n = groups.map((g) => atRiskAt(g, t)), d = groups.map((g) => g.time.filter((x, i) => x === t && g.event[i]).length);
    const N = n.reduce((a, b) => a + b, 0), D = d.reduce((a, b) => a + b, 0);
    if (N < 2) continue;
    for (let i = 0; i < k; i++) {
      O[i] += d[i]; E[i] += (n[i] * D) / N;
      for (let j = 0; j < k; j++) V[i][j] += (D * (N - D) * n[i] * ((i === j ? N : 0) - n[j])) / (N * N * (N - 1));
    }
  }
  const m = k - 1, z = Array.from({ length: m }, (_, i) => O[i] - E[i]), A = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => V[i][j]));
  // solve A x = z by Gaussian elimination
  const M = A.map((r, i) => [...r, z[i]]);
  for (let c = 0; c < m; c++) {
    let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-14) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < m; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let q = c; q <= m; q++) M[r][q] -= f * M[c][q]; }
  }
  const x = M.map((r, i) => r[m] / r[i]);
  const chi2 = z.reduce((s, v, i) => s + v * x[i], 0);
  return { chi2, df: m, p: gammaPQ(m / 2, chi2 / 2)[1] };
}

// ---------- drawing ----------
export type Opts = {
  w: number; h: number; font: number; kind: Kind; axis: 'y' | 'x'; segs: Seg[]; breakStyle: BreakStyle; gap: number;
  groups: Group[]; err: ErrKind; points: boolean; center: 'mean' | 'median';
  xy: XYSeries[]; km: KMGroup[]; kmCI: boolean; kmCensor: boolean; kmRisk: boolean; kmRiskEvery: number; kmLogRank: boolean;
  xLabel: string; yLabel: string; title: string; grey: boolean; ink: string; muted: string; bg: string; colors?: string[];
  /** x range for scatter, line and survival (empty = automatic) */ xRange?: [number, number];
};
export type Drawn = { error: string | null; hidden: number; summaries: (Summ & { name: string })[]; km: (KMFit & { name: string })[]; lr: ReturnType<typeof logRank>; axis: AxisSeg[] };

function marker(P: Painter, x: number, y: number, i: number, r: number, col: string) {
  const m = i % 4;
  if (m === 0) P.circle(x, y, r, col, col, 1);
  else if (m === 1) P.poly([[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]], col, col, 1);
  else if (m === 2) P.poly([[x, y - r * 1.25], [x + r * 1.25, y + r * 0.9], [x - r * 1.25, y + r * 0.9]], col, col, 1);
  else P.poly([[x, y - r * 1.3], [x + r * 1.3, y], [x, y + r * 1.3], [x - r * 1.3, y]], col, col, 1);
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function drawBroken(P: Painter, o: Opts): Drawn {
  const out: Drawn = { error: null, hidden: 0, summaries: [], km: [], lr: null, axis: [] };
  const fs = o.font, ink = o.ink, colors = o.colors ?? (o.grey ? GREYS : OKABE_ITO);
  const isGrp = o.kind === 'bar' || o.kind === 'column', isKM = o.kind === 'km';
  const bad = checkSegs(o.segs); if (bad) { out.error = bad; return out; }
  if (o.bg) P.poly([[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]], o.bg, null);
  const horiz = o.axis === 'x' && !isGrp; // breaks on x
  // data
  let series: XYSeries[] = o.xy; const ngrp = isGrp ? o.groups.length : 0;
  const sums = isGrp ? o.groups.map((g) => ({ name: g.name, ...summary(g.values, o.center, o.err) })) : [];
  out.summaries = sums;
  const kms = isKM ? o.km.map((g) => ({ name: g.name, ...kmFit(g.time, g.event) })) : [];
  out.km = kms; if (isKM && o.kmLogRank) out.lr = logRank(o.km);
  if (isKM) series = [];
  if (isGrp && !ngrp) { out.error = 'Paste at least one column of values.'; return out; }
  if (!isGrp && !isKM && !series.length) { out.error = 'Paste an x column and at least one y column.'; return out; }
  if (isKM && !kms.length) { out.error = 'Paste time, event and (optionally) group columns.'; return out; }

  // geometry
  const titleH = o.title ? fs * 2 : fs * 0.8;
  const riskRows = isKM && o.kmRisk ? kms.length : 0, riskH = riskRows ? (riskRows + 1) * fs * 1.35 + fs * 0.6 : 0;
  const tickPx = fs * 3.2, wantTicks = (px: number) => Math.max(2, Math.round(px / tickPx));
  // x extent for xy / km
  let xa = 0, xb = 1;
  if (!isGrp) {
    const xs = isKM ? kms.flatMap((k) => k.t) : series.flatMap((s) => s.x);
    xa = Math.min(...xs); xb = Math.max(...xs);
    if (isKM) xa = 0;
    if (!horiz && !isKM) { const pad = (xb - xa || 1) * 0.04; xa -= pad; xb += pad; }
    if (o.xRange && Number.isFinite(o.xRange[0]) && Number.isFinite(o.xRange[1]) && o.xRange[1] > o.xRange[0]) [xa, xb] = o.xRange;
    else if (isKM) xb = niceRange(xa, xb)[1];
  }
  // plot box (the left margin is sized from the widest tick label)
  const bottomAxisH = fs * 1.7 + (o.xLabel ? fs * 1.6 : 0);
  const py0 = titleH, py1 = o.h - bottomAxisH - riskH - 4;
  let labelW = 10;
  const yTickLabels = (axis: AxisSeg[]) => axis.flatMap((s) => s.labels);
  const provisional = !horiz ? layoutAxis(o.segs, py1, py0, o.gap, (px) => wantTicks(px)) : [];
  if (!horiz) labelW = Math.max(...yTickLabels(provisional).map((t) => P.measure(t, fs * 0.9)), 10);
  else labelW = 36;
  const riskLabelW = riskRows ? Math.max(...kms.map((k) => P.measure(k.name, fs * 0.9))) + 6 : 0;
  const left = (o.yLabel ? fs * 1.8 : 0) + Math.max(labelW, riskLabelW + (riskRows ? 8 : 0)) + 10;
  const px0 = left, px1 = o.w - 12;
  const yAxis = horiz ? [] : layoutAxis(o.segs, py1, py0, o.gap, (px) => wantTicks(px));
  // for horizontal-break charts the y axis is one plain linear segment computed from the data
  let xAxis: AxisSeg[];
  let yPlain: AxisSeg | null = null;
  if (horiz) {
    xAxis = layoutAxis(o.segs, px0, px1, o.gap, (px) => Math.max(2, Math.round(px / (fs * 4.5))));
    let ya = isKM ? 0 : Math.min(...series.flatMap((s) => s.y)), yb = isKM ? 1 : Math.max(...series.flatMap((s) => s.y));
    if (!isKM) { const t = niceTicks(ya, yb, 6); ya = Math.min(ya, t[0]); yb = Math.max(yb, t[t.length - 1]); }
    const l = layoutAxis([{ lo: ya, hi: yb === ya ? ya + 1 : yb, share: 1 }], py1, py0, 0, wantTicks); yPlain = l[0];
  } else if (!isGrp) {
    const plain = layoutAxis([{ lo: xa, hi: xb, share: 1 }], px0, px1, 0, (px) => Math.max(2, Math.round(px / (fs * 4.5))));
    xAxis = plain; if (isKM) plain[0].ticks = niceTicks(xa, xb, 6).filter((v) => v >= xa - 1e-9 && v <= xb + 1e-9);
  } else xAxis = [];
  const yAx = horiz ? [yPlain!] : yAxis;
  out.axis = horiz ? xAxis : yAx;
  const pw = px1 - px0;
  const X = (v: number) => (isGrp ? px0 + ((v + 0.5) / ngrp) * pw : (xAxis.find((s) => v >= s.lo - 1e-12 && v <= s.hi + 1e-12) ?? xAxis[0]).pos(v));
  // does a data x fall inside some x segment?
  const xSegOf = (v: number) => (horiz ? segOf(xAxis, v) : xAxis[0]);

  if (o.title) P.text(px0, fs * 0.4, o.title, fs * 1.08, ink, 'start', 'top', 0, true);

  // panels: each is { rect, X(v), Y(v) } clipped separately
  type Panel = { x0: number; x1: number; y0: number; y1: number; X: (v: number) => number; Y: (v: number) => number; ysi: number; xsi: number };
  const panels: Panel[] = [];
  if (!horiz) yAx.forEach((s, i) => { const top = Math.min(s.a, s.b), bot = Math.max(s.a, s.b); panels.push({ x0: px0, x1: px1, y0: top, y1: bot, X: (v) => (isGrp ? X(v) : xAxis[0].pos(v)), Y: s.pos, ysi: i, xsi: 0 }); });
  else xAxis.forEach((s, i) => { const l = Math.min(s.a, s.b), r = Math.max(s.a, s.b); panels.push({ x0: l, x1: r, y0: py0, y1: py1, X: s.pos, Y: yPlain!.pos, ysi: 0, xsi: i }); });

  // axes: lines, ticks, labels
  const axisCol = ink;
  if (!horiz) {
    yAx.forEach((s, i) => {
      const top = Math.min(s.a, s.b), bot = Math.max(s.a, s.b);
      P.line([[px0, top], [px0, bot]], axisCol, 1.2);
      s.ticks.forEach((v, k) => { const y = s.pos(v); P.line([[px0 - 5, y], [px0, y]], axisCol, 1); P.text(px0 - 8, y, s.labels[k], fs * 0.9, ink, 'end', 'middle'); });
      for (const v of s.minor) P.line([[px0 - 3, s.pos(v)], [px0, s.pos(v)]], axisCol, 0.8);
      if (i === 0) P.line([[px0, bot], [px1, bot]], axisCol, 1.2);
    });
    // break marks between neighbouring segments
    for (let i = 0; i + 1 < yAx.length; i++) {
      const lower = yAx[i], upper = yAx[i + 1], yA = Math.min(lower.a, lower.b), yB = Math.max(upper.a, upper.b), mid = (yA + yB) / 2;
      if (o.breakStyle === 'slash') for (const yy of [yA, yB]) P.line([[px0 - 6, yy + 3], [px0 + 6, yy - 3]], axisCol, 1.3);
      else if (o.breakStyle === 'zigzag') { const pts: [number, number][] = [[px0, yB]]; const n = 4, amp = 4; for (let k = 1; k <= n; k++) pts.push([px0 + (k % 2 ? amp : -amp), yB + ((yA - yB) * k) / (n + 1)]); pts.push([px0, yA]); P.line(pts, axisCol, 1.2); }
      void mid;
    }
  } else {
    P.line([[px0, py0], [px0, py1]], axisCol, 1.2);
    yPlain!.ticks.forEach((v, k) => { const y = yPlain!.pos(v); P.line([[px0 - 5, y], [px0, y]], axisCol, 1); P.text(px0 - 8, y, yPlain!.labels[k], fs * 0.9, ink, 'end', 'middle'); });
    xAxis.forEach((s) => {
      const l = Math.min(s.a, s.b), r = Math.max(s.a, s.b);
      P.line([[l, py1], [r, py1]], axisCol, 1.2);
      s.ticks.forEach((v, k) => { const x = s.pos(v); P.line([[x, py1], [x, py1 + 5]], axisCol, 1); P.text(x, py1 + 8, s.labels[k], fs * 0.9, ink, 'middle', 'top'); });
      for (const v of s.minor) P.line([[s.pos(v), py1], [s.pos(v), py1 + 3]], axisCol, 0.8);
    });
    for (let i = 0; i + 1 < xAxis.length; i++) {
      const xA = Math.max(xAxis[i].a, xAxis[i].b), xB = Math.min(xAxis[i + 1].a, xAxis[i + 1].b);
      if (o.breakStyle === 'slash') for (const xx of [xA, xB]) P.line([[xx - 3, py1 + 6], [xx + 3, py1 - 6]], axisCol, 1.3);
      else if (o.breakStyle === 'zigzag') { const pts: [number, number][] = [[xA, py1]]; const n = 4, amp = 4; for (let k = 1; k <= n; k++) pts.push([xA + ((xB - xA) * k) / (n + 1), py1 + (k % 2 ? -amp : amp)]); pts.push([xB, py1]); P.line(pts, axisCol, 1.2); }
    }
  }
  if (!horiz && !isGrp) { const s = xAxis[0]; s.ticks.forEach((v, k) => { const x = s.pos(v); P.line([[x, py1], [x, py1 + 5]], axisCol, 1); P.text(x, py1 + 8, s.labels[k], fs * 0.9, ink, 'middle', 'top'); }); }
  if (isGrp) {
    o.groups.forEach((g, i) => { const x = X(i); P.line([[x, py1], [x, py1 + 5]], axisCol, 1); P.text(x, py1 + 8, g.name, fs * 0.9, ink, 'middle', 'top'); });
  }
  if (o.xLabel) P.text((px0 + px1) / 2, py1 + fs * 1.7 + 6, o.xLabel, fs, ink, 'middle', 'top');
  if (o.yLabel) P.text(fs * 0.6, (py0 + py1) / 2, o.yLabel, fs, ink, 'middle', 'top', -90);

  // content, once per panel
  let hidden = 0;
  const slot = isGrp ? pw / ngrp : 0;
  panels.forEach((pn, pi) => {
    P.clip(pn.x0 - (horiz || isKM ? 0 : 8), pn.y0 - (horiz ? 7 : 0), pn.x1 - pn.x0 + (horiz ? 0 : isKM ? 0 : 16), pn.y1 - pn.y0 + (horiz ? 14 : 0));
    if (isGrp) {
      const ys = !horiz ? yAx[pn.ysi] : null!;
      o.groups.forEach((g, i) => {
        const col = colors[i % colors.length], cx = X(i), sm = sums[i];
        const bw = Math.min(slot * 0.62, fs * 6);
        if (o.kind === 'bar') {
          const top = clamp(pn.Y(sm.center), pn.y0, pn.y1), base = pi === 0 ? clamp(pn.Y(Math.max(ys.lo, Math.min(0, ys.hi))), pn.y0, pn.y1) : pn.y1;
          if (sm.center > ys.lo && Math.abs(top - base) > 0) P.poly([[cx - bw / 2, top], [cx + bw / 2, top], [cx + bw / 2, base], [cx - bw / 2, base]], o.grey ? tint(col, 0.6) : tint(col, 0.55), ink, 1.2);
        }
        const jit = (k: number) => (((k * 0.6180339887) % 1) - 0.5) * bw * 0.8;
        if (o.points) g.values.forEach((v, k) => { const y = pn.Y(v); if (y >= pn.y0 - 4 && y <= pn.y1 + 4) P.circle(cx + jit(k), y, 2.6, o.kind === 'bar' ? ink : col, o.kind === 'bar' ? ink : col, 1); });
        if (o.kind === 'column') { const y = pn.Y(sm.center); if (y >= pn.y0 - 2 && y <= pn.y1 + 2) P.line([[cx - bw / 2, y], [cx + bw / 2, y]], ink, 2); }
        if (o.err !== 'none' && sm.err > 0) {
          const c = pn.Y(sm.center), hi = pn.Y(sm.center + sm.err), lo = pn.Y(sm.center - sm.err), cap = bw * 0.22;
          if (o.kind === 'bar') { if (sm.center + sm.err > ys.lo) { P.line([[cx, c], [cx, hi]], ink, 1.2); P.line([[cx - cap, hi], [cx + cap, hi]], ink, 1.2); } }
          else { P.line([[cx, lo], [cx, hi]], ink, 1.2); P.line([[cx - cap, hi], [cx + cap, hi]], ink, 1.2); P.line([[cx - cap, lo], [cx + cap, lo]], ink, 1.2); }
        }
      });
    } else if (isKM) {
      kms.forEach((k, gi) => {
        const col = colors[gi % colors.length], last = Math.max(...k.t, xb);
        const step = (arr: number[]) => { const pts: [number, number][] = []; k.t.forEach((t, i) => { if (i) pts.push([pn.X(t), pn.Y(arr[i - 1])]); pts.push([pn.X(t), pn.Y(arr[i])]); }); pts.push([pn.X(Math.min(last, xb)), pn.Y(arr[arr.length - 1])]); return pts; };
        if (o.kmCI) { P.line(step(k.lo), col, 0.9, [3, 3]); P.line(step(k.hi), col, 0.9, [3, 3]); }
        P.line(step(k.s), col, 1.8);
        if (o.kmCensor) k.censorT.forEach((t, i) => { if (t < xa || t > xb) return; const x = pn.X(t), y = pn.Y(k.censorS[i]); P.line([[x, y - 4], [x, y + 4]], col, 1.2); });
      });
    } else {
      series.forEach((s, si) => {
        const col = colors[si % colors.length], pts: [number, number][] = [];
        s.x.forEach((xv, i) => { const px = horiz ? (xSegOf(xv) === xAxis[pn.xsi] ? pn.X(xv) : NaN) : pn.X(xv); if (Number.isFinite(px)) pts.push([px, pn.Y(s.y[i])]); });
        if (o.kind === 'line' && pts.length > 1) {
          // draw connecting lines per segment only between points inside it
          P.line(pts.slice().sort((a, b) => a[0] - b[0]), col, 1.8);
        }
        for (const [px, py] of pts) marker(P, px, py, si, 3.4, col);
      });
    }
    P.unclip();
  });
  // count hidden values (in a break or outside every segment)
  const hiddenCount = (vals: number[], axis: AxisSeg[]) => vals.filter((v) => Number.isFinite(v) && !segOf(axis, v)).length;
  if (!horiz) {
    if (isGrp) hidden = o.groups.reduce((n, g) => n + hiddenCount(g.values, yAx), 0);
    else if (!isKM) hidden = series.reduce((n, s) => n + hiddenCount(s.y, yAx), 0);
  } else hidden = series.reduce((n, s) => n + hiddenCount(s.x, xAxis), 0);
  out.hidden = hidden;

  // KM extras: number at risk and log-rank
  if (isKM && riskRows) {
    const yTop = py1 + fs * 1.7 + (o.xLabel ? fs * 1.6 : 0) + 6, rowH = fs * 1.35;
    P.text(px0, yTop, 'Number at risk', fs * 0.9, ink, 'start', 'top', 0, true);
    const times: number[] = []; const every = o.kmRiskEvery > 0 ? o.kmRiskEvery : null;
    const base = xAxis.flatMap((s) => s.ticks);
    for (const t of every ? Array.from({ length: Math.floor((xb - xa) / every) + 1 }, (_, i) => xa + i * every) : base) if (t >= xa - 1e-9 && t <= xb + 1e-9) times.push(t);
    kms.forEach((k, gi) => {
      const y = yTop + rowH * (gi + 1), col = colors[gi % colors.length], g = o.km[gi];
      P.text(px0 - 16, y, k.name, fs * 0.9, col, 'end', 'top');
      for (const t of times) { const seg = xSegOf(t); if (!seg) continue; P.text(seg.pos(t), y, String(atRiskAt(g, t)), fs * 0.9, ink, 'middle', 'top'); }
    });
  }
  if (isKM && out.lr) {
    const p = out.lr.p, txt = `log-rank p ${p < 0.0001 ? '< 0.0001' : '= ' + (p < 0.001 ? p.toExponential(1) : p.toFixed(4).replace(/0+$/, '').replace(/\.$/, ''))}`;
    P.text(px1 - 4, py1 - 8, txt, fs * 0.9, ink, 'end', 'bottom');
  }
  // legend for series / KM groups
  if (!isGrp && (isKM ? kms.length > 1 && !riskRows : series.length > 1)) {
    const items = isKM ? kms.map((k) => k.name) : series.map((s) => s.name), lw = Math.max(...items.map((t) => P.measure(t, fs * 0.9))) + 34;
    let ly = py0 + 6; const lx = px1 - lw - 4;
    items.forEach((t, i) => { const col = colors[i % colors.length]; P.line([[lx, ly + fs * 0.5], [lx + 20, ly + fs * 0.5]], col, 1.8); if (!isKM) marker(P, lx + 10, ly + fs * 0.5, i, 3.2, col); P.text(lx + 26, ly + fs * 0.5, t, fs * 0.9, ink, 'start', 'middle'); ly += fs * 1.4; });
  }
  return out;
}

export const defaults = { gap: 12, font: 13, ink: '#000000', muted: '#555555', bg: '#ffffff' };

/** Smallest and largest value the chart must show on the broken axis (bars include their error bars and the zero line). */
export function extent(kind: Kind, axis: 'y' | 'x', groups: Group[], xy: XYSeries[], km: KMGroup[], center: 'mean' | 'median', err: ErrKind, points: boolean): { lo: number; hi: number; tops: number[] } {
  const vals: number[] = [], tops: number[] = [];
  if (kind === 'bar' || kind === 'column') {
    for (const g of groups) { const s = summary(g.values, center, err); vals.push(s.center - s.err, s.center + s.err); tops.push(s.center + s.err); if (points) { vals.push(...g.values); tops.push(Math.max(...g.values)); } }
    if (kind === 'bar') vals.push(0);
  } else if (kind === 'km') {
    if (axis === 'y') return { lo: 0, hi: 1, tops: [1] };
    vals.push(0, ...km.flatMap((g) => g.time)); tops.push(...km.flatMap((g) => g.time));
  } else { for (const s of xy) { const a = axis === 'y' ? s.y : s.x; vals.push(...a); tops.push(...a); } }
  const f = vals.filter(Number.isFinite);
  return { lo: f.length ? Math.min(...f) : 0, hi: f.length ? Math.max(...f) : 1, tops };
}
/** A small made-up survival data set (two arms) from a seeded generator, for the page's example. */
export function exampleKM(): string {
  let a = 20261208; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rows = ['time,event,group'];
  for (const [g, scale, n] of [['Control', 9, 24], ['Treated', 17, 24]] as [string, number, number][]) for (let i = 0; i < n; i++) {
    const t = -Math.log(1 - u()) * scale, c = 4 + u() * 28, obs = Math.min(t, c);
    rows.push(`${(obs + 0.1).toFixed(1)},${t <= c ? 1 : 0},${g}`);
  }
  return rows.join('\n');
}
