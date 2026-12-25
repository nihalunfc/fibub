// #T1353 Raincloud plot: plain TypeScript, no DOM. Groups of raw values to violins, rainclouds and estimation plots
// (Gardner-Altman for two groups, Cumming for more), with a seeded bootstrap for the difference.
import { niceTicks, tickLabel, OKABE_ITO, GREYS, type Painter } from './plot.ts';
import { parseTable, num } from './num.ts';

export type Group = { name: string; values: number[] };

/** Groups from pasted columns (one column per group) or from a two-column list of group name, value. */
export function parseGroups(text: string): { groups: Group[]; note: string } {
  const rows = parseTable(text);
  if (!rows.length) return { groups: [], note: '' };
  const width = Math.max(...rows.map((r) => r.length));
  const head = rows[0].some((c) => c !== '' && Number.isNaN(num(c)));
  const body = head ? rows.slice(1) : rows;
  // Long format: the first column holds names, the second numbers.
  if (width === 2 && body.length > 1) {
    const nameLike = body.filter((r) => r[0] !== '' && Number.isNaN(num(r[0]))).length;
    if (nameLike >= body.length * 0.8) {
      const map = new Map<string, number[]>();
      for (const r of body) { const v = num(r[1]); if (r[0] && Number.isFinite(v)) { if (!map.has(r[0])) map.set(r[0], []); map.get(r[0])!.push(v); } }
      return { groups: [...map].map(([name, values]) => ({ name, values })), note: 'Read as a list: group name, then value.' };
    }
  }
  const groups: Group[] = [];
  for (let i = 0; i < width; i++) {
    const values = body.map((r) => num(r[i])).filter((v) => Number.isFinite(v));
    const name = head ? rows[0][i] || `Group ${i + 1}` : `Group ${i + 1}`;
    if (values.length) groups.push({ name, values });
  }
  return { groups, note: head ? 'Each column is one group.' : 'No header row, so the groups are named Group 1, 2, ...' };
}

// ---------- summary numbers ----------
export const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
export function sd(a: number[]): number { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); }
/** Quantile of a sorted array, linear interpolation (R type 7, numpy default). */
export function quantileSorted(s: number[], p: number): number {
  if (!s.length) return NaN;
  const h = (s.length - 1) * p, lo = Math.floor(h), hi = Math.ceil(h);
  return s[lo] + (s[hi] - s[lo]) * (h - lo);
}
export const median = (a: number[]) => quantileSorted([...a].sort((x, y) => x - y), 0.5);
export type Summary = { n: number; mean: number; sd: number; sem: number; median: number; q1: number; q3: number; min: number; max: number; wLo: number; wHi: number };
export function summarise(a: number[]): Summary {
  const s = [...a].sort((x, y) => x - y), n = s.length;
  const q1 = quantileSorted(s, 0.25), q3 = quantileSorted(s, 0.75), iqr = q3 - q1;
  const wLo = s.find((v) => v >= q1 - 1.5 * iqr) ?? s[0], wHi = [...s].reverse().find((v) => v <= q3 + 1.5 * iqr) ?? s[n - 1];
  const m = mean(a), d = sd(a);
  return { n, mean: m, sd: d, sem: n > 1 ? d / Math.sqrt(n) : 0, median: quantileSorted(s, 0.5), q1, q3, min: s[0], max: s[n - 1], wLo, wHi };
}

// ---------- kernel density (Gaussian, as scipy.stats.gaussian_kde) ----------
export type BwRule = 'scott' | 'silverman';
/** Bandwidth (standard deviation of each Gaussian) as scipy: factor x sample sd (ddof 1), factor n^(-1/5) (Scott) or (3n/4)^(-1/5) (Silverman). */
export function kdeBandwidth(a: number[], rule: BwRule = 'scott', mult = 1): number {
  const n = a.length, factor = rule === 'silverman' ? (n * 3 / 4) ** -0.2 : n ** -0.2;
  let s = sd(a);
  if (!(s > 0)) { const m = Math.abs(mean(a)); s = m > 0 ? m * 0.1 : 1; }   // all values equal: a small fallback width
  return factor * s * mult;
}
export function kde(a: number[], bw: number): (x: number) => number {
  const n = a.length, k = 1 / (n * bw * Math.sqrt(2 * Math.PI));
  return (x) => { let t = 0; for (const v of a) { const z = (x - v) / bw; t += Math.exp(-0.5 * z * z); } return t * k; };
}
/** The curve on a grid from min - cut x bw to max + cut x bw. */
export function kdeCurve(a: number[], bw: number, cut: number, points = 128): { y: number[]; d: number[] } {
  const lo = Math.min(...a) - cut * bw, hi = Math.max(...a) + cut * bw, f = kde(a, bw);
  const y: number[] = [], d: number[] = [];
  for (let i = 0; i < points; i++) { const v = lo + ((hi - lo) * i) / (points - 1); y.push(v); d.push(f(v)); }
  return { y, d };
}

