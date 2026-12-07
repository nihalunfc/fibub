// Pictures for the optimisation solver: the convergence plot, and for two variables a contour map with the search path,
// the infeasible region shaded, and the optimum. Figures work on the page and in PNG, PDF and Word downloads.
import type { Figure, Palette } from '../report';
import { chartFigure, drawChart, canvasPainter, OKABE_ITO } from './plot.ts';
import { contourSegments } from './mcmc-fitter.ts';
import type { Step } from './optimisation-solver.ts';

export function convergenceFigure(history: Step[]): Figure | null {
  if (history.length < 2) return null;
  const last = history[history.length - 1].f;
  const it = history.map((s) => s.iter);
  const df = history.map((s) => Math.abs(s.f - last)), gn = history.map((s) => s.g);
  const series = [{ name: '|f − f final|', x: it, y: df.map((v) => (v > 0 ? v : NaN)), mode: 'both' as const, marker: 'circle' as const, size: 2.5 }];
  if (gn.some(Number.isFinite)) series.push({ name: 'gradient size', x: it, y: gn.map((v) => (v > 0 ? v : NaN)), mode: 'both' as const, marker: 'square' as const, size: 2.5 });
  return chartFigure({ w: 520, h: 300, xLabel: 'iteration', yLabel: 'size (log scale)', yLog: true, legend: 'below', series }, 'Convergence: how far the value and the gradient are from their final size at each iteration');
}

export type ContourInput = {
  names: [string, string]; f: (x: number, y: number) => number; ok: (x: number, y: number) => boolean;
  path: [number, number][]; optimum: [number, number]; minima?: [number, number][]; start: [number, number];
  xr: [number, number]; yr: [number, number]; constrained: boolean;
};
export function contourFigure(c: ContourInput): Figure {
  const w = 520, h = 420, N = 90;
  return { w, h, alt: `Contour map of the objective over ${c.names[0]} and ${c.names[1]} with the search path`, draw: (ctx, W, H, pal: Palette) => {
    const col = pal.red ? ['#a30000', '#7a0000', '#c00000'] : pal.bg === '#ffffff' ? OKABE_ITO : ['#56B4E9', '#E69F00', '#5fd3a8', '#e59ac4', '#f0e442'];
    const mk = (series: { name: string; x: number[]; y: number[]; mode?: 'points' | 'line' | 'both'; marker?: 'circle' | 'cross' | 'diamond' | 'square'; size?: number; color?: string }[]) => ({ w: W, h: H, xLabel: c.names[0], yLabel: c.names[1], legend: 'below' as const, ink: pal.ink, muted: pal.muted, gridColor: pal.grid, bg: null, colors: col, xMin: c.xr[0], xMax: c.xr[1], yMin: c.yr[0], yMax: c.yr[1], grid: false, series });
    const pathS = [
      { name: 'Search path', x: c.path.map((p) => p[0]), y: c.path.map((p) => p[1]), mode: 'both' as const, marker: 'circle' as const, size: 2, color: col[1] },
      { name: 'Start', x: [c.start[0]], y: [c.start[1]], mode: 'points' as const, marker: 'square' as const, size: 4, color: pal.ink },
      ...(c.minima && c.minima.length > 1 ? [{ name: 'Minima found', x: c.minima.map((p) => p[0]), y: c.minima.map((p) => p[1]), mode: 'points' as const, marker: 'diamond' as const, size: 5, color: col[2] }] : []),
      { name: 'Optimum', x: [c.optimum[0]], y: [c.optimum[1]], mode: 'points' as const, marker: 'cross' as const, size: 6, color: col[0] },
    ];
    // Pass 1 on a scratch canvas just to learn where the plot area is.
    const scratch = document.createElement('canvas'); scratch.width = W; scratch.height = H;
    const r = drawChart(canvasPainter(scratch.getContext('2d')!), mk(pathS));
    const px = (i: number) => r.px0 + ((i + 0.5) / N) * (r.px1 - r.px0), py = (j: number) => r.py1 - ((j + 0.5) / N) * (r.py1 - r.py0);
    const gx = (i: number) => c.xr[0] + ((i + 0.5) / N) * (c.xr[1] - c.xr[0]), gy = (j: number) => c.yr[0] + ((j + 0.5) / N) * (c.yr[1] - c.yr[0]);
    const vals = new Float64Array(N * N), ok = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = c.f(gx(i), gy(j)); vals[j * N + i] = Number.isFinite(v) ? v : NaN; ok[j * N + i] = c.ok(gx(i), gy(j)) ? 1 : 0; }
    const fin = Array.from(vals).filter(Number.isFinite).sort((a, b) => a - b);
    ctx.save(); ctx.beginPath(); ctx.rect(r.px0, r.py0, r.px1 - r.px0, r.py1 - r.py0); ctx.clip();
    if (c.constrained) { // grey over the infeasible cells
      ctx.fillStyle = pal.muted; ctx.globalAlpha = 0.22; const cw = (r.px1 - r.px0) / N + 0.6, ch = (r.py1 - r.py0) / N + 0.6;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!ok[j * N + i]) ctx.fillRect(px(i) - cw / 2, py(j) - ch / 2, cw, ch);
      ctx.globalAlpha = 1;
    }
    if (fin.length) {
      const q = (p: number) => fin[Math.min(fin.length - 1, Math.floor(p * (fin.length - 1)))];
      const levels = [0.01, 0.03, 0.06, 0.1, 0.16, 0.24, 0.34, 0.46, 0.6, 0.76].map(q).filter((v, i, a) => i === 0 || v > a[i - 1]);
      const img = Float64Array.from(vals, (v) => (Number.isFinite(v) ? v : fin[fin.length - 1]));
      ctx.strokeStyle = pal.muted; ctx.lineWidth = 0.9; ctx.globalAlpha = 0.85;
      for (const lev of levels) { ctx.beginPath(); for (const [a, b, c2, d] of contourSegments(img, N, lev, true)) { ctx.moveTo(r.px0 + (a / N) * (r.px1 - r.px0), r.py1 - (b / N) * (r.py1 - r.py0)); ctx.lineTo(r.px0 + (c2 / N) * (r.px1 - r.px0), r.py1 - (d / N) * (r.py1 - r.py0)); } ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    drawChart(canvasPainter(ctx), mk(pathS));
  } };
}
