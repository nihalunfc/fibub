// Paver patio maths (plain TypeScript). Metres inside.
export const FT = 0.3048, IN = 0.0254, YD3 = 0.764554858, M3_FT3 = 0.0283168466;
export type Shape = 'rect' | 'circle' | 'tri' | 'ell';
export const PATTERNS: [string, number][] = [['Stack or running bond (straight lines)', 5], ['Basket weave or 45 degree running bond', 10], ['Herringbone', 10], ['Diagonal, curves or circles', 15]];
export function areaPerim(shape: Shape, a: number, b: number, c: number, d: number) {
  if (shape === 'rect') return { area: a * b, perim: 2 * (a + b) };
  if (shape === 'circle') return { area: Math.PI * (a / 2) ** 2, perim: Math.PI * a };
  if (shape === 'tri') { const s = (a + b + c) / 2, q = s * (s - a) * (s - b) * (s - c); return { area: q > 0 ? Math.sqrt(q) : NaN, perim: a + b + c }; }
  // L-shape: bounding rectangle a x b with a notch c x d cut from one corner (same perimeter as the rectangle)
  return { area: a * b - c * d, perim: 2 * (a + b) };
}
export type PaverIn = { area: number; perim: number; pl: number; pw: number; joint: number; waste: number; baseD: number; sandD: number; compact: number; baseDens: number; sandDens: number };
export function pavers(i: PaverIn) {
  const unit = (i.pl + i.joint) * (i.pw + i.joint);
  const exact = i.area / unit;
  const count = Math.ceil((i.area * (1 + i.waste / 100)) / unit - 1e-9);
  const baseM3 = i.area * i.baseD * (1 + i.compact / 100), sandM3 = i.area * i.sandD;
  return { unit, exact, count, baseM3, sandM3, baseT: baseM3 * i.baseDens, sandT: sandM3 * i.sandDens, coverM2: (count * unit) };
}
