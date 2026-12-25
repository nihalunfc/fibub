// Small shared line-plot painter for the equation visualisers T1323 to T1326 (fractional derivatives,
// delay equations, SDE simulator, integral equations). Plain canvas, no DOM lookups.
import { niceTicks, tickLabel, OKABE_ITO } from './plot.ts';
import type { Palette } from '../report';

export type Line = { x: ArrayLike<number>; y: ArrayLike<number>; color: string; width?: number; dash?: number[]; alpha?: number; dots?: boolean; role?: 'main' | 'exact' | 'ghost' | 'alt' };
export type PlotOpts = {
  xlim: [number, number]; ylim: [number, number]; xlabel?: string; ylabel?: string;
  vlines?: number[]; hlines?: number[]; xlog?: boolean; ylog?: boolean;
  marks?: { x: number; y: number; color: string; r?: number; open?: boolean }[];
  probeX?: number | null; note?: string;
};
export const M = { l: 46, r: 10, t: 10, b: 30 };

/** Colours that work on the page palette (light, dark or red night mode). */
export function colours(pal: Palette): string[] {
  if (pal.red) return ['#c00000', '#a30000', '#8a0000', '#6e0000', '#c00000', '#a30000'];
  return pal.bg === '#ffffff' ? [OKABE_ITO[0], OKABE_ITO[1], OKABE_ITO[2], OKABE_ITO[3], OKABE_ITO[4], OKABE_ITO[5]] : ['#56B4E9', '#E69F00', '#5fd3a8', '#e59fc9', '#f0e442', '#9ab8ff'];
}

export function mapper(w: number, h: number, o: PlotOpts) {
  const pw = w - M.l - M.r, ph = h - M.t - M.b;
  const fx = (v: number) => (o.xlog ? Math.log10(v) : v), fy = (v: number) => (o.ylog ? Math.log10(v) : v);
  const x0 = fx(o.xlim[0]), x1 = fx(o.xlim[1]), y0 = fy(o.ylim[0]), y1 = fy(o.ylim[1]);
  return {
    sx: (v: number) => M.l + ((fx(v) - x0) / (x1 - x0)) * pw,
    sy: (v: number) => M.t + ph - ((fy(v) - y0) / (y1 - y0)) * ph,
    ix: (px: number) => { const u = x0 + ((px - M.l) / pw) * (x1 - x0); return o.xlog ? 10 ** u : u; },
    pw, ph,
  };
}

/** A robust y range from the middle of the values (ignores the wildest 1 % so one blow-up does not flatten the rest). */
export function autoRange(lines: Line[], trim = 0.01, floor?: [number, number]): [number, number] {
  const v: number[] = [];
  for (const l of lines) for (let i = 0; i < l.y.length; i++) { const y = l.y[i]; if (Number.isFinite(y)) v.push(y); }
  if (!v.length) return floor ?? [-1, 1];
  v.sort((a, b) => a - b);
  let lo = v[Math.floor(v.length * trim)], hi = v[Math.min(v.length - 1, Math.floor(v.length * (1 - trim)))];
  if (floor) { lo = Math.min(lo, floor[0]); hi = Math.max(hi, floor[1]); }
  if (!(hi > lo)) { lo -= 1; hi += 1; }
  const p = (hi - lo) * 0.08;
  return [lo - p, hi + p];
}

