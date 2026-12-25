// Volume of common solids and a partly filled horizontal tank. Plain TypeScript, no DOM. #T1873
// Everything is worked out in metres and cubic metres, then shown in other units.
export const UNITS_LEN: Record<string, { name: string; m: number }> = {
  mm: { name: 'millimetres', m: 0.001 }, cm: { name: 'centimetres', m: 0.01 }, m: { name: 'metres', m: 1 },
  in: { name: 'inches', m: 0.0254 }, ft: { name: 'feet', m: 0.3048 }, yd: { name: 'yards', m: 0.9144 },
};
/** Cubic metres in one of each output unit. US gallon = 3.785411784 L, imperial gallon = 4.54609 L (exact definitions). */
export const UNITS_VOL: { id: string; name: string; m3: number }[] = [
  { id: 'm3', name: 'cubic metres (m³)', m3: 1 },
  { id: 'L', name: 'litres', m3: 0.001 },
  { id: 'ft3', name: 'cubic feet (ft³)', m3: 0.3048 ** 3 },
  { id: 'gal', name: 'US gallons', m3: 0.003785411784 },
  { id: 'igal', name: 'imperial gallons', m3: 0.00454609 },
  { id: 'yd3', name: 'cubic yards (yd³)', m3: 0.9144 ** 3 },
  { id: 'in3', name: 'cubic inches (in³)', m3: 0.0254 ** 3 },
];
export type Shape = 'box' | 'cylinder' | 'cone' | 'sphere' | 'pyramid' | 'tank';
export const SHAPES: { id: Shape; name: string; dims: { k: string; label: string }[]; formula: string }[] = [
  { id: 'box', name: 'Box (cuboid)', dims: [{ k: 'a', label: 'Length' }, { k: 'b', label: 'Width' }, { k: 'c', label: 'Height' }], formula: 'length × width × height' },
  { id: 'cylinder', name: 'Cylinder (standing)', dims: [{ k: 'a', label: 'Diameter' }, { k: 'c', label: 'Height' }], formula: 'π × radius² × height' },
  { id: 'cone', name: 'Cone', dims: [{ k: 'a', label: 'Base diameter' }, { k: 'c', label: 'Height' }], formula: '⅓ × π × radius² × height' },
  { id: 'sphere', name: 'Sphere (ball)', dims: [{ k: 'a', label: 'Diameter' }], formula: '4⁄3 × π × radius³' },
  { id: 'pyramid', name: 'Pyramid (rectangular base)', dims: [{ k: 'a', label: 'Base length' }, { k: 'b', label: 'Base width' }, { k: 'c', label: 'Height' }], formula: '⅓ × length × width × height' },
  { id: 'tank', name: 'Tank lying on its side', dims: [{ k: 'a', label: 'Diameter' }, { k: 'b', label: 'Length' }, { k: 'c', label: 'Liquid depth' }], formula: 'length × circle-segment area' },
];
/** Area of the part of a circle (radius r) below a liquid of depth h measured from the bottom. */
export function segmentArea(r: number, h: number): number {
  if (h <= 0) return 0;
  if (h >= 2 * r) return Math.PI * r * r;
  return r * r * Math.acos((r - h) / r) - (r - h) * Math.sqrt(2 * r * h - h * h);
}
export interface Vol { total: number; filled?: number; pct?: number; steps: string }
/** Dimensions are in metres: a, b, c as in SHAPES. Returns null when a needed size is zero, negative or not a number. */
export function volume(shape: Shape, a: number, b: number, c: number): Vol | null {
  const ok = (...v: number[]) => v.every((x) => Number.isFinite(x) && x > 0);
  switch (shape) {
    case 'box': return ok(a, b, c) ? { total: a * b * c, steps: 'length × width × height' } : null;
    case 'cylinder': return ok(a, c) ? { total: Math.PI * (a / 2) ** 2 * c, steps: 'π × radius² × height' } : null;
    case 'cone': return ok(a, c) ? { total: (Math.PI * (a / 2) ** 2 * c) / 3, steps: '⅓ × π × radius² × height' } : null;
    case 'sphere': return ok(a) ? { total: (4 / 3) * Math.PI * (a / 2) ** 3, steps: '4⁄3 × π × radius³' } : null;
    case 'pyramid': return ok(a, b, c) ? { total: (a * b * c) / 3, steps: '⅓ × base length × base width × height' } : null;
    case 'tank': {
      if (!ok(a, b) || !Number.isFinite(c) || c < 0) return null;
      const r = a / 2, total = Math.PI * r * r * b, h = Math.min(c, a), filled = segmentArea(r, h) * b;
      return { total, filled, pct: (filled / total) * 100, steps: 'length × (r² × arccos((r − d) ÷ r) − (r − d) × √(2rd − d²))' };
    }
  }
}
/** Dip depth (m) that gives a wanted fill fraction 0..1 in a horizontal tank of diameter a, by bisection. */
export function depthForFraction(a: number, f: number): number {
  const full = Math.PI * (a / 2) ** 2; let lo = 0, hi = a;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (segmentArea(a / 2, mid) < f * full) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
