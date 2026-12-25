// Pictures for the Upper limits tool: the confidence belt, CLs against signal, and the Brazil band over a scan.
import type { Figure, Palette } from '../report';
import { drawChart, canvasPainter, OKABE_ITO, type Chart, type Painter } from './plot.ts';
import { clsCount, type FC, type Nuis, type Expected } from './upper-limits.ts';

const series = (pal: Palette) => (pal.red ? ['#a30000', '#7a0000', '#c00000', '#5a0000'] : pal.bg === '#ffffff' ? OKABE_ITO : ['#56B4E9', '#E69F00', '#5fd3a8', '#e59ac4', '#f0e442', '#9ecae1', '#ffffff']);
const noop: Painter = { line() {}, poly() {}, circle() {}, text() {}, measure: (s, z) => s.length * z * 0.55, clip() {}, unclip() {} };
const base = (pal: Palette, c: Omit<Chart, 'w' | 'h'>, W: number, H: number): Chart => ({ ...c, w: W, h: H, ink: pal.ink, muted: pal.muted, gridColor: pal.grid, bg: null, colors: series(pal) });

/** The Feldman-Cousins belt: for each signal mean mu (up), the outcomes n that are accepted (sideways). */
export function beltFigure(fc: FC, nObs: number, interval: { lo: number; hi: number }): Figure {
  return { w: 560, h: 380, alt: 'Confidence belt: signal mean against the number of events, with the accepted region between two lines and the observed count marked', draw: (ctx, W, H, pal) => {
    const P = canvasPainter(ctx), col = series(pal);
    const ch = base(pal, {
      xLabel: 'number of events n', yLabel: 'signal mean s', legend: 'inside', yMin: 0, yMax: Math.max(interval.hi * 1.6, 3), xMin: 0,
      xMax: Math.max(nObs * 2 + 4, 8),
      series: [
        { name: 'belt, lower edge', x: fc.belt.nlo.map((v) => v - 0.5), y: fc.belt.mu, mode: 'line', color: col[0], width: 2 },
        { name: 'belt, upper edge', x: fc.belt.nhi.map((v) => v + 0.5), y: fc.belt.mu, mode: 'line', color: col[1], width: 2 },
        { name: 'interval for the observed n', x: [nObs, nObs], y: [interval.lo, interval.hi], mode: 'both', color: col[2], width: 3.5 },
      ],
      marks: [{ kind: 'vline', at: nObs, color: pal.muted, dash: [4, 4] }],
    }, W, H);
    drawChart(P, ch);
  } };
}

/** CLs+b, CLb and CLs against the signal mean (counting statistic). */
export function clsFigure(n: number, nu: Nuis, upper: number, alpha: number): Figure {
  return { w: 560, h: 340, alt: 'CLs and CLs+b against the signal mean; the limit is where CLs crosses the target', draw: (ctx, W, H, pal) => {
    const P = canvasPainter(ctx), col = series(pal), N = 120, hi = Math.max(upper * 1.6, 2);
    const s = Array.from({ length: N + 1 }, (_, i) => (hi * i) / N), r = s.map((v) => clsCount(n, v, nu));
    drawChart(P, base(pal, { xLabel: 'signal mean s', yLabel: 'p-value', yMin: 0, yMax: 1, xMin: 0, xMax: hi, legend: 'inside',
      series: [
        { name: 'CLs+b', x: s, y: r.map((v) => v.clsb), mode: 'line', color: col[0], width: 2 },
        { name: 'CLs = CLs+b / CLb', x: s, y: r.map((v) => v.cls), mode: 'line', color: col[1], width: 2.4 },
      ],
      marks: [{ kind: 'hline', at: alpha, color: pal.muted, dash: [5, 4], label: `${(alpha * 100).toFixed(0)} %` }, { kind: 'vline', at: upper, color: col[2], dash: [3, 3] }] }, W, H));
  } };
}

export type ScanOut = { x: number; exp: Expected; obs?: number }[];
/** Brazil band: expected limit with green 1 sigma and yellow 2 sigma bands, and the observed limit. */
export function brazilFigure(rows: ScanOut, xLabel: string, yLabel: string, yLog: boolean): Figure {
  return { w: 640, h: 400, alt: 'Brazil band: the expected upper limit with one and two sigma bands, and the observed limit, along the scan', draw: (ctx, W, H, pal) => {
    const P = canvasPainter(ctx), col = series(pal);
    const pos = (v: number) => (yLog ? Math.max(v, 1e-12) : v);
    const ser = [{ name: 'expected (median)', x: rows.map((r) => r.x), y: rows.map((r) => pos(r.exp.med)), mode: 'line' as const, color: col[6] ?? pal.ink, dash: [6, 4], width: 2 }];
    const ob = rows.filter((r) => r.obs !== undefined);
    if (ob.length) ser.push({ name: 'observed', x: ob.map((r) => r.x), y: ob.map((r) => pos(r.obs!)), mode: 'line' as const, color: pal.ink, dash: [], width: 2.4 });
    const all = rows.flatMap((r) => [r.exp.m2, r.exp.p2, ...(r.obs !== undefined ? [r.obs] : [])]).filter((v) => (yLog ? v > 0 : Number.isFinite(v)));
    const lo = Math.min(...all), hi = Math.max(...all);
    const ch = base(pal, { xLabel, yLabel, yLog, series: ser, legend: 'inside', yMin: yLog ? lo / 1.5 : 0, yMax: hi * (yLog ? 2 : 1.1) }, W, H);
    const m = drawChart(noop, ch);
    const band = (a: (r: ScanOut[number]) => number, b: (r: ScanOut[number]) => number, fill: string) => {
      const top = rows.map((r) => [m.X(r.x), m.Y(pos(b(r)))] as [number, number]), bot = rows.map((r) => [m.X(r.x), m.Y(pos(a(r)))] as [number, number]).reverse();
      P.clip(m.px0, m.py0, m.px1 - m.px0, m.py1 - m.py0); P.poly([...top, ...bot], fill, null); P.unclip();
    };
    band((r) => r.exp.m2, (r) => r.exp.p2, pal.bg === '#ffffff' ? 'rgba(240,228,66,0.75)' : 'rgba(240,228,66,0.45)');
    band((r) => r.exp.m1, (r) => r.exp.p1, pal.bg === '#ffffff' ? 'rgba(0,158,115,0.65)' : 'rgba(0,158,115,0.55)');
    drawChart(P, ch);
  } };
}
