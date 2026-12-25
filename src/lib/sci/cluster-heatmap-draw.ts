// Draws a heatmap with optional dendrograms, group strips, cell text and a colour legend through the shared
// Painter (canvas on the page, SVG for download, canvas again for PNG at 300 dpi). Used by cluster-heatmap and correlation-matrix.
import type { Painter } from './plot.ts';

export type Seg = { x: number; y1: number; y2: number; h1: number; h2: number };
export type HeatSpec = {
  rows: string[]; cols: string[]; values: number[][];
  fill: (v: number, i: number, j: number) => string;
  text?: (i: number, j: number) => string; ink?: (fill: string) => string;
  rowDend?: Seg[]; colDend?: Seg[]; rowGroups?: number[]; colGroups?: number[];
  legend?: { lo: number; hi: number; label: string; color: (v: number) => string; ticks?: number[] };
  title?: string; width?: number; font?: number; ink0?: string; muted?: string; bg?: string | null;
  colTitle?: string; rowTitle?: string; squareCells?: boolean;
};
export type Dims = { w: number; h: number; x0: number; y0: number; cw: number; ch: number; dendW: number; dendH: number; showRowLab: boolean; showColLab: boolean; fs: number; legendY: number; rotCols: boolean };
export const GROUP_COLORS = ['#0072B2', '#D55E00', '#009E73', '#CC79A7', '#E69F00', '#56B4E9', '#999999', '#F0E442', '#44AA99', '#882255', '#117733', '#332288'];

export function layoutHeat(s: HeatSpec, measure: (t: string, size: number) => number): Dims {
  const fs = s.font ?? 11, W = s.width ?? 760, nr = s.rows.length, nc = s.cols.length;
  const pad = 14, titleH = s.title ? fs + 14 : 0;
  const dendW = s.rowDend ? Math.min(110, W * 0.15) : 0, dendH = s.colDend ? 70 : 0;
  const groupW = s.rowGroups ? 10 : 0, groupH = s.colGroups ? 10 : 0;
  const maxRow = Math.max(0, ...s.rows.map((r) => measure(r, fs))), maxCol = Math.max(0, ...s.cols.map((c) => measure(c, fs)));
  // approximate cell size, then decide whether labels fit
  const avail0 = W - pad * 2 - dendW - groupW;
  let cw = (avail0 - Math.min(maxRow, W * 0.28) - 8) / nc;
  const showRowLab = true;
  const rowLabW = showRowLab ? Math.min(maxRow, W * 0.28) + 6 : 0;
  cw = (avail0 - rowLabW) / nc;
  const showColLab = cw >= fs * 0.9 || nc <= 40;
  const rotCols = showColLab && (maxCol > cw - 2 || cw < fs * 2.2);
  const colLabH = showColLab ? (rotCols ? maxCol + 8 : fs + 8) : 0;
  let ch = s.squareCells ? cw : Math.max(2, Math.min(nr > 60 ? 6 : 22, (nr <= 40 ? 30 : 8)));
  if (s.squareCells) ch = cw;
  const showRow = ch >= fs * 0.8;
  const x0 = pad + dendW + 0, y0 = pad + titleH + dendH + groupH + (s.colTitle ? fs + 4 : 0);
  const gridW = cw * nc, gridH = ch * nr;
  const legendH = s.legend ? 52 : 0;
  const h = y0 + gridH + colLabH + 16 + legendH + pad;
  // the row labels sit right of the grid
  return { w: Math.round(x0 + groupW + gridW + (showRow ? rowLabW : 6) + pad), h: Math.round(h), x0, y0, cw, ch, dendW, dendH, showRowLab: showRow, showColLab, fs, legendY: y0 + gridH + colLabH + 16, rotCols };
}

