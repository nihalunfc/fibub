// Polar plot and wind rose. Plain TypeScript, no DOM; drawn through the shared chart painter (canvas, SVG and PDF alike).
//   Angles: degrees or radians; the zero direction is north (up) or east (right); angles run clockwise or counter-clockwise.
//   Radius: linear, or decibels (values already in dB, or converted from amplitude, 20 log10(r / peak), or power, 10 log10(r / peak)),
//   with a floor so that deep nulls do not run off the plot.
//   Rose: direction bins centred on north (8, 16 or 36 bins; bin i covers [i·w − w/2, i·w + w/2) with w = 360 / n, the standard wind-rose
//   convention), speeds split into classes by their lower edges and stacked. Counts equal numpy.histogram2d on (direction + w/2) mod 360.
import type { Painter } from './plot';
import { niceTicks } from './plot.ts';
import { num } from './num.ts';

export type Conv = { unit: 'deg' | 'rad'; zero: 'north' | 'east'; dir: 'cw' | 'ccw' };
export type RScale = 'linear' | 'db' | 'dbamp' | 'dbpow';

export const toDegrees = (v: number, unit: 'deg' | 'rad') => (unit === 'rad' ? (v * 180) / Math.PI : v);
/** The angle on the page, in radians counter-clockwise from the right-hand direction, for an angle in degrees in the user's convention. */
export function mathAngle(deg: number, c: Pick<Conv, 'zero' | 'dir'>): number {
  const start = c.zero === 'north' ? 90 : 0, sgn = c.dir === 'cw' ? -1 : 1;
  return ((start + sgn * deg) * Math.PI) / 180;
}
export const wrap360 = (d: number) => ((d % 360) + 360) % 360;

/** "π/6", "π/2", "2π/3"... for an angle in degrees that is a simple fraction of π; otherwise a rounded number of radians. */
export function piLabel(deg: number): string {
  const d = wrap360(deg) === 0 && deg !== 0 ? 360 : deg;
  if (d === 0) return '0';
  for (const den of [1, 2, 3, 4, 6, 8, 12]) {
    const n = (d / 180) * den;
    if (Math.abs(n - Math.round(n)) < 1e-9) {
      let a = Math.round(n), b = den; const g = (x: number, y: number): number => (y ? g(y, x % y) : x); const k = g(Math.abs(a), b); a /= k; b /= k;
      return `${a === 1 ? '' : a}π${b === 1 ? '' : '/' + b}`.replace(/^-1π/, '-π');
    }
  }
  return String(+((d * Math.PI) / 180).toFixed(3));
}
const COMPASS8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const compassLabel = (deg: number) => COMPASS8[Math.round(wrap360(deg) / 45) % 8];

// ---------- radius ----------
export type Radial = { values: number[][]; min: number; max: number; ticks: number[]; db: boolean; skipped: number; peak: number };
/** Plotted radius values for each series, the axis range and ticks. For the dB scales the values are in dB with the peak at 0 (when normalised). */
export function radialAxis(series: number[][], o: { scale: RScale; floor?: number; min?: number; max?: number; normalise?: boolean }): Radial {
  const flat = series.flat().filter(Number.isFinite);
  let skipped = 0;
  if (o.scale === 'linear') {
    const vals = series.map((s) => s.map((v) => (Number.isFinite(v) && v >= 0 ? v : (skipped += Number.isFinite(v) ? 1 : 0, NaN))));
    const top = Math.max(0, ...vals.flat().filter(Number.isFinite));
    const min = o.min ?? 0, max = o.max ?? niceTicks(min, top > min ? top : min + 1, 5).slice(-1)[0];
    const ticks = niceTicks(min, max, 5).filter((t) => t >= min - 1e-12 && t <= max + 1e-12);
    return { values: vals, min, max: max > min ? max : min + 1, ticks, db: false, skipped, peak: top };
  }
  const floor = o.floor ?? -30;
  let peak = 1;
  let vals: number[][];
  if (o.scale === 'db') {
    const pk = Math.max(...flat);
    const shift = o.normalise && Number.isFinite(pk) ? pk : 0;
    vals = series.map((s) => s.map((v) => (Number.isFinite(v) ? v - shift : NaN)));
    peak = pk;
  } else {
    const k = o.scale === 'dbamp' ? 20 : 10;
    const pos = flat.filter((v) => v > 0);
    peak = pos.length ? Math.max(...pos) : 1;
    vals = series.map((s) => s.map((v) => (Number.isFinite(v) && v >= 0 ? (v === 0 ? -Infinity : k * Math.log10(v / peak)) : (skipped += Number.isFinite(v) ? 1 : 0, NaN))));
  }
  const top = Math.max(...vals.flat().filter(Number.isFinite), floor + 1);
  const max = o.max ?? (Math.abs(top) < 1e-9 ? 0 : Math.ceil(top / 5) * 5), min = o.min ?? floor;
  const span = max - min, step = span > 40 ? 10 : span > 20 ? 5 : 2;
  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) ticks.push(t);
  return { values: vals, min, max: max > min ? max : min + 1, ticks, db: true, skipped, peak };
}
/** Fraction of the plot radius for a plotted value: 0 at the axis minimum (or below), 1 at the maximum (or above). */
export const radialFraction = (v: number, min: number, max: number) => (v === -Infinity ? 0 : Math.min(1, Math.max(0, (v - min) / (max - min))));

