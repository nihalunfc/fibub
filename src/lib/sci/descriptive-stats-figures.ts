// Small canvas figures shared by the statistics tools: a category line plot with error bars (interaction plot),
// a dot plot with flagged points, a box plot and a histogram. They return the Figure shape of src/lib/report.ts,
// so the page, the PNG, the PDF and the Word downloads all draw the same picture.
import type { Figure, Palette } from '../report';
import { niceTicks, OKABE_ITO } from './plot.ts';

const DARKCOLS = ['#56B4E9', '#E69F00', '#5fd3a8', '#e59ac4', '#f0e442', '#9ecae1', '#ffffff', '#d55e00'];
export const seriesColors = (pal: Palette) => (pal.red ? ['#a30000', '#7a0000', '#c00000', '#5a0000'] : pal.bg === '#ffffff' ? OKABE_ITO : DARKCOLS);
const fmt = (v: number) => { const a = Math.abs(v); return a !== 0 && (a >= 1e5 || a < 1e-3) ? v.toExponential(1) : String(+v.toPrecision(4)); };

type Frame = { x0: number; x1: number; y0: number; y1: number; Y: (v: number) => number };
function frame(ctx: CanvasRenderingContext2D, w: number, h: number, pal: Palette, lo: number, hi: number, yLabel: string, xLabel: string, bottom = 46, left = 58): Frame {
  if (!(hi > lo)) { lo -= 1; hi += 1; }
  const ticks = niceTicks(lo, hi, 6), a = Math.min(lo, ticks[0]), b = Math.max(hi, ticks[ticks.length - 1]);
  const f: Frame = { x0: left, x1: w - 14, y0: 14, y1: h - bottom, Y: (v) => f.y1 - ((v - a) / (b - a)) * (f.y1 - f.y0) };
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, w, h);
  ctx.font = '12px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'right';
  for (const t of ticks) {
    if (t < a - 1e-12 || t > b + 1e-12) continue;
    const y = f.Y(t); ctx.strokeStyle = pal.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(f.x0, y); ctx.lineTo(f.x1, y); ctx.stroke();
    ctx.fillStyle = pal.muted; ctx.fillText(fmt(t), f.x0 - 6, y);
  }
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(f.x0, f.y0); ctx.lineTo(f.x0, f.y1); ctx.lineTo(f.x1, f.y1); ctx.stroke();
  ctx.save(); ctx.translate(14, (f.y0 + f.y1) / 2); ctx.rotate(-Math.PI / 2); ctx.fillStyle = pal.ink; ctx.textAlign = 'center'; ctx.font = '13px system-ui, sans-serif'; ctx.fillText(yLabel, 0, 0); ctx.restore();
  if (xLabel) { ctx.fillStyle = pal.ink; ctx.textAlign = 'center'; ctx.font = '13px system-ui, sans-serif'; ctx.fillText(xLabel, (f.x0 + f.x1) / 2, h - 10); }
  return f;
}
function catLabels(ctx: CanvasRenderingContext2D, f: Frame, pal: Palette, names: string[], xs: number[]) {
  ctx.fillStyle = pal.ink; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  const room = (f.x1 - f.x0) / names.length - 4;
  names.forEach((n, i) => { let s = n; while (s.length > 1 && ctx.measureText(s).width > room) s = s.slice(0, -2) + '…'; ctx.fillText(s, xs[i], f.y1 + 6); });
}
function marker(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, r: number, fill: string) {
  ctx.fillStyle = fill; ctx.strokeStyle = fill; ctx.lineWidth = 1.5; ctx.beginPath();
  const s = k % 4;
  if (s === 0) ctx.arc(x, y, r, 0, 7);
  else if (s === 1) ctx.rect(x - r, y - r, 2 * r, 2 * r);
  else if (s === 2) { ctx.moveTo(x, y - r - 1); ctx.lineTo(x + r + 1, y + r); ctx.lineTo(x - r - 1, y + r); ctx.closePath(); }
  else { ctx.moveTo(x, y - r - 1); ctx.lineTo(x + r + 1, y); ctx.lineTo(x, y + r + 1); ctx.lineTo(x - r - 1, y); ctx.closePath(); }
  ctx.fill();
}

