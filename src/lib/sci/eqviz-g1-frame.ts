// Small canvas helpers shared by the batch G builder 1 tools (branching processes, quadratic forms, Gaussian integers).
import { niceTicks, tickLabel, OKABE_ITO } from './plot';
import type { Palette } from '../report';

export type Frame = { X: (x: number) => number; Y: (y: number) => number; x0: number; y0: number; pw: number; ph: number };
export const seriesColours = (pal: Palette): string[] => pal.red ? ['#a30000', '#c00000', '#7a0000', '#a30000'] : pal.bg === '#ffffff' ? [OKABE_ITO[0], OKABE_ITO[1], OKABE_ITO[2], OKABE_ITO[3]] : ['#56B4E9', '#E69F00', '#009E73', '#CC79A7'];

/** Axes with ticks. ya/yb are the visible y values (for logy, positive numbers). */
export function frame(ctx: CanvasRenderingContext2D, w: number, h: number, pal: Palette, o: { xa: number; xb: number; ya: number; yb: number; logy?: boolean; xlabel?: string; ylabel?: string; left?: number; bottom?: number; top?: number; right?: number }): Frame {
  const L = o.left ?? 44, B = o.bottom ?? 32, T = o.top ?? 10, Rm = o.right ?? 12;
  const pw = w - L - Rm, ph = h - T - B;
  const ly = (v: number) => Math.log10(Math.max(v, 1e-300));
  const X = (x: number) => L + ((x - o.xa) / (o.xb - o.xa)) * pw;
  const Y = o.logy ? (y: number) => T + ph - ((ly(y) - ly(o.ya)) / (ly(o.yb) - ly(o.ya))) * ph : (y: number) => T + ph - ((y - o.ya) / (o.yb - o.ya)) * ph;
  ctx.font = '11.5px system-ui, sans-serif'; ctx.lineWidth = 1;
  const xt = niceTicks(o.xa, o.xb, Math.max(3, Math.round(pw / 70))), xs = xt.length > 1 ? xt[1] - xt[0] : 1;
  let yt: number[]; let ys = 1;
  if (o.logy) { yt = []; for (let e = Math.ceil(ly(o.ya) - 1e-9); e <= Math.floor(ly(o.yb) + 1e-9); e++) yt.push(10 ** e); }
  else { yt = niceTicks(o.ya, o.yb, Math.max(3, Math.round(ph / 45))); ys = yt.length > 1 ? yt[1] - yt[0] : 1; }
  ctx.strokeStyle = pal.grid; ctx.beginPath();
  for (const v of xt) { ctx.moveTo(X(v), T); ctx.lineTo(X(v), T + ph); }
  for (const v of yt) { ctx.moveTo(L, Y(v)); ctx.lineTo(L + pw, Y(v)); }
  ctx.stroke();
  ctx.strokeStyle = pal.muted; ctx.strokeRect(L, T, pw, ph);
  ctx.fillStyle = pal.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (const v of xt) ctx.fillText(tickLabel(v, xs), X(v), T + ph + 4);
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (const v of yt) ctx.fillText(tickLabel(v, ys, !!o.logy), L - 5, Y(v));
  if (o.xlabel) { ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillStyle = pal.ink; ctx.fillText(o.xlabel, L + pw / 2, h - 1); }
  if (o.ylabel) { ctx.save(); ctx.translate(10, T + ph / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = pal.ink; ctx.fillText(o.ylabel, 0, -4); ctx.restore(); }
  return { X, Y, x0: L, y0: T, pw, ph };
}

/** Measure a canvas's box so a Figure can be drawn at its real width. */
export const boxWidth = (c: HTMLElement, min = 260, max = 760) => Math.max(min, Math.min(max, Math.round(c.parentElement?.clientWidth || c.clientWidth || 600)));

export function copyText(btn: HTMLButtonElement, text: string) {
  navigator.clipboard.writeText(text).then(() => { btn.textContent = 'Copied'; }, () => { btn.textContent = 'Select the text'; });
  setTimeout(() => { btn.textContent = 'Copy result'; }, 1500);
}
