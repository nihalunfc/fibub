// Small browser helpers shared by the equation visualisers T1323 to T1326 (canvas sizing, typed formulas).
import { parse, variables, compile, ExprError } from './expr.ts';
import { pagePalette, type Palette } from '../report';

/** Keeps a canvas sharp at its on-screen width (and redraws on resize and when the theme changes). */
export function liveCanvas(cv: HTMLCanvasElement, aspect: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number, pal: Palette) => void) {
  let W = 0, H = 0, raf = 0;
  const paint = () => {
    raf = 0;
    W = Math.max(260, Math.round(cv.clientWidth || cv.parentElement?.clientWidth || 600)); H = Math.round(W * aspect);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.aspectRatio = `${W} / ${H}`;
    const ctx = cv.getContext('2d')!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(ctx, W, H, pagePalette());
  };
  const redraw = () => { if (!raf) raf = requestAnimationFrame(paint); };
  new ResizeObserver(() => { if (Math.round(cv.clientWidth) !== W) redraw(); }).observe(cv);
  new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  return { redraw, size: () => ({ w: W, h: H }) };
}

export type Compiled = { ok: true; f: (v: ArrayLike<number>) => number } | { ok: false; msg: string };
/** Reads a typed formula that may use only `names`. Friendly message, never throws. */
export function readFormula(src: string, names: string[]): Compiled {
  const s = src.trim();
  if (!s) return { ok: false, msg: 'Type a formula first.' };
  try {
    const tree = parse(s);
    const bad = variables(tree).filter((v) => !names.includes(v));
    if (bad.length) return { ok: false, msg: `"${bad[0]}" is not a letter this formula can use. Use ${names.join(', ')}.` };
    return { ok: true, f: compile(tree, names) };
  } catch (e) {
    return { ok: false, msg: e instanceof ExprError ? e.message + '.' : 'That formula could not be read.' };
  }
}

export const num = (s: string) => { const t = s.trim().replace(',', '.').replace(/π/g, 'pi'); if (!t) return NaN; const m = /^([+-]?[\d.]+(?:e[+-]?\d+)?)?\s*\*?\s*(pi)?$/i.exec(t.replace(/\s/g, '')); if (m && (m[1] || m[2])) return (m[1] ? Number(m[1]) : 1) * (m[2] ? Math.PI : 1); return Number(t); };
