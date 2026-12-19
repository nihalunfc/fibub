// Maths for Video storyboard (#T2334): which moments to take and how to lay them out in a sheet.
export type Plan = { mode: 'count'; count: number } | { mode: 'every'; seconds: number };
export const MAX_FRAMES = 120;

/** Moments in seconds. 'count' spreads N frames evenly (the middle of each slice); 'every' takes one each X seconds from 0. */
export function frameTimes(duration: number, plan: Plan): number[] {
  if (!(duration > 0)) return [];
  const last = Math.max(0, duration - 0.05), out: number[] = [];
  if (plan.mode === 'count') {
    const n = Math.max(1, Math.min(MAX_FRAMES, Math.round(plan.count)));
    for (let i = 0; i < n; i++) out.push(Math.min(last, (duration * (i + 0.5)) / n));
  } else {
    const step = Math.max(0.1, plan.seconds);
    for (let t = 0; t <= last + 1e-9 && out.length < MAX_FRAMES; t += step) out.push(Math.min(last, t));
  }
  return out;
}
export function stamp(t: number): string {
  const s = Math.floor(t), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}
export type Layout = { cols: number; rows: number; cellW: number; cellH: number; labelH: number; gap: number; pad: number; width: number; height: number };
/** Sheet geometry for n frames of a video with aspect ratio w/h in `cols` columns, cellW px wide. */
export function layout(n: number, cols: number, aspect: number, cellW = 320, labels = true): Layout {
  const c = Math.max(1, Math.min(cols, Math.max(1, n))), rows = Math.ceil(n / c), gap = 12, pad = 20;
  const cellH = Math.max(1, Math.round(cellW / (aspect > 0 ? aspect : 16 / 9))), labelH = labels ? 26 : 0;
  return { cols: c, rows, cellW, cellH, labelH, gap, pad, width: pad * 2 + c * cellW + (c - 1) * gap, height: pad * 2 + rows * (cellH + labelH) + (rows - 1) * gap };
}
export function cellPos(i: number, L: Layout): { x: number; y: number } {
  return { x: L.pad + (i % L.cols) * (L.cellW + L.gap), y: L.pad + Math.floor(i / L.cols) * (L.cellH + L.labelH + L.gap) };
}