// ---------- seeded bootstrap ----------
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export type Stat = 'mean' | 'median';
const statOf = (a: number[], s: Stat) => (s === 'mean' ? mean(a) : median(a));
export type Comparison = { label: string; control: string; test: string; diff: number; lo: number; hi: number; boot: number[]; n1: number; n2: number; g: number };
/** Hedges' g: standardised difference with the small-sample correction. */
export function hedgesG(ctrl: number[], test: number[]): number {
  const n1 = ctrl.length, n2 = test.length;
  if (n1 < 2 || n2 < 2) return NaN;
  const sp = Math.sqrt(((n1 - 1) * sd(ctrl) ** 2 + (n2 - 1) * sd(test) ** 2) / (n1 + n2 - 2));
  if (!(sp > 0)) return NaN;
  return ((mean(test) - mean(ctrl)) / sp) * (1 - 3 / (4 * (n1 + n2) - 9));
}
/** Each later group against the first: the observed difference and a percentile bootstrap interval (groups resampled separately). */
export function compare(groups: Group[], stat: Stat, seed = 12345, B = 5000, level = 0.95): Comparison[] {
  const out: Comparison[] = [], rnd = mulberry32(seed), c = groups[0];
  for (let k = 1; k < groups.length; k++) {
    const t = groups[k], boot: number[] = new Array(B);
    const rc = new Array(c.values.length), rt = new Array(t.values.length);
    for (let b = 0; b < B; b++) {
      for (let i = 0; i < rc.length; i++) rc[i] = c.values[Math.floor(rnd() * rc.length)];
      for (let i = 0; i < rt.length; i++) rt[i] = t.values[Math.floor(rnd() * rt.length)];
      boot[b] = statOf(rt, stat) - statOf(rc, stat);
    }
    const s = [...boot].sort((x, y) => x - y), a = (1 - level) / 2;
    out.push({ label: `${t.name} minus ${c.name}`, control: c.name, test: t.name, diff: statOf(t.values, stat) - statOf(c.values, stat), lo: quantileSorted(s, a), hi: quantileSorted(s, 1 - a), boot: s, n1: c.values.length, n2: t.values.length, g: hedgesG(c.values, t.values) });
  }
  return out;
}

// ---------- drawing ----------
export type Style = 'violin' | 'raincloud' | 'estimation';
export type Opts = {
  w: number; h: number; font: number; style: Style; groups: Group[]; stat: Stat; bwMult: number; bwRule: BwRule; trim: boolean;
  seed: number; resamples: number; yLabel: string; title: string; grey: boolean; ink: string; muted: string; bg: string | null; gridColor: string; colors?: string[];
  showN: boolean; log?: never;
};
export const defaults: Pick<Opts, 'stat' | 'bwMult' | 'bwRule' | 'trim' | 'seed' | 'resamples'> = { stat: 'mean', bwMult: 1, bwRule: 'scott', trim: false, seed: 12345, resamples: 5000 };

const hex = (h: string) => { const k = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(k.slice(i, i + 2), 16)); };
/** A colour mixed with white (t = 0 is the colour, 1 is white): a flat tint, so SVG, PDF and PNG agree. */
export function tint(c: string, t: number): string {
  const [r, g, b] = hex(c);
  return '#' + [r, g, b].map((v) => Math.round(v + (255 - v) * t).toString(16).padStart(2, '0')).join('');
}
export const paletteFor = (grey: boolean) => (grey ? GREYS : OKABE_ITO);

function yAxis(P: Painter, x: number, top: number, bot: number, lo: number, hi: number, fs: number, ink: string, label: string, side: 'left' | 'right' = 'left', labelX = 0, grid?: string, gx1?: number) {
  const ticks = niceTicks(lo, hi, Math.max(3, Math.round((bot - top) / 55))).filter((v) => v >= lo - 1e-9 && v <= hi + 1e-9);
  const step = ticks.length > 1 ? ticks[1] - ticks[0] : 1;
  const Y = (v: number) => bot - ((v - lo) / (hi - lo)) * (bot - top);
  const dir = side === 'left' ? -1 : 1;
  if (grid && gx1 != null) for (const v of ticks) P.line([[x, Y(v)], [gx1, Y(v)]], grid, 0.8);
  P.line([[x, top], [x, bot]], ink, 1.2);
  for (const v of ticks) { P.line([[x, Y(v)], [x + dir * 5, Y(v)]], ink, 1); P.text(x + dir * 8, Y(v), tickLabel(v, step), fs * 0.9, ink, side === 'left' ? 'end' : 'start', 'middle'); }
  if (label) P.text(labelX, (top + bot) / 2, label, fs, ink, 'middle', 'top', -90);
  return { Y, ticks };
}
const maxTickW = (P: Painter, lo: number, hi: number, n: number, fs: number) => {
  const t = niceTicks(lo, hi, n), step = t.length > 1 ? t[1] - t[0] : 1;
  return Math.max(10, ...t.map((v) => P.measure(tickLabel(v, step), fs * 0.9)));
};