export type LineSeries = { name: string; means: number[]; errs: number[]; faint?: number[][] };
/** Means ± error bars for each series across categories (interaction plot, or a repeated-measures profile). */
export function linePlot(opts: { cats: string[]; series: LineSeries[]; yLabel: string; xLabel: string; legendTitle?: string; h?: number }, alt: string): Figure {
  return {
    w: 720, h: opts.h ?? 380, alt,
    draw(ctx, w, h, pal) {
      const cols = seriesColors(pal), all = opts.series.flatMap((s) => [...s.means.map((m, i) => m - (s.errs[i] || 0)), ...s.means.map((m, i) => m + (s.errs[i] || 0)), ...(s.faint ?? []).flat()]);
      const pad = (Math.max(...all) - Math.min(...all)) * 0.06 || 1;
      const legendH = opts.series.length > 1 ? 22 : 0;
      const f = frame(ctx, w, h - legendH, pal, Math.min(...all) - pad, Math.max(...all) + pad, opts.yLabel, opts.xLabel);
      const K = opts.cats.length, xs = opts.cats.map((_, i) => f.x0 + ((i + 0.5) / K) * (f.x1 - f.x0));
      catLabels(ctx, f, pal, opts.cats, xs);
      opts.series.forEach((s, si) => {
        const col = cols[si % cols.length], dx = (si - (opts.series.length - 1) / 2) * 6;
        for (const row of s.faint ?? []) { ctx.strokeStyle = pal.line; ctx.lineWidth = 1; ctx.beginPath(); row.forEach((v, i) => (i ? ctx.lineTo(xs[i], f.Y(v)) : ctx.moveTo(xs[i], f.Y(v)))); ctx.stroke(); }
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); s.means.forEach((m, i) => (i ? ctx.lineTo(xs[i] + dx, f.Y(m)) : ctx.moveTo(xs[i] + dx, f.Y(m)))); ctx.stroke();
        s.means.forEach((m, i) => {
          const e = s.errs[i] || 0, x = xs[i] + dx;
          if (e > 0) { ctx.beginPath(); ctx.moveTo(x, f.Y(m - e)); ctx.lineTo(x, f.Y(m + e)); ctx.moveTo(x - 4, f.Y(m - e)); ctx.lineTo(x + 4, f.Y(m - e)); ctx.moveTo(x - 4, f.Y(m + e)); ctx.lineTo(x + 4, f.Y(m + e)); ctx.stroke(); }
          marker(ctx, x, f.Y(m), si, 4, col);
        });
      });
      if (legendH) {
        ctx.font = '12px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        let x = f.x0; const y = h - 10;
        if (opts.legendTitle) { ctx.fillStyle = pal.muted; ctx.fillText(opts.legendTitle + ':', x, y); x += ctx.measureText(opts.legendTitle + ':').width + 10; }
        opts.series.forEach((s, si) => { marker(ctx, x + 5, y, si, 4, cols[si % cols.length]); ctx.fillStyle = pal.ink; ctx.fillText(s.name, x + 14, y); x += 24 + ctx.measureText(s.name).width; });
      }
    },
  };
}

export type DotGroup = { name: string; values: number[]; flagged?: boolean[] };
/** Every value as a dot (jittered sideways), flagged ones in red with a ring, optional horizontal fences. */
export function dotPlot(opts: { groups: DotGroup[]; yLabel: string; lines?: { y: number; label: string }[]; h?: number }, alt: string): Figure {
  return {
    w: 720, h: opts.h ?? 380, alt,
    draw(ctx, w, h, pal) {
      const vals = [...opts.groups.flatMap((g) => g.values), ...(opts.lines ?? []).map((l) => l.y)], lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo) * 0.06 || 1;
      const f = frame(ctx, w, h, pal, lo - pad, hi + pad, opts.yLabel, '');
      const K = opts.groups.length, xs = opts.groups.map((_, i) => f.x0 + ((i + 0.5) / K) * (f.x1 - f.x0));
      catLabels(ctx, f, pal, opts.groups.map((g) => g.name), xs);
      for (const l of opts.lines ?? []) {
        const y = f.Y(l.y); ctx.strokeStyle = pal.accent2; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(f.x0, y); ctx.lineTo(f.x1, y); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = pal.accent2; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(l.label, f.x1 - 2, y - 2);
      }
      opts.groups.forEach((g, gi) => {
        const sorted = g.values.map((v, i) => [v, i] as [number, number]).sort((a, b) => a[0] - b[0]);
        // Jitter: spread dots that sit close together so they do not hide each other.
        const step = (hi - lo + 2 * pad) / 60 || 1, place: { v: number; off: number }[] = [];
        const used: { y: number; off: number }[] = [];
        for (const [v, i] of sorted) {
          let off = 0, k = 0;
          while (used.some((u) => Math.abs(u.y - v) < step && Math.abs(u.off - off) < 9)) { k++; off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 9; }
          used.push({ y: v, off }); place[i] = { v, off };
        }
        place.forEach((p, i) => {
          const x = xs[gi] + p.off, y = f.Y(p.v), bad = g.flagged?.[i];
          if (bad) { ctx.strokeStyle = pal.bad; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.stroke(); }
          ctx.fillStyle = bad ? pal.bad : pal.accent; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
        });
      });
    },
  };
}

