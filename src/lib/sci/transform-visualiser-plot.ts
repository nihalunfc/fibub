// Small canvas helpers shared by the batch-2 equation visualisers made together with the Transform
// visualiser (#T1327 to #T1330): sized canvases, axes with ticks, polylines that stop at gaps, colour maps.
import { niceTicks, tickLabel, OKABE_ITO } from './plot.ts';
import type { Palette } from '../report';

export type Axes = { X: (x: number) => number; Y: (y: number) => number; ix: (px: number) => number; iy: (py: number) => number; l: number; t: number; r: number; b: number; xr: [number, number]; yr: [number, number] };

/** Size a canvas to its CSS width (device-pixel sharp) and return a 2D context in CSS pixels. */
export function sizeCanvas(cv: HTMLCanvasElement, aspect: number, minW = 240): { ctx: CanvasRenderingContext2D; W: number; H: number } {
  const W = Math.max(minW, Math.round(cv.clientWidth || cv.parentElement?.clientWidth || 600)), H = Math.round(W * aspect);
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.aspectRatio = `${W} / ${H}`;
  const ctx = cv.getContext('2d')!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, W, H };
}
export const COLS = (pal: Palette): string[] => (pal.red ? ['#a30000', '#c00000', '#7a0000', '#8f0000'] : pal.bg === '#ffffff' ? [OKABE_ITO[0], OKABE_ITO[1], OKABE_ITO[2], OKABE_ITO[3]] : ['#56B4E9', '#E69F00', '#5fd3a8', '#e7a3d1']);

