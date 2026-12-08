// Countertop area and slabs. Plain TypeScript, no DOM; all lengths in inches. #T2157
export type Shape = 'straight' | 'l' | 'u';
/** Top area in sq in. Lengths are outside lengths along each run; depth includes the overhang. Corners are counted once. */
export function area(shape: Shape, a: number, b: number, c: number, depth: number) {
  if (shape === 'straight') return a * depth;
  if (shape === 'l') return a * depth + Math.max(0, b - depth) * depth;
  return b * depth + Math.max(0, a - depth) * depth + Math.max(0, c - depth) * depth; // u: a and c are the legs, b the back run
}
export const runLength = (areaSqIn: number, depth: number) => areaSqIn / depth;
export function countertop(o: { shape: Shape; a: number; b: number; c: number; depth: number; splashH: number; cutouts: number[]; wastePct: number; slabL: number; slabW: number; usable: number; price: number }) {
  const top = area(o.shape, o.a, o.b, o.c, o.depth), splash = o.splashH * runLength(top, o.depth);
  const cut = o.cutouts.reduce((s, x) => s + x, 0), gross = top + splash;
  const net = gross - cut, order = gross * (1 + o.wastePct / 100);
  const slabArea = o.slabL * o.slabW * (o.usable / 100);
  const sf = (x: number) => x / 144;
  return { top: sf(top), splash: sf(splash), cut: sf(cut), gross: sf(gross), net: sf(net), order: sf(order), slabs: slabArea > 0 ? Math.ceil(order / slabArea - 1e-9) : NaN, cost: sf(gross) * o.price, costOrder: sf(order) * o.price };
}
