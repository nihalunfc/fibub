// Aquarium maths (plain TypeScript). Centimetres, litres and kilograms inside.
export const GAL_L = 3.785411784, IN_CM = 2.54, LB_KG = 0.45359237;
export type TankShape = 'rect' | 'bow' | 'cyl';
// Footprint in cm2. Bow-front: length x end depth plus a parabolic bulge (2/3 x length x extra depth), an approximation.
export function footprint(shape: TankShape, a: number, b: number, bulge = 0) {
  if (shape === 'rect') return a * b;
  if (shape === 'bow') return a * b + (2 / 3) * a * bulge;
  return Math.PI * (a / 2) ** 2;
}
export const SUBSTRATE_DISPLACES = 0.6; // share of the substrate's bulk that pushes water out (the rest is pore space filled with water)
export const SUBSTRATE_KG_L = 1.6; // bulk density of wet gravel or sand, rough
export function aquarium(o: { foot: number; height: number; gap: number; subDepth: number; decorPct: number }) {
  const waterH = Math.max(0, o.height - o.gap);
  const gross = (o.foot * o.height) / 1000, atWaterline = (o.foot * waterH) / 1000;
  const sub = (o.foot * o.subDepth) / 1000, displaced = sub * SUBSTRATE_DISPLACES;
  const decor = atWaterline * (o.decorPct / 100);
  const real = Math.max(0, atWaterline - displaced - decor);
  return { gross, atWaterline, sub, displaced, decor, real, weightKg: real + sub * SUBSTRATE_KG_L };
}
export const HEATERS = [25, 50, 75, 100, 150, 200, 250, 300, 400, 500];
export const heaterWatts = (litres: number, deltaC: number) => litres * 0.1 * deltaC; // rule of thumb: 1 W per litre for a 10 C lift (about 3.8 W per US gallon)
