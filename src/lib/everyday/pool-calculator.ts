// Pool volume and dosing maths (plain TypeScript). Metres, litres and grams inside.
export const GAL_L = 3.785411784, FT = 0.3048, OZ_G = 28.349523125, FLOZ_ML = 29.5735295625;
export type PoolShape = 'rect' | 'round' | 'oval' | 'kidney';
// Surface area in m2 from the sizes. Kidney is approximated as 0.45 x (width A + width B) x length (a rule of thumb used by pool suppliers; a rough estimate).
export function poolArea(shape: PoolShape, a: number, b: number, c = 0) {
  if (shape === 'rect') return a * b;
  if (shape === 'round') return Math.PI * (a / 2) ** 2;
  if (shape === 'oval') return Math.PI * (a / 2) * (b / 2);
  return 0.45 * (b + c) * a; // kidney: length a, lobe widths b and c
}
// Volume with a shallow and a deep end: average depth = (shallow + deep) / 2.
export const poolLitres = (area: number, shallow: number, deep: number) => area * ((shallow + deep) / 2) * 1000;
// Chlorine: grams of product to raise free chlorine by ppm (mg/L) in litres of water: ppm x litres / 1000 g of pure chlorine, divided by the product strength.
export const PRODUCTS: { id: string; name: string; pct: number; liquid: boolean }[] = [
  { id: 'liquid10', name: 'Liquid chlorine (sodium hypochlorite) 10%', pct: 10, liquid: true },
  { id: 'liquid125', name: 'Liquid chlorine (sodium hypochlorite) 12.5%', pct: 12.5, liquid: true },
  { id: 'cal65', name: 'Calcium hypochlorite 65% (granules)', pct: 65, liquid: false },
  { id: 'dichlor56', name: 'Dichlor 56% (granules)', pct: 56, liquid: false },
  { id: 'trichlor90', name: 'Trichlor 90% (tablets or granules)', pct: 90, liquid: false },
];
export function chlorineDose(litres: number, ppm: number, pct: number, liquid: boolean) {
  const pureG = (ppm * litres) / 1000; // grams of available chlorine
  const productG = pureG / (pct / 100);
  // Liquid chlorine sold by % w/v is taken as about 1 kg per litre of available product strength (10% = 100 g/L); treat percent as g per 100 mL.
  return liquid ? { ml: (pureG / (pct * 10)) * 1000, g: 0 } : { ml: 0, g: productG };
}

// Total alkalinity: sodium bicarbonate raises it by 1 ppm (as CaCO3) per 1.68 mg/L (84 / 50, from the formula masses): 16.8 g per 1,000 L per 10 ppm.
export const bicarbG = (litres: number, ppmUp: number) => (ppmUp * 1.68 * litres) / 1000;
// pH steps: grams of product from a label dose (per 10,000 US gal) for each 0.2 pH step. Doses vary by product and by your alkalinity; this is only a starting point.
export const phSteps = (deltaPh: number) => Math.ceil(Math.abs(deltaPh) / 0.2 - 1e-9);
