// Turns the figures recorded by the matrix console into charts for plot.ts (plain TypeScript, no DOM).
import type { Ax } from './matrix-console.ts';
import type { Chart, Series, Marker } from './plot.ts';
import { OKABE_ITO } from './plot.ts';

const DASH: Record<string, number[] | undefined> = { '-': undefined, '--': [7, 5], ':': [2, 4], '-.': [8, 4, 2, 4] };
const MARK: Record<string, Marker> = { o: 'open-circle', '.': 'circle', '+': 'cross', '*': 'cross', x: 'cross', s: 'open-square', d: 'diamond', '^': 'open-triangle', v: 'open-triangle', '<': 'open-triangle', '>': 'open-triangle', p: 'diamond', h: 'diamond' };

export function axToChart(ax: Ax, w: number, h: number, font = 13): Chart {
  const series: Series[] = [];
  ax.series.forEach((s, i) => {
    const color = s.color ?? OKABE_ITO[i % OKABE_ITO.length];
    const name = ax.legend && ax.legend[i] !== undefined ? ax.legend[i] : s.name ?? '';
    const base = { name, color, width: 1.8 };
    if (s.kind === 'bar') {
      const xs = s.x, wd = xs.length > 1 ? Math.min(...xs.slice(1).map((v, k) => Math.abs(v - xs[k]))) * 0.8 : 0.8;
      const px: number[] = [], py: number[] = [];
      xs.forEach((x, k) => { px.push(x - wd / 2, x - wd / 2, x + wd / 2, x + wd / 2); py.push(0, s.y[k], s.y[k], 0); });
      series.push({ ...base, x: px, y: py, mode: 'line' });
    } else if (s.kind === 'stairs') {
      const px: number[] = [], py: number[] = [];
      s.x.forEach((x, k) => { if (k) { px.push(x); py.push(s.y[k - 1]); } px.push(x); py.push(s.y[k]); });
      series.push({ ...base, x: px, y: py, mode: 'line', dash: DASH[s.dash ?? '-'] });
    } else if (s.kind === 'stem') {
      const px: number[] = [], py: number[] = [];
      s.x.forEach((x, k) => { px.push(x, x, x); py.push(0, s.y[k], 0); });
      series.push({ ...base, x: px, y: py, mode: 'line', width: 1.2 });
      series.push({ name: '', x: s.x, y: s.y, mode: 'points', color, marker: 'circle', size: 3.4 });
    } else if (s.kind === 'scatter' || s.dash === 'none') {
      series.push({ ...base, x: s.x, y: s.y, mode: 'points', marker: MARK[s.marker ?? 'o'] ?? 'open-circle', size: s.x.length > 200 ? 2 : 3.4 });
    } else {
      const m = s.marker ? MARK[s.marker] : undefined;
      const dense = s.x.length > 60;
      series.push({ ...base, x: s.x, y: s.y, mode: m && !dense ? 'both' : 'line', marker: m, dash: DASH[s.dash ?? '-'], size: 3 });
    }
  });
  return {
    w, h, title: ax.title, xLabel: ax.xlabel, yLabel: ax.ylabel, series, font,
    xLog: ax.xlog, yLog: ax.ylog, xMin: ax.xlim?.[0], xMax: ax.xlim?.[1], yMin: ax.ylim?.[0], yMax: ax.ylim?.[1],
    grid: ax.grid, legend: ax.legend && ax.legend.length ? 'auto' : 'none',
  };
}
