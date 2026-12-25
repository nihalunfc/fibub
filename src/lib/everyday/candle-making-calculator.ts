// Candle wax and fragrance maths. Plain TypeScript, no DOM. Volumes in ml, weights in g.
export const FLOZ_ML = 29.5735295625;
export const OZ_G = 28.349523125;
export const IN_CM = 2.54;

/** Example densities of the finished candle blend in g per ml, editable on the page. Soy and paraffin are typical supplier figures; check your wax's data sheet. */
export const WAXES: { id: string; name: string; dens: number }[] = [
  { id: 'soy', name: 'Soy wax', dens: 0.86 },
  { id: 'paraffin', name: 'Paraffin wax', dens: 0.9 },
  { id: 'beeswax', name: 'Beeswax', dens: 0.96 },
  { id: 'coconut', name: 'Coconut-apricot blend', dens: 0.88 },
  { id: 'custom', name: 'Other wax (type the density)', dens: 0.9 },
];

/** Volume of a straight round container from its inside diameter and height, in ml (cm in, ml out). */
export const cylinderMl = (diaCm: number, heightCm: number) => (diaCm > 0 && heightCm > 0 ? Math.PI * (diaCm / 2) ** 2 * heightCm : NaN);

export interface CandleIn { ml: number; fillPct: number; dens: number; foPct: number; count: number; wastePct: number }
export interface Candle { fillMl: number; blendG: number; waxG: number; foG: number; perCandleWaxG: number; perCandleFoG: number; totalWaxG: number; totalFoG: number; meltG: number }

/**
 * One candle fills ml x fill% of the container. The blend of wax and fragrance weighs fill x density, and the fragrance
 * is foPct of the wax weight, so wax = blend / (1 + fo%). Totals add a waste allowance for the pouring pot.
 */
export function candle(c: CandleIn): Candle | null {
  const good = (x: number) => Number.isFinite(x) && x > 0;
  if (!good(c.ml) || !good(c.dens) || !good(c.count) || !(c.fillPct > 0 && c.fillPct <= 100) || !(c.foPct >= 0) || !(c.wastePct >= 0)) return null;
  const fillMl = c.ml * c.fillPct / 100;
  const blendG = fillMl * c.dens;
  const waxG = blendG / (1 + c.foPct / 100), foG = blendG - waxG;
  const f = 1 + c.wastePct / 100;
  return { fillMl, blendG, waxG, foG, perCandleWaxG: waxG, perCandleFoG: foG, totalWaxG: waxG * c.count * f, totalFoG: foG * c.count * f, meltG: blendG * c.count * f };
}