/** Points spread sideways so none overlap (a beeswarm). Offsets are in the same units as the radius. */
export function swarm(ys: number[], r: number, maxHalf: number): number[] {
  const order = ys.map((_, i) => i).sort((a, b) => ys[a] - ys[b]), placed: { x: number; y: number }[] = [], out = new Array(ys.length).fill(0);
  for (const i of order) {
    const y = ys[i];
    let best = 0;
    for (let k = 0; k < 60; k++) {
      const cand = k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2) * r * 0.55;
      if (Math.abs(cand) > maxHalf) { best = Math.max(-maxHalf, Math.min(maxHalf, cand)); break; }
      if (placed.every((p) => (p.x - cand) ** 2 + (p.y - y) ** 2 >= (2 * r) ** 2)) { best = cand; break; }
      best = cand;
    }
    out[i] = best; placed.push({ x: best, y });
  }
  return out;
}

export type Drawn = { comparisons: Comparison[]; summaries: Summary[]; bandwidths: number[] };

/** Draw the figure. Everything is derived from the options (and the seed), so preview, SVG, PDF and PNG are the same. */
export function drawRaincloud(P: Painter, o: Opts): Drawn {
  const { groups } = o, fs = o.font, ink = o.ink, muted = o.muted;
  const cols = o.colors ?? paletteFor(o.grey);
  const sums = groups.map((g) => summarise(g.values));
  const bws = groups.map((g) => kdeBandwidth(g.values, o.bwRule, o.bwMult));
  const comps = groups.length > 1 ? compare(groups, o.stat, o.seed, o.resamples) : [];
  if (o.bg) P.poly([[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]], o.bg, null);
  const k = groups.length, cut = o.trim ? 0 : 2;
  const curves = groups.map((g, i) => kdeCurve(g.values, bws[i], cut));
  const allLo = Math.min(...curves.map((c) => c.y[0])), allHi = Math.max(...curves.map((c) => c.y[c.y.length - 1]));
  const dMax = Math.max(...curves.map((c) => Math.max(...c.d)));
  const lab = (i: number) => groups[i].name;
  const nLine = (i: number) => (o.showN ? `n = ${sums[i].n}` : '');
  const topPad = o.title ? fs * 2.2 : fs * 0.8;
  if (o.title) P.text(fs * 0.6, fs * 0.4, o.title, fs * 1.08, ink, 'start', 'top', 0, true);
  const labelH = fs * 1.5 + (o.showN ? fs * 1.2 : 0) + 6;
  const drawLabels = (x: (i: number) => number, ids: number[], yb: number, texts?: string[]) => ids.forEach((gi, j) => {
    P.text(x(j), yb + 6, texts?.[j] ?? lab(gi), fs * 0.95, ink, 'middle', 'top');
    if (o.showN) P.text(x(j), yb + 6 + fs * 1.15, nLine(gi), fs * 0.8, muted, 'middle', 'top');
  });

  if (o.style !== 'estimation') {
    const lo = Math.min(allLo, ...sums.map((s) => s.min)), hi = Math.max(allHi, ...sums.map((s) => s.max));
    const pad = (hi - lo) * 0.02 || 1;
    const left = (o.yLabel ? fs * 1.8 : 4) + maxTickW(P, lo, hi, 6, fs) + 12;
    const px0 = left, px1 = o.w - 8, py0 = topPad, py1 = o.h - labelH;
    const ax = yAxis(P, px0, py0, py1, lo - pad, hi + pad, fs, ink, o.yLabel, 'left', fs * 0.6, o.gridColor, px1);
    const slot = (px1 - px0) / k, X = (i: number) => px0 + slot * (i + 0.5), half = slot * 0.42;
    groups.forEach((g, i) => {
      const col = cols[i % cols.length], s = sums[i], c = curves[i], x0 = X(i);
      const cloud = c.y.map((v, j) => [v, (c.d[j] / dMax) * half] as const);
      if (o.style === 'violin') {
        const pts: [number, number][] = [...cloud.map(([v, w]) => [x0 + w, ax.Y(v)] as [number, number]), ...[...cloud].reverse().map(([v, w]) => [x0 - w, ax.Y(v)] as [number, number])];
        P.poly(pts, tint(col, 0.65), col, 1.2);
        const bw = Math.max(2.5, slot * 0.03);
        P.line([[x0, ax.Y(s.wLo)], [x0, ax.Y(s.wHi)]], ink, 1.2);
        P.poly([[x0 - bw, ax.Y(s.q3)], [x0 + bw, ax.Y(s.q3)], [x0 + bw, ax.Y(s.q1)], [x0 - bw, ax.Y(s.q1)]], ink, ink, 1);
        P.circle(x0, ax.Y(s.median), bw * 0.9, '#ffffff', null);
      } else {
        const gap = slot * 0.04;
        const pts: [number, number][] = [...cloud.map(([v, w]) => [x0 + gap + w, ax.Y(v)] as [number, number]), [x0 + gap, ax.Y(c.y[c.y.length - 1])], [x0 + gap, ax.Y(c.y[0])]];
        P.poly(pts, tint(col, 0.55), col, 1.2);
        // box slightly left of the cloud, points further left
        const bx = x0 - slot * 0.06, bw = Math.max(3, slot * 0.045);
        P.line([[bx, ax.Y(s.wLo)], [bx, ax.Y(s.q1)]], ink, 1.1); P.line([[bx, ax.Y(s.q3)], [bx, ax.Y(s.wHi)]], ink, 1.1);
        P.poly([[bx - bw, ax.Y(s.q3)], [bx + bw, ax.Y(s.q3)], [bx + bw, ax.Y(s.q1)], [bx - bw, ax.Y(s.q1)]], '#ffffff', ink, 1.1);
        P.line([[bx - bw, ax.Y(s.median)], [bx + bw, ax.Y(s.median)]], ink, 1.8);
        const rnd = mulberry32(o.seed + i * 7919), r = Math.max(1.5, Math.min(3, slot * 0.035));
        const jx = slot * 0.28;
        for (const v of g.values) P.circle(bx - slot * 0.06 - rnd() * jx, ax.Y(v), r, tint(col, 0.1), null);
      }
    });
    drawLabels((j) => X(j), groups.map((_, i) => i), py1);
    P.line([[px0, py1], [px1, py1]], ink, 1.2);
    return { comparisons: comps, summaries: sums, bandwidths: bws };
  }

  // ----- estimation plot -----
  const lo0 = Math.min(...sums.map((s) => s.min)), hi0 = Math.max(...sums.map((s) => s.max)), pad = (hi0 - lo0) * 0.05 || 1;
  const ya = lo0 - pad, yb = hi0 + pad;
  const left = (o.yLabel ? fs * 1.8 : 4) + maxTickW(P, ya, yb, 6, fs) + 12;
  const stat0 = (s: Summary) => (o.stat === 'mean' ? s.mean : s.median);
  const rawDots = (Y: (v: number) => number, x0: number, i: number, half: number) => {
    const col = cols[i % cols.length], r = Math.max(1.6, Math.min(3.2, half * 0.09));
    const offs = swarm(groups[i].values.map((v) => Y(v)), r, half);
    groups[i].values.forEach((v, j) => P.circle(x0 + offs[j], Y(v), r, tint(col, 0.1), null));
    const s = sums[i], cx = x0 + half + 8, m = stat0(s);
    if (o.stat === 'mean' && s.sd > 0) { P.line([[cx, Y(m + s.sd)], [cx, Y(m) - 3]], ink, 1.2); P.line([[cx, Y(m) + 3], [cx, Y(m - s.sd)]], ink, 1.2); }
    P.line([[cx - 5, Y(m)], [cx + 5, Y(m)]], ink, 1.8);
  };
  const bootViolin = (Yd: (v: number) => number, x0: number, c: Comparison, col: string, half: number) => {
    const n = 60, sub = c.boot.filter((_, i) => i % 5 === 0), lo = c.boot[0], hi = c.boot[c.boot.length - 1];
    const f = kde(sub, kdeBandwidth(sub, 'scott', 1) || 1e-9);
    const ys: number[] = [], ds: number[] = [];
    for (let i = 0; i < n; i++) { const v = lo + ((hi - lo) * i) / (n - 1); ys.push(v); ds.push(f(v)); }
    const dm = Math.max(...ds) || 1;
    P.poly([...ys.map((v, i) => [x0 + (ds[i] / dm) * half, Yd(v)] as [number, number]), ...ys.map((v, i) => [x0 - (ds[i] / dm) * half, Yd(v)] as [number, number]).reverse()], tint(col, 0.65), col, 1);
    P.line([[x0, Yd(c.lo)], [x0, Yd(c.hi)]], ink, 1.8);
    P.circle(x0, Yd(c.diff), 3.4, ink, null);
  };
  const diffLabel = `${o.stat === 'mean' ? 'Mean' : 'Median'} difference`;
  const py0 = topPad, py1 = o.h - labelH;

  if (k === 2) {
    // Gardner-Altman: raw data left, the difference right on an axis whose zero is level with the control's mean or median.
    const ctrl = stat0(sums[0]), rLo = ya - ctrl, rHi = yb - ctrl;
    const tw = maxTickW(P, rLo, rHi, 6, fs), axisX = o.w - (tw + 14 + (diffLabel ? fs * 1.5 : 0)) - 4;
    const px0 = left, px1 = px0 + (axisX - px0) * 0.64, slot = (px1 - px0) / 2;
    const ax = yAxis(P, px0, py0, py1, ya, yb, fs, ink, o.yLabel, 'left', fs * 0.6);
    const half = slot * 0.36;
    rawDots(ax.Y, px0 + slot * 0.5, 0, half); rawDots(ax.Y, px0 + slot * 1.5, 1, half);
    P.line([[px0, py1], [px1, py1]], ink, 1.2);
    const axR = yAxis(P, axisX, py0, py1, rLo, rHi, fs, ink, diffLabel, 'right', axisX + 8 + tw + 8);
    const xc = (px1 + axisX) / 2;
    // dashed guides from each group's mean (or median) across to the difference axis
    const m1 = stat0(sums[1]);
    P.line([[px0 + slot * 0.5 + half + 14, ax.Y(ctrl)], [axisX, ax.Y(ctrl)]], muted, 1, [4, 3]);
    P.line([[px0 + slot * 1.5 + half + 14, ax.Y(m1)], [axisX, ax.Y(m1)]], muted, 1, [4, 3]);
    bootViolin(axR.Y, xc, comps[0], cols[1 % cols.length], (axisX - px1) * 0.34);
    drawLabels((j) => px0 + slot * (j + 0.5), [0, 1], py1);
    P.text(xc, py1 + 6, `${groups[1].name} minus ${groups[0].name}`.slice(0, 40), fs * 0.8, ink, 'middle', 'top');
    return { comparisons: comps, summaries: sums, bandwidths: bws };
  }

  // Cumming: raw data on top, the differences from the first group underneath, in line with their groups.
  const gap = 16, hTop = (py1 - py0 - gap) * 0.58, topB = py0 + hTop, botT = topB + gap;
  const diffLo = Math.min(0, ...comps.map((c) => c.boot[Math.floor(c.boot.length * 0.004)])), diffHi = Math.max(0, ...comps.map((c) => c.boot[Math.ceil(c.boot.length * 0.996) - 1]));
  const dPad = (diffHi - diffLo) * 0.06 || 1;
  const dLoR = diffLo - dPad, dHiR = diffHi + dPad;
  const lw = Math.max(left, (o.yLabel || diffLabel ? fs * 1.8 : 4) + Math.max(maxTickW(P, ya, yb, 5, fs), maxTickW(P, dLoR, dHiR, 4, fs)) + 12);
  const px0 = lw, px1 = o.w - 8, slot = (px1 - px0) / k, X = (i: number) => px0 + slot * (i + 0.5), half = slot * 0.34;
  const axT = yAxis(P, px0, py0, topB, ya, yb, fs, ink, o.yLabel, 'left', fs * 0.6);
  P.line([[px0, topB], [px1, topB]], ink, 1.2);
  groups.forEach((_, i) => rawDots(axT.Y, X(i), i, half));
  const ctrl = stat0(sums[0]);
  P.line([[X(0) + half + 14, axT.Y(ctrl)], [px1, axT.Y(ctrl)]], muted, 1, [4, 3]);
  const axB = yAxis(P, px0, botT, py1, dLoR, dHiR, fs, ink, diffLabel, 'left', fs * 0.6);
  P.line([[px0, axB.Y(0)], [px1, axB.Y(0)]], muted, 1, [4, 3]);
  comps.forEach((c, j) => bootViolin(axB.Y, X(j + 1), c, cols[(j + 1) % cols.length], half));
  P.line([[px0, py1], [px1, py1]], ink, 1.2);
  drawLabels((j) => X(j), groups.map((_, i) => i), py1);
  return { comparisons: comps, summaries: sums, bandwidths: bws };
}
