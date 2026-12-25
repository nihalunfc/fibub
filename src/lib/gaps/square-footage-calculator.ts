// Square footage (#T1423). Areas of shapes in any length unit; output in several area units.
export const LEN: Record<string, { label: string; m: number }> = {
  ft: { label: 'feet', m: 0.3048 }, in: { label: 'inches', m: 0.0254 }, m: { label: 'metres', m: 1 }, cm: { label: 'centimetres', m: 0.01 }, yd: { label: 'yards', m: 0.9144 },
};
export type Shape = 'rect' | 'l' | 'tri' | 'circle' | 'trap';
export const SHAPES: Record<Shape, { label: string; fields: string[] }> = {
  rect: { label: 'Rectangle or square', fields: ['Length', 'Width'] },
  l: { label: 'L-shape (two rectangles)', fields: ['Length 1', 'Width 1', 'Length 2', 'Width 2'] },
  tri: { label: 'Triangle', fields: ['Base', 'Height'] },
  circle: { label: 'Circle', fields: ['Diameter'] },
  trap: { label: 'Trapezoid', fields: ['Parallel side A', 'Parallel side B', 'Height'] },
};
// India land units: 1 cent = 1/100 acre = 435.6 sq ft; 1 guntha = 1/40 acre = 1089 sq ft (33 ft x 33 ft).
export const SQFT_M2 = 0.09290304, ACRE_M2 = 4046.8564224;
export const AREA_UNITS: Record<string, { label: string; m2: number }> = {
  sqft: { label: 'sq ft', m2: SQFT_M2 }, m2: { label: 'm²', m2: 1 }, sqyd: { label: 'sq yd', m2: 0.83612736 },
  acre: { label: 'acres', m2: ACRE_M2 }, ha: { label: 'hectares', m2: 10000 }, cent: { label: 'cents', m2: ACRE_M2 / 100 }, guntha: { label: 'guntha', m2: ACRE_M2 / 40 },
};
// Area in square metres of one shape; values are in the unit u.
export function shapeArea(shape: Shape, v: number[], unit: string): number {
  const k = LEN[unit].m, [a, b, c, d] = v.map((x) => x * k);
  switch (shape) {
    case 'rect': return a * b;
    case 'l': return a * b + c * d;
    case 'tri': return (a * b) / 2;
    case 'circle': return Math.PI * (a / 2) ** 2;
    case 'trap': return ((a + b) / 2) * c;
  }
}
export interface Row { shape: Shape; unit: string; v: number[]; sign: 1 | -1 }
export function total(rows: Row[]) { return rows.reduce((s, r) => s + r.sign * shapeArea(r.shape, r.v, r.unit), 0); }
export const inUnit = (m2: number, u: string) => m2 / AREA_UNITS[u].m2;
export const cost = (m2: number, priceUnit: string, price: number) => inUnit(m2, priceUnit) * price;
