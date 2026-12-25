// Figures for the Wigner function tool: a diverging heat map with colour bar, a ridge-line surface and a bar chart.
// Each returns a Figure for src/lib/report.ts (canvas on the page, PNG/PDF/Word in the reports). Browser only.
import type { Figure, Palette } from '../report';
import { niceTicks } from './plot.ts';

const NEG = [0, 114, 178], POS = [213, 94, 0]; // Okabe-Ito blue and vermillion

function hex(c: string): [number, number, number] {
  const m = c.replace('#', ''); const f = m.length === 3 ? m.split('').map((d) => d + d).join('') : m;
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
}
const mix = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const fmt = (v: number) => (Math.abs(v) < 1e-12 ? '0' : Math.abs(v) >= 0.01 && Math.abs(v) < 1000 ? String(+v.toPrecision(2)) : v.toExponential(0).replace('e+', 'e'));

/** Heat map of a grid (rows = p, columns = x). diverging: colours centred on 0 (blue negative, vermillion positive). */
export function heatFigure(o: { grid: Float64Array; n: number; lo: number; hi: number; title: string; xLabel: string; yLabel: string; diverging: boolean; barLabel: string; alt: string; w?: number; h?: number }): Figure {
  const w = o.w ?? 440, h = o.h ?? 400;
  let amax = 0; for (let i = 0; i < o.grid.length; i++) amax = Math.max(amax, Math.abs(o.grid[i]));
  if (!(amax > 0)) amax = 1;
  return {
    w, h, alt: o.alt,
    draw(ctx, W, H, pal: Palette) {
      const fs = 12, left = 44, top = 26, bar = 14, right = 56, bottom = 40;
      const size = Math.min(W - left - right, H - top - bottom), px = left, py = top;
      ctx.font = `bold ${fs + 1}px system-ui, sans-serif`; ctx.fillStyle = pal.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(o.title, left, 16);
      const zero = hex(pal.bg === '#ffffff' ? '#ffffff' : pal.bg), pos = pal.red ? [163, 0, 0] : POS, neg = pal.red ? [90, 0, 0] : NEG;
      const cv = document.createElement('canvas'); cv.width = o.n; cv.height = o.n;
      const c2 = cv.getContext('2d')!, img = c2.createImageData(o.n, o.n);
      for (let iy = 0; iy < o.n; iy++) for (let ix = 0; ix < o.n; ix++) {
        const v = o.grid[iy * o.n + ix], t = Math.max(-1, Math.min(1, v / amax));
        const col = o.diverging ? mix(zero, t < 0 ? neg : pos, Math.abs(t)) : mix(zero, pos, Math.max(0, t));
        const k = ((o.n - 1 - iy) * o.n + ix) * 4; // p increases upward
        img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 255;
      }
      c2.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, px, py, size, size);
      ctx.strokeStyle = pal.line; ctx.lineWidth = 1; ctx.strokeRect(px + 0.5, py + 0.5, size, size);
      const X = (v: number) => px + ((v - o.lo) / (o.hi - o.lo)) * size, Y = (v: number) => py + size - ((v - o.lo) / (o.hi - o.lo)) * size;
      ctx.font = `${fs}px system-ui, sans-serif`; ctx.fillStyle = pal.muted;
      const ticks = niceTicks(o.lo, o.hi, 5).filter((t) => t >= o.lo - 1e-9 && t <= o.hi + 1e-9);
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (const t of ticks) { ctx.strokeStyle = pal.line; ctx.beginPath(); ctx.moveTo(X(t), py + size); ctx.lineTo(X(t), py + size + 4); ctx.stroke(); ctx.fillText(String(+t.toPrecision(3)), X(t), py + size + 6); }
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (const t of ticks) { ctx.beginPath(); ctx.moveTo(px - 4, Y(t)); ctx.lineTo(px, Y(t)); ctx.stroke(); ctx.fillText(String(+t.toPrecision(3)), px - 6, Y(t)); }
      ctx.fillStyle = pal.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(o.xLabel, px + size / 2, H - 6);
      ctx.save(); ctx.translate(12, py + size / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(o.yLabel, 0, 0); ctx.restore();
      // colour bar
      const bx = px + size + 10, bh = size;
      for (let i = 0; i < bh; i++) {
        const t = 1 - (i / (bh - 1)) * (o.diverging ? 2 : 1);
        const col = o.diverging ? mix(zero, t < 0 ? neg : pos, Math.abs(t)) : mix(zero, pos, Math.max(0, t));
        ctx.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`; ctx.fillRect(bx, py + i, bar, 1.5);
      }
      ctx.strokeStyle = pal.line; ctx.strokeRect(bx + 0.5, py + 0.5, bar, bh);
      ctx.fillStyle = pal.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const labs: [number, number][] = o.diverging ? [[amax, 0], [0, bh / 2], [-amax, bh]] : [[amax, 0], [amax / 2, bh / 2], [0, bh]];
      for (const [v, y] of labs) ctx.fillText(fmt(v), bx + bar + 4, py + Math.min(Math.max(y, 6), bh - 6));
      ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillText(o.barLabel, W - 2, py - 8);
    },
  };
}

/** Ridge-line surface of z(x, p) seen from the front and a little above: rows back to front, each hiding the ones behind. */
export function surfaceFigure(o: { grid: Float64Array; n: number; lo: number; hi: number; title: string; alt: string; rows?: number; w?: number; h?: number }): Figure {
  const w = o.w ?? 440, h = o.h ?? 400;
  let zmax = 0; for (let i = 0; i < o.grid.length; i++) zmax = Math.max(zmax, Math.abs(o.grid[i]));
  if (!(zmax > 0)) zmax = 1;
  return {
    w, h, alt: o.alt,
    draw(ctx, W, H, pal: Palette) {
      const R = o.rows ?? 31, n = o.n, margin = 14, skew = 0.12 * W, depth = 0.22 * H;
      ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillStyle = pal.ink; ctx.textAlign = 'left'; ctx.fillText(o.title, margin, 16);
      const bw = W - 2 * margin - skew, base = H - margin - 4, amp = H - 2 * margin - depth - 30;
      const neg = pal.red ? '#5a0000' : '#0072B2';
      ctx.lineJoin = 'round';
      for (let r = R - 1; r >= 0; r--) { // r = 0 is the front (lowest p)
        const iy = Math.round((r / (R - 1)) * (n - 1)), f = r / (R - 1);
        const ox = margin + skew * f, oy = base - depth * f;
        const X = (ix: number) => ox + (ix / (n - 1)) * bw, Y = (ix: number) => oy - (o.grid[iy * n + ix] / zmax) * amp * 0.5;
        // hide what lies behind
        ctx.beginPath(); ctx.moveTo(X(0), oy + 2); for (let ix = 0; ix < n; ix++) ctx.lineTo(X(ix), Y(ix)); ctx.lineTo(X(n - 1), oy + 2); ctx.closePath();
        ctx.fillStyle = pal.bg; ctx.fill();
        ctx.lineWidth = r === 0 ? 1.4 : 1;
        for (let ix = 1; ix < n; ix++) {
          const v = o.grid[iy * n + ix] + o.grid[iy * n + ix - 1];
          ctx.strokeStyle = v < -1e-9 * zmax ? neg : pal.ink;
          ctx.beginPath(); ctx.moveTo(X(ix - 1), Y(ix - 1)); ctx.lineTo(X(ix), Y(ix)); ctx.stroke();
        }
      }
      ctx.fillStyle = pal.muted; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`x from ${+o.lo.toPrecision(3)} to ${+o.hi.toPrecision(3)} (left to right), p from ${+o.lo.toPrecision(3)} (front) to ${+o.hi.toPrecision(3)} (back)`, W / 2, H - 2);
    },
  };
}

/** Bar chart of probabilities against Fock number (only the first `count` bars). */
export function barsFigure(o: { values: number[]; title: string; xLabel: string; yLabel: string; alt: string; w?: number; h?: number }): Figure {
  const w = o.w ?? 440, h = o.h ?? 260;
  return {
    w, h, alt: o.alt,
    draw(ctx, W, H, pal: Palette) {
      const left = 52, right = 10, top = 28, bottom = 38, pw = W - left - right, ph = H - top - bottom, n = o.values.length;
      ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillStyle = pal.ink; ctx.textAlign = 'left'; ctx.fillText(o.title, 8, 16);
      const vmax = Math.max(...o.values, 1e-12), ticks = niceTicks(0, vmax, 4).filter((t) => t <= vmax * 1.05);
      const top2 = Math.max(vmax, ticks[ticks.length - 1] ?? vmax);
      const Y = (v: number) => top + ph - (v / top2) * ph;
      ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = pal.muted;
      for (const t of ticks) { ctx.strokeStyle = pal.grid; ctx.beginPath(); ctx.moveTo(left, Y(t)); ctx.lineTo(left + pw, Y(t)); ctx.stroke(); ctx.fillText(String(+t.toPrecision(2)), left - 6, Y(t)); }
      const bw = pw / n;
      ctx.fillStyle = pal.red ? '#a30000' : '#0072B2';
      o.values.forEach((v, i) => { ctx.fillRect(left + i * bw + bw * 0.1, Y(v), Math.max(1, bw * 0.8), top + ph - Y(v)); });
      ctx.strokeStyle = pal.line; ctx.beginPath(); ctx.moveTo(left, top + ph + 0.5); ctx.lineTo(left + pw, top + ph + 0.5); ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = pal.muted;
      const every = Math.max(1, Math.ceil(n / Math.max(4, Math.floor(pw / 34))));
      for (let i = 0; i < n; i += every) ctx.fillText(String(i), left + i * bw + bw / 2, top + ph + 4);
      ctx.fillStyle = pal.ink; ctx.textBaseline = 'alphabetic'; ctx.fillText(o.xLabel, left + pw / 2, H - 6);
      ctx.save(); ctx.translate(12, top + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(o.yLabel, 0, 0); ctx.restore();
    },
  };
}
