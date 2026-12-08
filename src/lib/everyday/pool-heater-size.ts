// Pool heater sizing. Plain TypeScript, no DOM. #T1982
// Main rule (US DOE Energy Saver, pool heaters): output Btu/h = pool surface area (sq ft) x temperature rise (F) x 12,
// where the rise is the wanted water temperature minus the average air temperature of the coldest month you swim.
export const GAL_CUFT = 7.48052, LB_GAL = 8.34, BTU_KWH = 3412.14, THERM = 100000;
export const GAS_SIZES = [150000, 200000, 250000, 300000, 400000]; // gas heater input ratings, Btu/h
export const HP_SIZES = [50000, 75000, 100000, 125000]; // heat pump output ratings, Btu/h
export const SPEEDS = [{ f: 1, name: 'Standard (about 1 F an hour)' }, { f: 1.5, name: 'Faster (about 1.5 F an hour)' }, { f: 2, name: 'Fastest (about 2 F an hour)' }];
export const F_TO_C = (f: number) => ((f - 32) * 5) / 9;
export const C_TO_F = (c: number) => (c * 9) / 5 + 32;
export type Shape = 'rect' | 'oval' | 'round';
/** Surface area in sq ft from lengths in ft. Rectangle l x w; oval pi/4 x l x w; round uses l as the diameter. */
export function area(shape: Shape, l: number, w: number): number {
  if (!(l > 0)) return NaN;
  if (shape === 'round') return (Math.PI / 4) * l * l;
  if (!(w > 0)) return NaN;
  return shape === 'oval' ? (Math.PI / 4) * l * w : l * w;
}
export const gallons = (areaSqFt: number, depthFt: number) => (areaSqFt > 0 && depthFt > 0 ? areaSqFt * depthFt * GAL_CUFT : NaN);
/** Output Btu/h from the DOE rule. rise in F; speed 1, 1.5 or 2. */
export const outputBtu = (areaSqFt: number, riseF: number, speed = 1) => (areaSqFt > 0 && riseF > 0 ? areaSqFt * riseF * 12 * speed : NaN);
/** Gas heater input rating needed (Btu/h) for an output and efficiency (0 to 1). */
export const gasInput = (outBtu: number, eff: number) => (outBtu > 0 && eff > 0 && eff <= 1 ? outBtu / eff : NaN);
/** Smallest size in a list that is at least the need, or null. */
export const nextSize = (need: number, sizes: number[]) => sizes.find((s) => s >= need) ?? null;
/** Heat in Btu to warm a pool by dF degrees. */
export const heatNeeded = (gal: number, dF: number) => (gal > 0 && dF > 0 ? gal * LB_GAL * dF : NaN);
/** Hours to heat up with a heater of this output, ignoring heat lost meanwhile (loss allowance: percent of output lost). */
export const heatUpHours = (gal: number, dF: number, outBtu: number, lossPct = 0) => {
  const net = outBtu * (1 - Math.min(Math.max(lossPct, 0), 95) / 100);
  return gal > 0 && dF > 0 && net > 0 ? (gal * LB_GAL * dF) / net : NaN;
};
export const gasCost = (heatBtu: number, eff: number, pricePerTherm: number) => (heatBtu > 0 && eff > 0 ? (heatBtu / eff / THERM) * pricePerTherm : NaN);
export const hpCost = (heatBtu: number, cop: number, pricePerKwh: number) => (heatBtu > 0 && cop > 0 ? (heatBtu / (cop * BTU_KWH)) * pricePerKwh : NaN);
/** A cover cuts heating cost by 50 to 70 percent (US DOE). Returns [low, high] saving for a monthly cost. */
export const coverSaving = (monthly: number): [number, number] => [monthly * 0.5, monthly * 0.7];