/** Clear, draw grid, ticks and axes. `equal` keeps one unit the same length in x and y by widening the y range. */
export function axes(ctx: CanvasRenderingContext2D, W: number, H: number, pal: Palette, xr: [number, number], yr: [number, number], o: { xlabel?: string; ylabel?: string; left?: number; noGrid?: boolean; logx?: boolean } = {}): Axes {
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  const l = o.left ?? 38, t = 8, r = 8, b = o.xlabel ? 34 : 22;
  const pw = W - l - r, ph = H - t - b;
  if (!(xr[1] > xr[0])) xr = [xr[0] - 1, xr[0] + 1];
  if (!(yr[1] > yr[0])) yr = [yr[0] - 1, yr[0] + 1];
  const lx = (x: number) => (o.logx ? Math.log10(Math.max(x, 1e-300)) : x);
  const a = lx(xr[0]), bb = lx(xr[1]);
  const X = (x: number) => l + ((lx(x) - a) / (bb - a)) * pw, Y = (y: number) => t + ph - ((y - yr[0]) / (yr[1] - yr[0])) * ph;
  const ix = (px: number) => { const u = a + ((px - l) / pw) * (bb - a); return o.logx ? 10 ** u : u; }, iy = (py: number) => yr[0] + ((t + ph - py) / ph) * (yr[1] - yr[0]);
  const xt = o.logx ? [] : niceTicks(xr[0], xr[1], Math.max(3, Math.round(pw / 70))), yt = niceTicks(yr[0], yr[1], Math.max(3, Math.round(ph / 45)));
  ctx.lineWidth = 1; ctx.strokeStyle = pal.grid;
  if (!o.noGrid) { ctx.beginPath(); for (const v of xt) { ctx.moveTo(X(v), t); ctx.lineTo(X(v), t + ph); } for (const v of yt) { ctx.moveTo(l, Y(v)); ctx.lineTo(l + pw, Y(v)); } ctx.stroke(); }
  if (o.logx) { ctx.beginPath(); for (let e = Math.ceil(Math.log10(xr[0])); e <= Math.log10(xr[1]); e++) { ctx.moveTo(X(10 ** e), t); ctx.lineTo(X(10 ** e), t + ph); } ctx.stroke(); }
  ctx.strokeStyle = pal.muted; ctx.lineWidth = 1.2; ctx.beginPath();
  if (!o.logx && xr[0] <= 0 && xr[1] >= 0) { ctx.moveTo(X(0), t); ctx.lineTo(X(0), t + ph); }
  if (yr[0] <= 0 && yr[1] >= 0) { ctx.moveTo(l, Y(0)); ctx.lineTo(l + pw, Y(0)); }
  ctx.stroke(); ctx.strokeRect(l, t, pw, ph);
  ctx.font = '11.5px system-ui, sans-serif'; ctx.fillStyle = pal.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  const xs = xt.length > 1 ? xt[1] - xt[0] : 1, ys = yt.length > 1 ? yt[1] - yt[0] : 1;
  if (o.logx) { for (let e = Math.ceil(Math.log10(xr[0])); e <= Math.log10(xr[1]); e++) ctx.fillText(e === 0 ? '1' : `10^${e}`, X(10 ** e), t + ph + 3); }
  else for (const v of xt) ctx.fillText(tickLabel(v, xs), X(v), t + ph + 3);
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (const v of yt) ctx.fillText(tickLabel(v, ys), l - 4, Y(v));
  if (o.xlabel) { ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(o.xlabel, l + pw / 2, H - 1); }
  if (o.ylabel) { ctx.save(); ctx.translate(11, t + ph / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(o.ylabel, 0, -4); ctx.restore(); }
  return { X, Y, ix, iy, l, t, r: l + pw, b: t + ph, xr, yr };
}
/** Polyline that lifts the pen at gaps (non-finite) and at huge jumps (poles). */
export function polyline(ctx: CanvasRenderingContext2D, ax: Axes, xs: ArrayLike<number>, ys: ArrayLike<number>, color: string, width = 2, dash: number[] = []) {
  ctx.save(); ctx.beginPath(); ctx.rect(ax.l, ax.t, ax.r - ax.l, ax.b - ax.t); ctx.clip();
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.setLineDash(dash); ctx.beginPath();
  const span = ax.yr[1] - ax.yr[0]; let pen = false, prev = NaN;
  for (let i = 0; i < xs.length; i++) {
    const y = ys[i];
    if (!Number.isFinite(y)) { pen = false; continue; }
    const px = ax.X(xs[i]), py = Math.max(-4000, Math.min(4000, ax.Y(y)));
    if (pen && Math.abs(y - prev) > span * 1.5 && y * prev < 0) pen = false;
    if (pen) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    pen = true; prev = y;
  }
  ctx.stroke(); ctx.restore();
}
export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | null, stroke: string | null, w = 2) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
}
export function cross(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, w = 2.4) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x - r, y + r); ctx.lineTo(x + r, y - r); ctx.stroke();
}
const VIR = [[68, 1, 84], [72, 40, 120], [62, 74, 137], [49, 104, 142], [38, 130, 142], [31, 158, 137], [53, 183, 121], [109, 205, 89], [180, 222, 44], [253, 231, 37]];
/** Viridis colour map (colour-blind safe, dark to light), t in 0..1. */
export function viridis(t: number): [number, number, number] {
  const u = Math.max(0, Math.min(1, t)) * (VIR.length - 1), i = Math.min(VIR.length - 2, Math.floor(u)), f = u - i;
  return [0, 1, 2].map((k) => Math.round(VIR[i][k] * (1 - f) + VIR[i + 1][k] * f)) as [number, number, number];
}
/** Draw a numeric grid (row 0 at the top) as an image, scaled to fill the canvas. */
export function heat(cv: HTMLCanvasElement, data: ArrayLike<number>, nx: number, ny: number, lo: number, hi: number, map: (t: number) => [number, number, number]) {
  cv.width = nx; cv.height = ny;
  const ctx = cv.getContext('2d')!, img = ctx.createImageData(nx, ny), span = hi - lo || 1;
  for (let i = 0; i < nx * ny; i++) { const c = map((data[i] - lo) / span); img.data[4 * i] = c[0]; img.data[4 * i + 1] = c[1]; img.data[4 * i + 2] = c[2]; img.data[4 * i + 3] = 255; }
  ctx.putImageData(img, 0, 0);
}
export const grey = (t: number): [number, number, number] => { const v = Math.round(255 * Math.max(0, Math.min(1, t))); return [v, v, v]; };
/** Join canvases vertically into one PNG blob with a title and fibub.com. */
export function stackPng(cvs: HTMLCanvasElement[], title: string, bg: string, ink: string): Promise<Blob | null> {
  const w = 1000, pad = 16, parts = cvs.filter((c) => c.width > 0);
  const hs = parts.map((c) => Math.round((c.height / c.width) * (w - 2 * pad)));
  const H = 56 + hs.reduce((s, h) => s + h + pad, 0) + 6, out = document.createElement('canvas'); out.width = w; out.height = H;
  const x = out.getContext('2d')!; x.fillStyle = bg; x.fillRect(0, 0, w, H); x.fillStyle = ink; x.font = '600 24px system-ui, sans-serif'; x.textBaseline = 'middle'; x.fillText(`${title}   (fibub.com)`, pad, 28);
  let y = 56; parts.forEach((c, i) => { x.imageSmoothingEnabled = false; x.drawImage(c, pad, y, w - 2 * pad, hs[i]); y += hs[i] + pad; });
  return new Promise((res) => out.toBlob(res, 'image/png'));
}
