// Pictures for the Gaussian process tool: data with the posterior mean, 1 and 2 sigma bands and sample functions; prior samples.
import type { Figure } from '../report';
import { drawChart, canvasPainter, OKABE_ITO } from './plot.ts';

export type GPPlot = { xs: number[]; mean: ArrayLike<number>; sd: ArrayLike<number> | null; samples: ArrayLike<number>[]; data: { x: number[]; y: number[]; s: number[] | null } | null; xLabel: string; yLabel: string; alt: string };

export function gpFigure(p: GPPlot): Figure {
  return { w: 560, h: 340, alt: p.alt, draw: (ctx, W, H, pal) => {
    const col = pal.red ? ['#a30000', '#7a0000', '#c00000'] : pal.bg === '#ffffff' ? OKABE_ITO : ['#56B4E9', '#E69F00', '#5fd3a8'];
    const xs = p.xs, ys: number[] = [];
    if (p.sd) for (let i = 0; i < xs.length; i++) ys.push(p.mean[i] - 2 * p.sd[i], p.mean[i] + 2 * p.sd[i]);
    for (const s of p.samples) for (let i = 0; i < xs.length; i++) ys.push(s[i]);
    if (p.data) p.data.y.forEach((v, i) => { const e = p.data!.s ? p.data!.s[i] : 0; ys.push(v - e, v + e); });
    const fin = ys.filter(Number.isFinite), lo = Math.min(...fin), hi = Math.max(...fin), pad = (hi - lo) * 0.04 || 1;
    const series = [
      ...(p.data ? [{ name: '', x: p.data.x, y: p.data.y, yErr: p.data.s ?? undefined, mode: 'points' as const, marker: 'circle' as const, size: 3, color: pal.ink }] : []),
      ...(p.sd ? [{ name: '', x: xs, y: Array.from(p.mean), mode: 'line' as const, width: 2, color: col[1] }] : []),
      { name: '', x: [xs[0], xs[xs.length - 1]], y: [lo - pad, hi + pad], mode: 'points' as const, marker: 'none' as const },
    ];
    const r = drawChart(canvasPainter(ctx), { w: W, h: H, xLabel: p.xLabel, yLabel: p.yLabel, legend: 'none', ink: pal.ink, muted: pal.muted, gridColor: pal.grid, bg: null, colors: col, series });
    const clip = () => { ctx.save(); ctx.beginPath(); ctx.rect(r.px0, r.py0, r.px1 - r.px0, r.py1 - r.py0); ctx.clip(); };
    if (p.sd) {
      const poly = (k: number, a: number) => { clip(); ctx.beginPath(); xs.forEach((xv, i) => (i ? ctx.lineTo(r.X(xv), r.Y(p.mean[i] + k * p.sd![i])) : ctx.moveTo(r.X(xv), r.Y(p.mean[i] + k * p.sd![i])))); for (let i = xs.length - 1; i >= 0; i--) ctx.lineTo(r.X(xs[i]), r.Y(p.mean[i] - k * p.sd![i])); ctx.closePath(); ctx.globalAlpha = a; ctx.fillStyle = col[1]; ctx.fill(); ctx.restore(); };
      poly(2, 0.16); poly(1, 0.3);
    }
    clip(); ctx.lineWidth = 1; ctx.globalAlpha = 0.7;
    p.samples.forEach((s, j) => { ctx.beginPath(); ctx.strokeStyle = col[(j % 3) + 2]; xs.forEach((xv, i) => (i ? ctx.lineTo(r.X(xv), r.Y(s[i])) : ctx.moveTo(r.X(xv), r.Y(s[i])))); ctx.stroke(); });
    ctx.restore();
  } };
}
