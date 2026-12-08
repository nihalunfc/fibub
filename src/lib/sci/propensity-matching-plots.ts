// Love plot and overlap histograms for the propensity matching tool, drawn on a canvas through the shared painter.
import { canvasPainter, niceTicks } from './plot';
import type { Figure } from '../report';
import { histogram, type BalanceRow } from './propensity-matching';

/** Standardised mean differences before and after (and after weighting), one row per covariate, with the 0.1 guide lines. */
export function loveFigure(rows: BalanceRow[], weighted: boolean): Figure {
  const rowH = 26, top = 34, bottom = 46, w = 640, h = top + bottom + rows.length * rowH;
  return {
    w, h, alt: 'Love plot: standardised mean differences for each covariate before and after matching',
    draw(ctx, W, H, pal) {
      const P = canvasPainter(ctx);
      const label = Math.min(220, Math.max(...rows.map((r) => P.measure(r.name, 12))) + 14);
      const all = rows.flatMap((r) => [r.smd, r.smd2, ...(weighted && r.smd3 !== undefined ? [r.smd3] : [])]).filter(Number.isFinite);
      const m = Math.max(0.3, Math.ceil(Math.max(...all.map(Math.abs)) * 10) / 10);
      const x0 = label + 10, x1 = W - 16, X = (v: number) => x0 + ((v + m) / (2 * m)) * (x1 - x0);
      for (const t of niceTicks(-m, m, 6)) { if (t < -m - 1e-9 || t > m + 1e-9) continue; P.line([[X(t), top - 6], [X(t), H - bottom + 4]], t === 0 ? pal.muted : pal.grid, 1); P.text(X(t), H - bottom + 8, String(+t.toFixed(2)), 11, pal.muted, 'middle'); }
      for (const g of [-0.1, 0.1]) P.line([[X(g), top - 6], [X(g), H - bottom + 4]], pal.warn, 1, [4, 3]);
      P.text((x0 + x1) / 2, H - bottom + 24, 'Standardised mean difference (treated minus control)', 12, pal.ink, 'middle');
      rows.forEach((r, i) => {
        const y = top + i * rowH + rowH / 2;
        P.line([[x0, y], [x1, y]], pal.grid, 1);
        P.text(label, y, r.name, 12, pal.ink, 'end', 'middle');
        const dot = (v: number, fill: string | null, stroke: string) => { if (Number.isFinite(v)) P.circle(X(Math.max(-m, Math.min(m, v))), y, 4.5, fill, stroke, 1.8); };
        dot(r.smd, null, pal.accent2); dot(r.smd2, pal.accent, pal.accent);
        if (weighted && r.smd3 !== undefined) dot(r.smd3, pal.good, pal.good);
      });
      let lx = x0; const ly = 12;
      for (const [txt, fill, stroke] of [['Before', null, pal.accent2], ['After matching', pal.accent, pal.accent], ...(weighted ? [['After weighting', pal.good, pal.good]] : [])] as [string, string | null, string][]) {
        P.circle(lx + 5, ly, 4.5, fill, stroke, 1.8); P.text(lx + 14, ly, txt, 12, pal.ink, 'start', 'middle'); lx += 24 + P.measure(txt, 12);
      }
      P.text(x1, ly, 'Dashed: ±0.1', 11, pal.warn, 'end', 'middle');
    },
  };
}

/** Propensity score histograms for treated and control rows: before matching, and the matched sample (control counts use match weights). */
export function overlapFigure(ps: number[], treat: number[], matchW: number[]): Figure {
  const W0 = 640, H0 = 520, bins = 20;
  const sets = [
    { title: 'Before matching: all rows', w: ps.map(() => 1) },
    { title: 'After matching: matched rows (controls weighted)', w: matchW },
  ];
  return {
    w: W0, h: H0, alt: 'Propensity score histograms for treated and control rows, before and after matching',
    draw(ctx, W, H, pal) {
      const P = canvasPainter(ctx);
      const panelH = (H - 40) / 2;
      const hs = sets.map((s) => ({ t: histogram(ps.filter((_, i) => treat[i] === 1), bins, 0, 1, s.w.filter((_, i) => treat[i] === 1)), c: histogram(ps.filter((_, i) => treat[i] === 0), bins, 0, 1, s.w.filter((_, i) => treat[i] === 0)) }));
      const ymax = Math.max(1, ...hs.flatMap((s) => [...s.t, ...s.c]));
      const yt = niceTicks(0, ymax, 4), top = yt[yt.length - 1] >= ymax ? yt[yt.length - 1] : ymax;
      sets.forEach((s, k) => {
        const y0 = 26 + k * (panelH + 14), ph = panelH - 44, x0 = 46, x1 = W - 14, bw = (x1 - x0) / bins;
        P.text(x0, y0 - 18, s.title, 13, pal.ink, 'start', 'top', 0, true);
        for (const t of yt) { const y = y0 + ph - (t / top) * ph; P.line([[x0, y], [x1, y]], pal.grid, 1); P.text(x0 - 6, y, String(+t.toFixed(1)), 11, pal.muted, 'end', 'middle'); }
        const bar = (c: number[], fill: string, line: string) => c.forEach((v, i) => { if (v <= 0) return; const a = x0 + i * bw, y = y0 + ph - (v / top) * ph; P.poly([[a, y0 + ph], [a, y], [a + bw, y], [a + bw, y0 + ph]], fill, line, 1.2); });
        bar(hs[k].c, pal.accent2 + '55', pal.accent2); bar(hs[k].t, pal.accent + '55', pal.accent);
        P.line([[x0, y0 + ph], [x1, y0 + ph]], pal.muted, 1);
        for (let t = 0; t <= 1.0001; t += 0.2) { const x = x0 + t * (x1 - x0); P.text(x, y0 + ph + 4, t.toFixed(1), 11, pal.muted, 'middle'); }
        P.text((x0 + x1) / 2, y0 + ph + 20, 'Propensity score', 12, pal.ink, 'middle');
        if (k === 0) { P.poly([[x1 - 150, y0 + 2], [x1 - 138, y0 + 2], [x1 - 138, y0 + 12], [x1 - 150, y0 + 12]], pal.accent + '55', pal.accent); P.text(x1 - 134, y0 + 7, 'Treated', 12, pal.ink, 'start', 'middle');
          P.poly([[x1 - 80, y0 + 2], [x1 - 68, y0 + 2], [x1 - 68, y0 + 12], [x1 - 80, y0 + 12]], pal.accent2 + '55', pal.accent2); P.text(x1 - 64, y0 + 7, 'Control', 12, pal.ink, 'start', 'middle'); }
      });
    },
  };
}
