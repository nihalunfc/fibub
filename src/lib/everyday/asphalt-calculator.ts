// Asphalt (hot-mix) quantity. Plain TypeScript, no DOM. #T2155
export const FT = 0.3048, IN = 0.0254, LB = 0.45359237, SQFT = 0.09290304;
export const DENSITY_LB_FT3 = 145; // compacted hot-mix asphalt, about 2.3 t/m3 (2,323 kg/m3)
export const lbFt3ToTm3 = (d: number) => (d * LB) / FT ** 3 / 1000;
/** Compacted volume in cubic feet from area (sq ft) and thickness (inches). */
export const volumeFt3 = (areaSqFt: number, thickIn: number) => (areaSqFt * thickIn) / 12;
/** US tons (2,000 lb) for area (sq ft), thickness (in), density (lb/ft3) and extra % (compaction/waste). */
export function tons(areaSqFt: number, thickIn: number, densityLbFt3: number, extraPct: number) {
  const v = volumeFt3(areaSqFt, thickIn), base = (v * densityLbFt3) / 2000;
  const ex = base * (extraPct / 100);
  return { volFt3: v, volM3: v * FT ** 3, base, extra: ex, total: base + ex, tonnes: (base + ex) * 0.90718474 };
}
/** Loose (uncompacted) thickness to place so the mat compacts to the target: about 1.25x for hot mix. */
export const looseThickness = (thickIn: number, ratio = 1.25) => thickIn * ratio;
/** Truck loads at a capacity in tons. */
export const loads = (totalTons: number, truckTons: number) => (truckTons > 0 ? Math.ceil(totalTons / truckTons - 1e-9) : NaN);
