// px, pt, pc, em, rem, %, inches, mm, cm. Plain TypeScript, no DOM.
// pt = 1/72 in, pc = 12 pt, 1 in = 25.4 mm (CSS Values: 1px = 1/96 in at the CSS reference density).
// DPI sets how many px make an inch (96 for CSS; 72 for print design apps; 300 for print files).
export const UNITS = ['px', 'pt', 'pc', 'em', 'rem', '%', 'in', 'mm', 'cm'] as const;
export type Unit = (typeof UNITS)[number];
export type Opt = { dpi: number; root: number; parent: number };
export const DEFAULTS: Opt = { dpi: 96, root: 16, parent: 16 };

// Everything goes through px.
export function toPx(v: number, u: Unit, o: Opt): number {
  switch (u) {
    case 'px': return v;
    case 'pt': return (v / 72) * o.dpi;
    case 'pc': return (v / 6) * o.dpi;
    case 'em': return v * o.parent;
    case 'rem': return v * o.root;
    case '%': return (v / 100) * o.parent;
    case 'in': return v * o.dpi;
    case 'mm': return (v / 25.4) * o.dpi;
    case 'cm': return (v / 2.54) * o.dpi;
  }
}
export function fromPx(px: number, u: Unit, o: Opt): number {
  switch (u) {
    case 'px': return px;
    case 'pt': return (px / o.dpi) * 72;
    case 'pc': return (px / o.dpi) * 6;
    case 'em': return px / o.parent;
    case 'rem': return px / o.root;
    case '%': return (px / o.parent) * 100;
    case 'in': return px / o.dpi;
    case 'mm': return (px / o.dpi) * 25.4;
    case 'cm': return (px / o.dpi) * 2.54;
  }
}
export type Conv = { ok: true; values: Record<Unit, number> } | { ok: false; msg: string };
export function convert(v: number, from: Unit, o: Opt): Conv {
  if (!isFinite(v)) return { ok: false, msg: 'Type a number to convert.' };
  if (!(o.dpi > 0) || !(o.root > 0) || !(o.parent > 0)) return { ok: false, msg: 'DPI and the font sizes must be more than 0.' };
  if (Math.abs(v) > 1e9) return { ok: false, msg: 'That number is too big to be a real size.' };
  const px = toPx(v, from, o);
  const values = {} as Record<Unit, number>;
  for (const u of UNITS) values[u] = fromPx(px, u, o);
  return { ok: true, values };
}
export const COMMON_PX = [10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 64];
// Trim to at most 4 decimals without trailing zeros.
export const trim = (x: number) => String(Math.round(x * 10000) / 10000);
