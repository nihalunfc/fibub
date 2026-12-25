// Pictures for the MCMC fitter: trace plots, corner plot and the data with its posterior band. Each returns a Figure
// (the shape report.ts and paint() use), so the same drawing goes to the page, to PNG, PDF and Word.
import type { Figure, Palette } from '../report';
import { drawChart, canvasPainter, niceTicks, OKABE_ITO } from './plot.ts';
import { hist1d, hist2d, smooth2d, levelForMass, contourSegments, summarise, type Chain } from './mcmc-fitter.ts';
import { sig } from './num.ts';

const series = (pal: Palette) => (pal.red ? ['#a30000', '#7a0000', '#c00000'] : pal.bg === '#ffffff' ? OKABE_ITO : ['#56B4E9', '#E69F00', '#5fd3a8', '#e59ac4']);
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export function traceFigure(c: Chain, names: string[], burn: number): Figure {
  const rows = names.length, h = 70 * rows + 34, w = 520;
  return { w, h, alt: 'Trace plots: each parameter against step for a sample of walkers', draw: (ctx, W, H, pal) => {
    const col = series(pal), nshow = Math.min(c.nwalkers, 10), left = 56, right = 10, top = 8, rh = (H - 34 - top) / rows;
    ctx.font = `12px ${FONT}`;
    for (let k = 0; k < c.ndim; k++) {
      const y0 = top + k * rh, y1 = y0 + rh - 8;
      let lo = Infinity, hi = -Infinity;
      for (let t = 0; t < c.nsteps; t++) for (let wk = 0; wk < c.nwalkers; wk++) { const v = c.samples[(t * c.nwalkers + wk) * c.ndim + k]; if (v < lo) lo = v; if (v > hi) hi = v; }
      if (!(hi > lo)) { hi = lo + 1; }
      const X = (t: number) => left + ((W - left - right) * t) / Math.max(1, c.nsteps - 1), Y = (v: number) => y1 - ((v - lo) / (hi - lo)) * (y1 - y0);
      ctx.strokeStyle = pal.line; ctx.lineWidth = 1; ctx.setLineDash([]); ctx.strokeRect(left, y0, W - left - right, y1 - y0);
      const stride = Math.max(1, Math.floor(c.nsteps / 400));
      for (let wk = 0; wk < nshow; wk++) {
        ctx.beginPath(); ctx.strokeStyle = col[wk % col.length]; ctx.globalAlpha = 0.55; ctx.lineWidth = 0.8;
        for (let t = 0; t < c.nsteps; t += stride) { const v = c.samples[(t * c.nwalkers + Math.floor((wk * c.nwalkers) / nshow)) * c.ndim + k]; t === 0 ? ctx.moveTo(X(t), Y(v)) : ctx.lineTo(X(t), Y(v)); }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (burn > 0 && burn < c.nsteps) { ctx.strokeStyle = pal.muted; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(X(burn), y0); ctx.lineTo(X(burn), y1); ctx.stroke(); ctx.setLineDash([]); }
      ctx.fillStyle = pal.ink; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(names[k], left - 6, (y0 + y1) / 2);
      ctx.fillStyle = pal.muted; ctx.font = `10px ${FONT}`; ctx.textBaseline = 'top'; ctx.fillText(sig(hi, 3), left - 4, y0 - 1); ctx.textBaseline = 'bottom'; ctx.fillText(sig(lo, 3), left - 4, y1 + 1); ctx.font = `12px ${FONT}`;
    }
    ctx.fillStyle = pal.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(`step (dashed line: end of burn-in, step ${burn})`, (left + W - right) / 2, H - 22);
  } };
}

export function cornerFigure(samples: Float64Array[], names: string[]): Figure {
  const nd = names.length, cell = nd <= 2 ? 200 : nd <= 4 ? 140 : 100, left = 54, bottom = 44, top = 30, right = 12;
  const w = left + right + cell * nd, h = top + bottom + cell * nd;
  return { w, h, alt: 'Corner plot: one-dimensional posterior histograms on the diagonal and two-dimensional histograms with 1 and 2 sigma contours below', draw: (ctx, W, H, pal) => {
    const col = series(pal), sums = names.map((_, k) => summarise(samples, k)), bins = 30;
    const rng = sums.map((s) => { let lo = s.p025, hi = s.p975; const pad = (hi - lo) * 0.35 || Math.abs(lo) * 0.1 || 1; lo -= pad; hi += pad; return [Math.max(lo, s.sorted[0]), Math.min(hi, s.sorted[s.sorted.length - 1])] as [number, number]; });
    for (let i = 0; i < nd; i++) if (!(rng[i][1] > rng[i][0])) rng[i] = [rng[i][0] - 1, rng[i][0] + 1];
    const col_ = (k: number) => Float64Array.from(samples, (s) => s[k]);
    const cols = names.map((_, k) => col_(k));
    ctx.font = `11px ${FONT}`;
    for (let r = 0; r < nd; r++) for (let c = 0; c <= r; c++) {
      const x0 = left + c * cell, y0 = top + r * cell, ix = cell - 6, X = (v: number) => x0 + 3 + ((v - rng[c][0]) / (rng[c][1] - rng[c][0])) * ix;
      ctx.strokeStyle = pal.line; ctx.lineWidth = 1; ctx.setLineDash([]); ctx.strokeRect(x0, y0, cell, cell);
      if (r === c) {
        const hh = hist1d(cols[c], rng[c][0], rng[c][1], bins), m = Math.max(...hh) || 1, bw = ix / bins;
        ctx.beginPath(); ctx.strokeStyle = col[0]; ctx.lineWidth = 1.6;
        hh.forEach((v, b) => { const yy = y0 + cell - 3 - (v / m) * (cell - 10); b === 0 ? ctx.moveTo(x0 + 3, yy) : ctx.lineTo(x0 + 3 + b * bw, yy); ctx.lineTo(x0 + 3 + (b + 1) * bw, yy); });
        ctx.stroke();
        ctx.strokeStyle = pal.muted; ctx.setLineDash([4, 3]); ctx.lineWidth = 1;
        for (const v of [sums[c].lo, sums[c].median, sums[c].hi]) { if (v < rng[c][0] || v > rng[c][1]) continue; ctx.beginPath(); ctx.moveTo(X(v), y0 + 2); ctx.lineTo(X(v), y0 + cell - 2); ctx.stroke(); }
        ctx.setLineDash([]);
        ctx.fillStyle = pal.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.font = `bold 11px ${FONT}`;
        ctx.fillText(`${names[c]} = ${sig(sums[c].median, 3)}`, x0 + cell / 2, y0 - 14); ctx.font = `10.5px ${FONT}`; ctx.fillStyle = pal.muted;
        ctx.fillText(`+${sig(sums[c].plus, 2)} / −${sig(sums[c].minus, 2)}`, x0 + cell / 2, y0 - 2); ctx.font = `11px ${FONT}`;
      } else {
        const hh = smooth2d(hist2d(cols[c], cols[r], rng[c], rng[r], bins), bins, 1), mx = Math.max(...hh) || 1, cw = ix / bins;
        // Shade the density, then the 1 and 2 sigma contours (39.3 % and 86.5 % of the mass, as corner.py).
        ctx.fillStyle = col[0];
        for (let by = 0; by < bins; by++) for (let bx = 0; bx < bins; bx++) { const v = hh[by * bins + bx] / mx; if (v < 0.02) continue; ctx.globalAlpha = Math.min(0.85, v * 0.9); ctx.fillRect(x0 + 3 + bx * cw, y0 + cell - 3 - (by + 1) * cw, cw + 0.5, cw + 0.5); }
        ctx.globalAlpha = 1; ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.1;
        [[levelForMass(hh, 1 - Math.exp(-2)), 0.9], [levelForMass(hh, 1 - Math.exp(-0.5)), 1.5]].forEach(([lev, lw]) => { ctx.lineWidth = lw; ctx.beginPath(); for (const [a, b, c2, d] of contourSegments(hh, bins, lev)) { ctx.moveTo(x0 + 3 + a * cw, y0 + cell - 3 - b * cw); ctx.lineTo(x0 + 3 + c2 * cw, y0 + cell - 3 - d * cw); } ctx.stroke(); });
      }
      ctx.fillStyle = pal.muted; ctx.font = `10px ${FONT}`;
      if (r === nd - 1) { ctx.textAlign = 'center'; ctx.textBaseline = 'top'; const tk = niceTicks(rng[c][0], rng[c][1], cell > 120 ? 3 : 2).filter((v) => v > rng[c][0] && v < rng[c][1]); for (const v of tk) ctx.fillText(sig(v, 3), X(v), y0 + cell + 3); ctx.font = `11px ${FONT}`; ctx.fillStyle = pal.ink; ctx.fillText(names[c], x0 + cell / 2, y0 + cell + 20); }
      if (c === 0 && r > 0) { ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; const tk = niceTicks(rng[r][0], rng[r][1], 3).filter((v) => v > rng[r][0] && v < rng[r][1]); for (const v of tk) ctx.fillText(sig(v, 3), x0 - 4, y0 + cell - 3 - ((v - rng[r][0]) / (rng[r][1] - rng[r][0])) * (cell - 6)); ctx.save(); ctx.translate(x0 - 40, y0 + cell / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.font = `11px ${FONT}`; ctx.fillStyle = pal.ink; ctx.fillText(names[r], 0, 0); ctx.restore(); }
    }
  } };
}

export type Band = { lo1: number[]; hi1: number[]; lo2: number[]; hi2: number[]; med: number[] };
/** Data with error bars, the median model, and the 1 and 2 sigma posterior predictive band. */
export function bandFigure(x: { x: number[]; y: number[]; s?: number[] | null }, xs: number[], band: Band, labels: { x: string; y: string }): Figure {
  const w = 520, h = 320;
  return { w, h, alt: 'Data points with error bars and the posterior predictive band of the fitted model', draw: (ctx, W, H, pal) => {
    const col = series(pal);
    const all = [...x.y, ...band.lo2, ...band.hi2].filter(Number.isFinite);
    const chart = { w: W, h: H, xLabel: labels.x, yLabel: labels.y, legend: 'none' as const, ink: pal.ink, muted: pal.muted, gridColor: pal.grid, bg: null, colors: col,
      yMin: undefined as number | undefined,
      series: [{ name: '', x: xs, y: band.med, mode: 'line' as const, width: 1.6, color: col[1] }, { name: '', x: x.x, y: x.y, yErr: x.s ?? undefined, mode: 'points' as const, marker: 'circle' as const, size: 3, color: pal.ink }, { name: '', x: [xs[0], xs[xs.length - 1]], y: [Math.min(...all), Math.max(...all)], mode: 'points' as const, marker: 'none' as const }] };
    const r = drawChart(canvasPainter(ctx), chart);
    const poly = (lo: number[], hi: number[], a: number) => { ctx.save(); ctx.beginPath(); ctx.rect(r.px0, r.py0, r.px1 - r.px0, r.py1 - r.py0); ctx.clip(); ctx.beginPath(); xs.forEach((xv, i) => (i ? ctx.lineTo(r.X(xv), r.Y(hi[i])) : ctx.moveTo(r.X(xv), r.Y(hi[i])))); for (let i = xs.length - 1; i >= 0; i--) ctx.lineTo(r.X(xs[i]), r.Y(lo[i])); ctx.closePath(); ctx.globalAlpha = a; ctx.fillStyle = col[1]; ctx.fill(); ctx.restore(); };
    poly(band.lo2, band.hi2, 0.18); poly(band.lo1, band.hi1, 0.3);
  } };
}