// ---------- wind rose ----------
export type Rose = { nBins: number; width: number; edges: number[]; counts: number[][]; totals: number[]; n: number; calm: number; invalid: number; centres: number[] };
/** Count directions (and speed classes) per direction bin. `edges` are the lower edges of the speed classes, ascending; without speeds there is one class. */
export function roseBins(dirs: number[], speeds: number[] | undefined, nBins: number, edges: number[] | undefined, unit: 'deg' | 'rad' = 'deg'): Rose {
  if (![4, 8, 12, 16, 24, 32, 36, 72].includes(nBins)) throw new Error('Use 8, 16 or 36 direction bins.');
  const w = 360 / nBins, E = speeds && edges?.length ? edges : [-Infinity];
  const counts = Array.from({ length: nBins }, () => new Array(E.length).fill(0));
  let n = 0, calm = 0, invalid = 0;
  dirs.forEach((d0, i) => {
    const d = toDegrees(d0, unit);
    if (!Number.isFinite(d) || (speeds && !Number.isFinite(speeds[i]))) { invalid++; return; }
    const sp = speeds ? speeds[i] : 0;
    if (sp < E[0]) { calm++; return; }
    let c = E.length - 1;
    while (c > 0 && sp < E[c]) c--;
    const b = Math.floor(wrap360(d + w / 2) / w) % nBins;
    counts[b][c]++; n++;
  });
  return { nBins, width: w, edges: E, counts, totals: counts.map((r) => r.reduce((s, v) => s + v, 0)), n, calm, invalid, centres: counts.map((_, i) => i * w) };
}
export function parseEdges(text: string): number[] {
  const v = text.split(/[\s,;]+/).map(num).filter(Number.isFinite);
  if (!v.length) throw new Error('Type the speed class edges, such as 0, 2, 4, 6, 8.');
  for (let i = 1; i < v.length; i++) if (v[i] <= v[i - 1]) throw new Error('Speed class edges must go up: for example 0, 2, 4, 6, 8.');
  return v;
}

// ---------- drawing ----------
export type PolarSeries = { name: string; angles: number[]; r: number[] };
export type PolarStyle = {
  w: number; h: number; font: number; title?: string; conv: Conv; spokeStep: number; compass: boolean; ink: string; muted: string; grid: string; bg: string;
  colors: string[]; rLabel?: string; scale: RScale; floor?: number; rMin?: number; rMax?: number; normalise?: boolean;
  mode: 'line' | 'points' | 'both'; close: boolean; unit?: string; legend: boolean;
};
const BLUES = ['#c6dbef', '#9ecae1', '#6baed6', '#4292c6', '#2171b5', '#08519c', '#08306b'];
const DARK_BLUES = ['#1c3d5a', '#2c5f8a', '#3f80b5', '#5ea0d6', '#86bde8', '#b2d6f3', '#dcecfa'];

