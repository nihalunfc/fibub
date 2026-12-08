// Epoxy resin volume and mix maths. Plain TypeScript, no DOM. Dimensions in mm, volumes in ml (1 ml = 1000 mm3 = 1 cm3).
export const MM = { mm: 1, cm: 10, in: 25.4 } as const;
export const FLOZ_ML = 29.5735295625; // US fluid ounce
export const OZ_G = 28.349523125;

export type Shape = 'rect' | 'round' | 'river' | 'custom';

export interface Pour { shape: Shape; a: number; b: number; depth: number; unit: keyof typeof MM; customMl: number; qty: number }

/** Volume of ONE piece in ml, or NaN when an input is missing or not above zero. */
export function pieceMl(p: Pour): number {
  const k = MM[p.unit];
  const ok = (...v: number[]) => v.every((x) => Number.isFinite(x) && x > 0);
  if (p.shape === 'custom') return ok(p.customMl) ? p.customMl : NaN;
  if (p.shape === 'round') return ok(p.a, p.depth) ? (Math.PI * (p.a * k / 2) ** 2 * p.depth * k) / 1000 : NaN;
  return ok(p.a, p.b, p.depth) ? (p.a * k * p.b * k * p.depth * k) / 1000 : NaN; // rect and river (river = length x average width x depth)
}

export interface MixIn { ml: number; wastePct: number; ratioA: number; ratioB: number; by: 'volume' | 'weight'; densA: number; densB: number }
export interface Mix { needMl: number; aMl: number; bMl: number; aG: number; bG: number; totalG: number }

/** Parts A and B for a volume of mixed resin plus a waste allowance. By weight, the ratio is of grams; densities (g/ml) convert it to volumes. */
export function mix(m: MixIn): Mix | null {
  const good = (x: number) => Number.isFinite(x) && x > 0;
  if (!good(m.ml) || !good(m.ratioA) || !good(m.ratioB) || !good(m.densA) || !good(m.densB) || !(m.wastePct >= 0)) return null;
  const needMl = m.ml * (1 + m.wastePct / 100);
  const s = m.ratioA + m.ratioB;
  let fa: number; // share of the volume that is part A
  if (m.by === 'volume') fa = m.ratioA / s;
  else { const va = m.ratioA / m.densA, vb = m.ratioB / m.densB; fa = va / (va + vb); }
  const aMl = needMl * fa, bMl = needMl - aMl;
  const aG = aMl * m.densA, bG = bMl * m.densB;
  return { needMl, aMl, bMl, aG, bG, totalG: aG + bG };
}

/** Number of separate pours when the maker limits how deep one pour may be (same unit as depth). */
export const layers = (depth: number, maxPour: number) => (depth > 0 && maxPour > 0 ? Math.ceil(depth / maxPour - 1e-9) : 1);