export type BoxStats = { min: number; q1: number; median: number; q3: number; max: number; mean: number; lowFence: number; highFence: number; outliers: number[] };
/** One horizontal-axis box plot per column with Tukey whiskers (1.5 × IQR), the mean as a cross and outside points as dots. */
export function boxPlot(box: BoxStats, name: string, yLabel: string, h = 260): Figure {
  return {
    w: 360, h, alt: `Box plot of ${name}`,
    draw(ctx, w, hh, pal) {
      const lo = Math.min(box.min, box.lowFence), hi = Math.max(box.max, box.highFence), pad = (hi - lo) * 0.08 || 1;
      const f = frame(ctx, w, hh, pal, lo - pad, hi + pad, yLabel, '', 28, 52);
      const cx = (f.x0 + f.x1) / 2, bw = Math.min(70, (f.x1 - f.x0) / 2);
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(cx, f.Y(box.lowFence)); ctx.lineTo(cx, f.Y(box.q1)); ctx.moveTo(cx, f.Y(box.q3)); ctx.lineTo(cx, f.Y(box.highFence));
      ctx.moveTo(cx - bw / 4, f.Y(box.lowFence)); ctx.lineTo(cx + bw / 4, f.Y(box.lowFence)); ctx.moveTo(cx - bw / 4, f.Y(box.highFence)); ctx.lineTo(cx + bw / 4, f.Y(box.highFence)); ctx.stroke();
      ctx.fillStyle = pal.grid; ctx.fillRect(cx - bw / 2, f.Y(box.q3), bw, f.Y(box.q1) - f.Y(box.q3)); ctx.strokeRect(cx - bw / 2, f.Y(box.q3), bw, f.Y(box.q1) - f.Y(box.q3));
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - bw / 2, f.Y(box.median)); ctx.lineTo(cx + bw / 2, f.Y(box.median)); ctx.stroke();
      ctx.lineWidth = 1.5; const my = f.Y(box.mean); ctx.beginPath(); ctx.moveTo(cx - 5, my - 5); ctx.lineTo(cx + 5, my + 5); ctx.moveTo(cx - 5, my + 5); ctx.lineTo(cx + 5, my - 5); ctx.stroke();
      ctx.fillStyle = pal.bad; for (const o of box.outliers) { ctx.beginPath(); ctx.arc(cx, f.Y(o), 3.5, 0, 7); ctx.fill(); }
    },
  };
}

/** Histogram with bin edges chosen by the Freedman-Diaconis rule (at least 5 and at most 30 bins) or by Sturges when the IQR is 0. */
export function histogramBins(sorted: number[], q1: number, q3: number) {
  const n = sorted.length, lo = sorted[0], hi = sorted[n - 1];
  if (!(hi > lo)) return { edges: [lo - 0.5, lo + 0.5], counts: [n] };
  const iqr = q3 - q1, width = iqr > 0 ? (2 * iqr) / Math.cbrt(n) : (hi - lo) / (Math.ceil(Math.log2(n)) + 1);
  const k = Math.max(5, Math.min(30, Math.ceil((hi - lo) / width))), w = (hi - lo) / k;
  const edges = Array.from({ length: k + 1 }, (_, i) => lo + i * w), counts = new Array<number>(k).fill(0);
  for (const v of sorted) counts[Math.min(k - 1, Math.floor((v - lo) / w))]++;
  return { edges, counts };
}
export function histogram(edges: number[], counts: number[], name: string, h = 260): Figure {
  return {
    w: 460, h, alt: `Histogram of ${name}`,
    draw(ctx, w, hh, pal) {
      const top = Math.max(...counts), ticks = niceTicks(0, top, 5), t1 = ticks[ticks.length - 1] || top;
      const f = frame(ctx, w, hh, pal, 0, Math.max(top, t1), 'Count', name, 46, 46);
      const a = edges[0], b = edges[edges.length - 1], X = (v: number) => f.x0 + ((v - a) / (b - a)) * (f.x1 - f.x0);
      ctx.fillStyle = pal.accent;
      counts.forEach((c, i) => { if (c) ctx.fillRect(X(edges[i]) + 0.5, f.Y(c), Math.max(1, X(edges[i + 1]) - X(edges[i]) - 1), f.y1 - f.Y(c)); });
      ctx.fillStyle = pal.muted; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      niceTicks(a, b, 5).filter((t) => t >= a - 1e-12 && t <= b + 1e-12).forEach((t) => ctx.fillText(fmt(t), X(t), f.y1 + 5));
    },
  };
}