type Frame = { cx: number; cy: number; R: number };
function frame(P: Painter, s: PolarStyle, legendRows: number): Frame {
  const top = s.title ? s.font * 2.4 : s.font * 1.2, legendH = legendRows ? legendRows * s.font * 1.5 + 6 : 0, side = s.font * 2.6, bottom = s.font * 1.4;
  const R = Math.max(20, Math.min((s.w - 2 * side) / 2, (s.h - top - bottom - legendH) / 2));
  return { cx: s.w / 2, cy: top + (s.h - top - bottom - legendH) / 2, R };
}
function grid(P: Painter, s: PolarStyle, f: Frame, ticks: number[], min: number, max: number, db: boolean) {
  const { cx, cy, R } = f, fs = s.font;
  for (const t of ticks) {
    const rr = R * radialFraction(t, min, max);
    if (rr <= 0.5) continue;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 120; i++) { const a = (i / 120) * Math.PI * 2; pts.push([cx + rr * Math.cos(a), cy - rr * Math.sin(a)]); }
    P.line(pts, s.grid, 1);
  }
  P.line((() => { const pts: [number, number][] = []; for (let i = 0; i <= 120; i++) { const a = (i / 120) * Math.PI * 2; pts.push([cx + R * Math.cos(a), cy - R * Math.sin(a)]); } return pts; })(), s.muted, 1.1);
  const step = s.spokeStep > 0 ? s.spokeStep : 30;
  for (let d = 0; d < 360 - 1e-9; d += step) {
    const a = mathAngle(d, s.conv), ca = Math.cos(a), sa = Math.sin(a);
    P.line([[cx, cy], [cx + R * ca, cy - R * sa]], s.grid, 1);
    const label = s.compass ? compassLabel(d) : s.conv.unit === 'deg' ? `${+d.toFixed(2)}°` : piLabel(d);
    const lx = cx + (R + fs * 0.5) * ca, ly = cy - (R + fs * 0.5) * sa;
    P.text(lx, ly, label, fs * 0.9, s.ink, Math.abs(ca) < 0.2 ? 'middle' : ca > 0 ? 'start' : 'end', Math.abs(sa) < 0.2 ? 'middle' : sa > 0 ? 'bottom' : 'top');
  }
  // Radial labels along a ray between two spokes.
  const ra = mathAngle(step / 2, s.conv);
  for (const t of ticks) {
    const rr = R * radialFraction(t, min, max);
    if (rr <= fs) continue;
    P.text(cx + rr * Math.cos(ra) + 2, cy - rr * Math.sin(ra), db ? String(+t.toFixed(2)) : String(+t.toPrecision(4)), fs * 0.78, s.muted, 'start', 'middle');
  }
  if (s.rLabel) P.text(cx + R * Math.cos(ra) * 0.5, cy - R * Math.sin(ra) * 0.5 - fs * 0.9, s.rLabel, fs * 0.8, s.muted, 'start', 'bottom');
}

/** Draw angle/radius series. Returns the radial axis used. */
export function drawPolar(P: Painter, series: PolarSeries[], s: PolarStyle): Radial {
  const ax = radialAxis(series.map((x) => x.r), { scale: s.scale, floor: s.floor, min: s.rMin, max: s.rMax, normalise: s.normalise ?? s.scale !== 'db' });
  P.poly([[0, 0], [s.w, 0], [s.w, s.h], [0, s.h]], s.bg, null);
  if (s.title) P.text(s.w / 2, s.font * 0.5, s.title, s.font * 1.2, s.ink, 'middle', 'top', 0, true);
  const named = s.legend && series.length > 1;
  const itemW = (n: string) => P.measure(n, s.font * 0.9) + 34;
  const perRow = Math.max(1, Math.floor((s.w - 16) / Math.max(...series.map((x) => itemW(x.name)), 60)));
  const rows = named ? Math.ceil(series.length / perRow) : 0;
  const f = frame(P, s, rows);
  grid(P, s, f, ax.ticks, ax.min, ax.max, ax.db);
  series.forEach((se, i) => {
    const col = s.colors[i % s.colors.length];
    const pts: [number, number][] = [];
    const segs: [number, number][][] = [[]];
    se.angles.forEach((a0, k) => {
      const v = ax.values[i][k];
      if (!Number.isFinite(a0) || !Number.isFinite(v)) { if (segs[segs.length - 1].length) segs.push([]); return; }
      const a = mathAngle(toDegrees(a0, s.conv.unit), s.conv), rr = f.R * radialFraction(v, ax.min, ax.max);
      const p: [number, number] = [f.cx + rr * Math.cos(a), f.cy - rr * Math.sin(a)];
      segs[segs.length - 1].push(p); pts.push(p);
    });
    if (s.close && segs.length === 1 && segs[0].length > 2) segs[0].push(segs[0][0]);
    if (s.mode !== 'points') for (const g of segs) P.line(g, col, 1.8);
    if (s.mode !== 'line') for (const [x, y] of pts) P.circle(x, y, Math.max(2, s.font * 0.28), col, null);
  });
  if (named) series.forEach((se, i) => {
    const col = s.colors[i % s.colors.length], cw = (s.w - 16) / perRow, x = 8 + (i % perRow) * cw, y = s.h - rows * s.font * 1.5 + Math.floor(i / perRow) * s.font * 1.5 - 2;
    P.line([[x, y], [x + 22, y]], col, 2); P.text(x + 28, y, se.name, s.font * 0.9, s.ink, 'start', 'middle');
  });
  return ax;
}

