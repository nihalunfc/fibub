// Pictures for the N-body simulator: the orbit view (used for the animation and for PNG/PDF), energy and angular-momentum
// error, and osculating elements over time.
import type { Figure, Palette } from '../report';
import { chartFigure, OKABE_ITO } from './plot.ts';
import type { Result } from './nbody-simulator.ts';

export type Plane = 'xy' | 'xz' | 'yz';
export type View = { cx: number; cy: number; scale: number };
const AX: Record<Plane, [number, number]> = { xy: [0, 1], xz: [0, 2], yz: [1, 2] };
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const bodyColors = (pal: Palette) => (pal.red ? ['#a30000', '#7a0000', '#c00000'] : pal.bg === '#ffffff' ? OKABE_ITO : ['#56B4E9', '#E69F00', '#5fd3a8', '#e59ac4', '#f0e442', '#9ecae1', '#ffffff', '#d55e00']);

/** A view that fits every live body over the whole run (for big clusters, 95 % of them). */
export function fitView(res: Result, plane: Plane, W: number, H: number): View {
  const [p, q] = AX[plane], xs: number[] = [], ys: number[] = [], n = res.names.length, step = Math.max(1, Math.floor(res.t.length / 60));
  for (let k = 0; k < res.pos.length; k += step) for (let i = 0; i < n; i++) if (res.alive[k][i]) { xs.push(res.pos[k][3 * i + p]); ys.push(res.pos[k][3 * i + q]); }
  if (!xs.length) return { cx: 0, cy: 0, scale: 1 };
  const cut = (a: number[]) => { const s = a.slice().sort((u, v) => u - v), lo = n > 30 ? s[Math.floor(0.025 * (s.length - 1))] : s[0], hi = n > 30 ? s[Math.floor(0.975 * (s.length - 1))] : s[s.length - 1]; return [lo, hi]; };
  const [x0, x1] = cut(xs), [y0, y1] = cut(ys), span = Math.max(x1 - x0, y1 - y0) || 1;
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, scale: (0.86 * Math.min(W, H)) / span };
}

export type DrawOpts = { plane: Plane; trail: number; labels: boolean };
/** Draw the system at (fractional) frame f. Trails cover the last `trail` frames. */
export function drawOrbits(ctx: CanvasRenderingContext2D, W: number, H: number, pal: Palette, res: Result, f: number, v: View, o: DrawOpts) {
  const [p, q] = AX[o.plane], n = res.names.length, k0 = Math.min(res.pos.length - 1, Math.floor(f)), k1 = Math.min(res.pos.length - 1, k0 + 1), u = f - k0;
  const col = bodyColors(pal), big = n > 30;
  const sx = (x: number) => W / 2 + (x - v.cx) * v.scale, sy = (y: number) => H / 2 - (y - v.cy) * v.scale;
  let mmax = 0; for (let i = 0; i < n; i++) mmax = Math.max(mmax, res.pos.length ? 1 : 0);
  // Body sizes follow the square root of mass.
  const m = res.masses ?? new Array(n).fill(1), mm = Math.max(...m, 1e-300);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  ctx.font = `12px ${FONT}`; ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const c = big ? pal.accent : col[i % col.length];
    if (!big && o.trail > 0) {
      ctx.beginPath(); ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.7; let started = false;
      for (let k = Math.max(0, k0 - o.trail); k <= k0; k++) { if (!res.alive[k][i]) { started = false; continue; } const X = sx(res.pos[k][3 * i + p]), Y = sy(res.pos[k][3 * i + q]); if (!started) { ctx.moveTo(X, Y); started = true; } else ctx.lineTo(X, Y); }
      if (res.alive[k0][i] && started) ctx.lineTo(sx(res.pos[k0][3 * i + p] * (1 - u) + res.pos[k1][3 * i + p] * u), sy(res.pos[k0][3 * i + q] * (1 - u) + res.pos[k1][3 * i + q] * u));
      ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
  for (let i = 0; i < n; i++) {
    if (!res.alive[k0][i]) continue;
    const c = big ? pal.accent : col[i % col.length], X = sx(res.pos[k0][3 * i + p] * (1 - u) + res.pos[k1][3 * i + p] * u), Y = sy(res.pos[k0][3 * i + q] * (1 - u) + res.pos[k1][3 * i + q] * u);
    if (X < -20 || Y < -20 || X > W + 20 || Y > H + 20) continue;
    const r = big ? 1.8 : 2.5 + 4.5 * Math.sqrt(m[i] / mm);
    ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    if (o.labels && !big) { ctx.fillStyle = pal.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(res.names[i], X + r + 3, Y); }
  }
  ctx.restore();
  void mmax;
}

export function orbitFigure(res: Result, plane: Plane): Figure {
  const w = 520, h = 420;
  return { w, h, alt: 'Orbits of the bodies with their trails', draw: (ctx, W, H, pal) => {
    const v = fitView(res, plane, W, H); drawOrbits(ctx, W, H, pal, res, res.pos.length - 1, v, { plane, trail: res.pos.length, labels: true });
    ctx.strokeStyle = pal.line; ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  } };
}

export function errorFigure(res: Result): Figure {
  const floor = (a: number[]) => a.map((v) => Math.max(v, 1e-17));
  return chartFigure({ w: 520, h: 300, xLabel: 'time', yLabel: 'relative error (log scale)', yLog: true, legend: 'below', series: [
    { name: 'Energy', x: res.t, y: floor(res.energyErr), mode: 'line' }, { name: 'Angular momentum', x: res.t, y: floor(res.angErr), mode: 'line' },
  ] }, 'Relative error of the total energy and the total angular momentum against time');
}
export function elementFigure(res: Result, what: 'a' | 'e'): Figure | null {
  if (!res.elements.length) return null;
  const series = res.elements.map((el) => {
    const arr = what === 'a' ? el.a : el.e, a0 = el.a.find(Number.isFinite) || 1;
    return { name: `${res.names[el.body]} about ${res.names[el.ref]}`, x: res.t, y: what === 'a' ? arr.map((v) => (Number.isFinite(v) ? v / a0 : NaN)) : arr.map((v) => (Number.isFinite(v) ? v : NaN)), mode: 'line' as const };
  });
  return chartFigure({ w: 520, h: 280, xLabel: 'time', yLabel: what === 'a' ? 'a / a₀' : 'e', legend: series.length > 1 ? 'below' : 'none', series }, what === 'a' ? 'Osculating semi-major axis divided by its starting value' : 'Osculating eccentricity');
}
