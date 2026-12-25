// Triangle plot of Fisher error ellipses for the Fisher forecast tool.
import type { Figure, Palette } from '../report';
import { OKABE_ITO } from './plot.ts';
import { ellipse, type Mat } from './fisher-forecast.ts';
import { sig } from './num.ts';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
export type Layer = { name: string; cov: Mat };
/** Triangle plot: a Gaussian curve on the diagonal and 1 and 2 sigma ellipses for each pair. layers[0] is drawn first (largest). */
export function trianglePlot(names: string[], theta: number[], layers: Layer[]): Figure {
  const nd = names.length, cell = nd <= 2 ? 220 : nd <= 4 ? 150 : 110, left = 58, bottom = 46, top = 26, right = 14;
  const w = left + right + cell * nd, h = top + bottom + cell * nd + (layers.length > 1 ? 22 : 0);
  return { w, h, alt: 'Triangle plot: one-dimensional Gaussian curves on the diagonal and one and two sigma error ellipses for every pair of parameters', draw: (ctx, W, H, pal: Palette) => {
    const cols = pal.red ? ['#a30000', '#7a0000', '#c00000'] : pal.bg === '#ffffff' ? OKABE_ITO : ['#56B4E9', '#E69F00', '#5fd3a8'];
    const rng = names.map((_, k) => { const s = Math.max(...layers.map((l) => Math.sqrt(l.cov[k][k]))); return [theta[k] - 3 * s, theta[k] + 3 * s] as [number, number]; });
    ctx.font = `11px ${FONT}`;
    for (let r = 0; r < nd; r++) for (let c = 0; c <= r; c++) {
      const x0 = left + c * cell, y0 = top + r * cell, X = (v: number) => x0 + 3 + ((v - rng[c][0]) / (rng[c][1] - rng[c][0])) * (cell - 6), Y = (v: number) => y0 + cell - 3 - ((v - rng[r][0]) / (rng[r][1] - rng[r][0])) * (cell - 6);
      ctx.strokeStyle = pal.line; ctx.lineWidth = 1; ctx.setLineDash([]); ctx.strokeRect(x0, y0, cell, cell);
      if (r === c) {
        layers.forEach((l, li) => {
          const s = Math.sqrt(l.cov[c][c]); ctx.beginPath(); ctx.strokeStyle = cols[li % cols.length]; ctx.lineWidth = 1.8;
          for (let i = 0; i <= 80; i++) { const v = rng[c][0] + ((rng[c][1] - rng[c][0]) * i) / 80, g = Math.exp(-0.5 * ((v - theta[c]) / s) ** 2), px = X(v), py = y0 + cell - 6 - g * (cell - 14); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
          ctx.stroke();
        });
      } else {
        layers.forEach((l, li) => {
          for (const n of [2, 1]) {
            const e = ellipse(l.cov, c, r, n); ctx.beginPath();
            for (let i = 0; i <= 90; i++) { const t = (2 * Math.PI * i) / 90, u = e.a * Math.cos(t), v = e.b * Math.sin(t), dx = u * Math.cos(e.angle) - v * Math.sin(e.angle), dy = u * Math.sin(e.angle) + v * Math.cos(e.angle); const px = X(theta[c] + dx), py = Y(theta[r] + dy); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
            ctx.closePath(); ctx.globalAlpha = n === 2 ? 0.18 : 0.38; ctx.fillStyle = cols[li % cols.length]; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = cols[li % cols.length]; ctx.lineWidth = 1.2; ctx.stroke();
          }
        });
        ctx.fillStyle = pal.ink; ctx.beginPath(); ctx.arc(X(theta[c]), Y(theta[r]), 2.2, 0, 7); ctx.fill();
      }
      if (r === nd - 1) { ctx.fillStyle = pal.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(names[c], x0 + cell / 2, y0 + cell + 20); ctx.fillStyle = pal.muted; ctx.font = `10px ${FONT}`; ctx.fillText(sig(rng[c][0], 3), x0 + 16, y0 + cell + 4); ctx.fillText(sig(rng[c][1], 3), x0 + cell - 16, y0 + cell + 4); ctx.font = `11px ${FONT}`; }
      if (c === 0 && r > 0) { ctx.fillStyle = pal.ink; ctx.save(); ctx.translate(left - 40, y0 + cell / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(names[r], 0, 0); ctx.restore(); ctx.fillStyle = pal.muted; ctx.font = `10px ${FONT}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(sig(rng[r][0], 3), left - 4, y0 + cell - 8); ctx.fillText(sig(rng[r][1], 3), left - 4, y0 + 8); ctx.font = `11px ${FONT}`; }
    }
    if (layers.length > 1) { ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; let x = left; layers.forEach((l, li) => { ctx.fillStyle = cols[li % cols.length]; ctx.fillRect(x, H - 12, 14, 4); ctx.fillStyle = pal.ink; ctx.fillText(l.name, x + 18, H - 10); x += 28 + ctx.measureText(l.name).width; }); }
    ctx.fillStyle = pal.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('Ellipses: 68.3 % and 95.4 % regions', left, 6);
  } };
}