export function drawHeat(P: Painter, s: HeatSpec, d: Dims) {
  const ink = s.ink0 ?? '#000000', muted = s.muted ?? '#555555', fs = d.fs, nr = s.rows.length, nc = s.cols.length;
  if (s.bg) P.poly([[0, 0], [d.w, 0], [d.w, d.h], [0, d.h]], s.bg, null);
  if (s.title) P.text(d.w / 2, 10, s.title, fs + 2, ink, 'middle', 'top', 0, true);
  const groupW = s.rowGroups ? 10 : 0, gx = d.x0, x1 = d.x0 + groupW; // grid starts right of the row group strip
  // cells
  for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) {
    const v = s.values[i][j], f = s.fill(v, i, j);
    const x = x1 + j * d.cw, y = d.y0 + i * d.ch;
    P.poly([[x, y], [x + d.cw, y], [x + d.cw, y + d.ch], [x, y + d.ch]], f, null);
    const t = s.text?.(i, j);
    if (t && d.cw >= 26 && d.ch >= fs + 2) P.text(x + d.cw / 2, y + d.ch / 2, t, Math.min(fs, d.cw / 3.2), (s.ink ?? (() => ink))(f), 'middle', 'middle');
  }
  // frame
  const gw = d.cw * nc, gh = d.ch * nr;
  P.line([[x1, d.y0], [x1 + gw, d.y0], [x1 + gw, d.y0 + gh], [x1, d.y0 + gh], [x1, d.y0]], muted, 0.6);
  // row and column labels
  if (d.showRowLab) s.rows.forEach((r, i) => P.text(x1 + gw + 5, d.y0 + (i + 0.5) * d.ch, r, fs, ink, 'start', 'middle'));
  if (d.showColLab) s.cols.forEach((c, j) => {
    const cx = x1 + (j + 0.5) * d.cw;
    if (d.rotCols) P.text(cx, d.y0 + gh + 5, c, fs, ink, 'end', 'middle', -90 + 0, false);
    else P.text(cx, d.y0 + gh + 5, c, fs, ink, 'middle', 'top');
  });
  if (s.colTitle) P.text(x1 + gw / 2, d.y0 - (s.colGroups ? 12 : 0) - (d.dendH ? d.dendH + 2 : 0) - fs - 2, s.colTitle, fs, muted, 'middle', 'top');
  // group strips
  if (s.rowGroups) s.rowGroups.forEach((g, i) => P.poly([[gx, d.y0 + i * d.ch], [gx + 8, d.y0 + i * d.ch], [gx + 8, d.y0 + (i + 1) * d.ch], [gx, d.y0 + (i + 1) * d.ch]], GROUP_COLORS[(g - 1) % GROUP_COLORS.length], null));
  if (s.colGroups) s.colGroups.forEach((g, j) => P.poly([[x1 + j * d.cw, d.y0 - 10], [x1 + (j + 1) * d.cw, d.y0 - 10], [x1 + (j + 1) * d.cw, d.y0 - 2], [x1 + j * d.cw, d.y0 - 2]], GROUP_COLORS[(g - 1) % GROUP_COLORS.length], null));
  // dendrograms
  if (s.rowDend && s.rowDend.length) {
    const maxH = Math.max(...s.rowDend.map((g) => g.x)) || 1, left = d.x0 - d.dendW, xs = (h: number) => d.x0 - 4 - (h / maxH) * (d.dendW - 6);
    const ys = (p: number) => d.y0 + (p + 0.5) * d.ch;
    void left;
    for (const g of s.rowDend) { P.line([[xs(g.h1), ys(g.y1)], [xs(g.x), ys(g.y1)], [xs(g.x), ys(g.y2)], [xs(g.h2), ys(g.y2)]], ink, 0.9); }
  }
  if (s.colDend && s.colDend.length) {
    const maxH = Math.max(...s.colDend.map((g) => g.x)) || 1, base = d.y0 - 4 - (s.colGroups ? 8 : 0);
    const ys = (h: number) => base - (h / maxH) * (d.dendH - 8), xs = (p: number) => x1 + (p + 0.5) * d.cw;
    for (const g of s.colDend) { P.line([[xs(g.y1), ys(g.h1)], [xs(g.y1), ys(g.x)], [xs(g.y2), ys(g.x)], [xs(g.y2), ys(g.h2)]], ink, 0.9); }
  }
  // legend
  if (s.legend) {
    const L = s.legend, lw = Math.min(220, d.w - 40), lx = Math.max(14, x1 + gw / 2 - lw / 2), ly = d.legendY, steps = 48;
    for (let k = 0; k < steps; k++) { const v = L.lo + ((L.hi - L.lo) * (k + 0.5)) / steps; P.poly([[lx + (lw * k) / steps, ly], [lx + (lw * (k + 1)) / steps + 0.4, ly], [lx + (lw * (k + 1)) / steps + 0.4, ly + 12], [lx + (lw * k) / steps, ly + 12]], L.color(v), null); }
    P.line([[lx, ly], [lx + lw, ly], [lx + lw, ly + 12], [lx, ly + 12], [lx, ly]], muted, 0.6);
    const ticks = L.ticks ?? [L.lo, (L.lo + L.hi) / 2, L.hi];
    for (const t of ticks) { const tx = lx + ((t - L.lo) / (L.hi - L.lo || 1)) * lw; P.line([[tx, ly + 12], [tx, ly + 16]], muted, 0.8); P.text(tx, ly + 17, String(+t.toPrecision(3)), fs - 1, ink, 'middle', 'top'); }
    P.text(lx + lw / 2, ly + 17 + fs + 1, L.label, fs - 1, muted, 'middle', 'top');
  }
}