export function drawPlot(ctx: CanvasRenderingContext2D, w: number, h: number, pal: Palette, lines: Line[], o: PlotOpts) {
  const m = mapper(w, h, o);
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, w, h);
  const xt = o.xlog ? logT(o.xlim) : niceTicks(o.xlim[0], o.xlim[1], Math.max(3, Math.round(m.pw / 70)));
  const yt = o.ylog ? logT(o.ylim) : niceTicks(o.ylim[0], o.ylim[1], Math.max(3, Math.round(m.ph / 48)));
  const xs = xt.length > 1 ? xt[1] - xt[0] : 1, ys = yt.length > 1 ? yt[1] - yt[0] : 1;
  ctx.lineWidth = 1; ctx.strokeStyle = pal.grid; ctx.beginPath();
  for (const v of xt) { const x = Math.round(m.sx(v)) + 0.5; ctx.moveTo(x, M.t); ctx.lineTo(x, M.t + m.ph); }
  for (const v of yt) { const y = Math.round(m.sy(v)) + 0.5; ctx.moveTo(M.l, y); ctx.lineTo(M.l + m.pw, y); }
  ctx.stroke();
  ctx.strokeStyle = pal.muted; ctx.lineWidth = 1.2; ctx.strokeRect(M.l + 0.5, M.t + 0.5, m.pw, m.ph);
  ctx.font = '11.5px system-ui, sans-serif'; ctx.fillStyle = pal.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  const lab = (v: number, s: number, log?: boolean) => (log ? tickLabel(v, s, true) : tickLabel(v, s));
  for (const v of xt) { const x = m.sx(v); if (x < M.l - 2 || x > M.l + m.pw + 2) continue; ctx.fillText(lab(v, xs, o.xlog), x, M.t + m.ph + 5); }
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (const v of yt) { const y = m.sy(v); if (y < M.t - 2 || y > M.t + m.ph + 2) continue; ctx.fillText(lab(v, ys, o.ylog), M.l - 5, y); }
  ctx.fillStyle = pal.ink; ctx.font = '12.5px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  if (o.xlabel) ctx.fillText(o.xlabel, M.l + m.pw / 2, h - 2);
  if (o.ylabel) { ctx.save(); ctx.translate(12, M.t + m.ph / 2); ctx.rotate(-Math.PI / 2); ctx.textBaseline = 'top'; ctx.fillText(o.ylabel, 0, -4); ctx.restore(); }
  ctx.save(); ctx.beginPath(); ctx.rect(M.l, M.t, m.pw, m.ph); ctx.clip();
  ctx.setLineDash([5, 4]); ctx.strokeStyle = pal.muted; ctx.lineWidth = 1.2;
  for (const v of o.vlines ?? []) { const x = m.sx(v); ctx.beginPath(); ctx.moveTo(x, M.t); ctx.lineTo(x, M.t + m.ph); ctx.stroke(); }
  for (const v of o.hlines ?? []) { const y = m.sy(v); ctx.beginPath(); ctx.moveTo(M.l, y); ctx.lineTo(M.l + m.pw, y); ctx.stroke(); }
  ctx.setLineDash([]);
  const span = o.ylog ? 1e300 : o.ylim[1] - o.ylim[0];
  for (const l of lines) {
    ctx.strokeStyle = l.color; ctx.fillStyle = l.color; ctx.lineWidth = l.width ?? 2.2; ctx.lineJoin = 'round'; ctx.globalAlpha = l.alpha ?? 1;
    ctx.setLineDash(l.dash ?? []);
    ctx.beginPath(); let pen = false;
    const n = Math.min(l.x.length, l.y.length);
    for (let i = 0; i < n; i++) {
      const x = l.x[i], y = l.y[i];
      if (!Number.isFinite(x) || !Number.isFinite(y) || (o.ylog && y <= 0) || (o.xlog && x <= 0)) { pen = false; continue; }
      const px = m.sx(x), py = Math.max(-4000, Math.min(h + 4000, m.sy(y)));
      if (pen && !o.ylog && Math.abs(y - (l.y[i - 1] as number)) > span * 4 && (y * (l.y[i - 1] as number) < 0)) pen = false; // jump across a pole
      if (pen) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      pen = true;
    }
    if (l.width !== -1) ctx.stroke();
    if (l.dots) for (let i = 0; i < n; i++) { if (Number.isFinite(l.x[i]) && Number.isFinite(l.y[i])) { ctx.beginPath(); ctx.arc(m.sx(l.x[i]), m.sy(l.y[i]), 2, 0, 7); ctx.fill(); } }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  }
  for (const k of o.marks ?? []) {
    ctx.beginPath(); ctx.arc(m.sx(k.x), m.sy(k.y), k.r ?? 4.5, 0, 7);
    if (k.open) { ctx.fillStyle = pal.bg; ctx.fill(); ctx.strokeStyle = k.color; ctx.lineWidth = 1.8; ctx.stroke(); } else { ctx.fillStyle = k.color; ctx.fill(); }
  }
  if (o.probeX != null && Number.isFinite(o.probeX)) {
    const x = m.sx(o.probeX); ctx.strokeStyle = pal.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, M.t); ctx.lineTo(x, M.t + m.ph); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
  if (o.note) { ctx.fillStyle = pal.muted; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText(o.note, M.l + m.pw - 6, M.t + 5); }
}
function logT(lim: [number, number]): number[] {
  const out: number[] = [];
  for (let e = Math.floor(Math.log10(lim[0])); e <= Math.ceil(Math.log10(lim[1])); e++) out.push(10 ** e);
  return out;
}

/** Cividis-like colour map (colour-blind safe, dark to light). t in [0,1]. */
const CIV = [[0, 32, 77], [47, 68, 108], [97, 100, 110], [140, 134, 112], [187, 170, 98], [255, 233, 69]];
export function cividis(t: number): [number, number, number] {
  const u = (t >= 0 ? Math.min(1, t) : 0) * (CIV.length - 1), i = Math.min(CIV.length - 2, Math.floor(u)), f = u - i;
  return [0, 1, 2].map((k) => Math.round(CIV[i][k] * (1 - f) + CIV[i + 1][k] * f)) as [number, number, number];
}

/** Legend as plain DOM-free data: used by tools to build their own swatch row. */
export const fmtNum = (v: number, d = 5) => {
  if (!Number.isFinite(v)) return v === Infinity ? '∞' : v === -Infinity ? '−∞' : 'not defined';
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e6 || a < 1e-4) { const [m, e] = v.toExponential(d - 1).split('e'); return `${String(+m)}×10^${+e}`.replaceAll('-', '−'); }
  return String(+v.toPrecision(d)).replaceAll('-', '−');
};

/** Gives each line the colour of its role for the current page palette (so light, dark and red night mode all work). */
export function recolour(lines: Line[], pal: Palette): Line[] {
  const c = colours(pal);
  return lines.map((l) => (l.role ? { ...l, color: l.role === 'main' ? c[0] : l.role === 'exact' ? c[1] : l.role === 'alt' ? c[2] : pal.muted } : l));
}