/** Draw a rose: stacked bars per direction bin, with percentages (or counts) on the radial axis. */
export function drawRose(P: Painter, rose: Rose, s: PolarStyle & { percent: boolean; classNames: string[]; dark: boolean }) {
  P.poly([[0, 0], [s.w, 0], [s.w, s.h], [0, s.h]], s.bg, null);
  if (s.title) P.text(s.w / 2, s.font * 0.5, s.title, s.font * 1.2, s.ink, 'middle', 'top', 0, true);
  const total = rose.n || 1, scale = s.percent ? 100 / total : 1;
  const maxV = Math.max(...rose.totals, 1) * scale;
  const ticks = niceTicks(0, maxV, 4).filter((t) => t > 0 && t <= maxV * 1.0001 + 1e-9);
  let top = niceTicks(0, maxV, 4).find((t) => t >= maxV - 1e-9) ?? maxV;
  if (!(top >= maxV)) top = maxV;
  const K = rose.counts[0].length, cols = (s.dark ? DARK_BLUES : BLUES);
  const classCol = (c: number) => (K === 1 ? (s.dark ? '#5ea0d6' : '#4292c6') : cols[Math.round((c / (K - 1)) * (cols.length - 1))]);
  const rows = K > 1 ? Math.ceil(K / Math.max(1, Math.floor((s.w - 16) / Math.max(...s.classNames.map((n) => P.measure(n, s.font * 0.9) + 34), 60)))) : 0;
  const f = frame(P, s, rows);
  grid(P, { ...s, spokeStep: s.spokeStep }, f, ticks, 0, top, false);
  const w = rose.width;
  rose.counts.forEach((row, b) => {
    const centre = rose.centres[b], half = (w * 0.92) / 2;
    let acc = 0;
    row.forEach((cnt, c) => {
      if (!cnt) return;
      const r0 = f.R * (acc / top), r1 = f.R * ((acc + cnt * scale) / top);
      acc += cnt * scale;
      const poly: [number, number][] = [];
      const steps = Math.max(2, Math.ceil(w / 4));
      for (let i = 0; i <= steps; i++) { const a = mathAngle(centre - half + (2 * half * i) / steps, s.conv); poly.push([f.cx + r1 * Math.cos(a), f.cy - r1 * Math.sin(a)]); }
      for (let i = steps; i >= 0; i--) { const a = mathAngle(centre - half + (2 * half * i) / steps, s.conv); poly.push([f.cx + r0 * Math.cos(a), f.cy - r0 * Math.sin(a)]); }
      P.poly(poly, classCol(c), s.bg, 0.6);
    });
  });
  if (K > 1) {
    const per = Math.max(1, Math.floor((s.w - 16) / Math.max(...s.classNames.map((n) => P.measure(n, s.font * 0.9) + 34), 60)));
    s.classNames.forEach((nm, i) => { const cw = (s.w - 16) / per, x = 8 + (i % per) * cw, y = s.h - rows * s.font * 1.5 + Math.floor(i / per) * s.font * 1.5 - 2;
      P.poly([[x, y - 6], [x + 16, y - 6], [x + 16, y + 6], [x, y + 6]], classCol(i), null); P.text(x + 22, y, nm, s.font * 0.9, s.ink, 'start', 'middle'); });
  }
  return { top, unit: s.percent ? '%' : 'count' };
}
export const speedClassNames = (edges: number[], unit: string) => edges.map((e, i) => (i === edges.length - 1 ? `≥ ${e}${unit ? ' ' + unit : ''}` : `${e} to ${edges[i + 1]}${unit ? ' ' + unit : ''}`));

export function exampleAntenna(): string {
  const lines = ['Angle (deg)\tCardioid\tFigure-eight'];
  for (let a = 0; a < 360; a += 10) { const r = (a * Math.PI) / 180; lines.push(`${a}\t${((1 + Math.cos(r)) / 2).toFixed(4)}\t${Math.abs(Math.cos(r)).toFixed(4)}`); }
  return lines.join('\n');
}
