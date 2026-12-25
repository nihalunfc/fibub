// Carpool and road-trip cost split. Plain TypeScript, no DOM. #T2193
// Running cost (fuel or charging, plus wear) is per kilometre or mile. Tolls and parking are fixed amounts for the trip.
export type Fuel = 'l100' | 'mpg' | 'kwh100' | 'mikwh';
export const FUELS: { id: Fuel; name: string; effLabel: string; priceLabel: string; unit: 'km' | 'mi' }[] = [
  { id: 'l100', name: 'Petrol or diesel, litres per 100 km', effLabel: 'Litres per 100 km', priceLabel: 'Price per litre', unit: 'km' },
  { id: 'mpg', name: 'Petrol or diesel, miles per gallon', effLabel: 'Miles per gallon', priceLabel: 'Price per gallon', unit: 'mi' },
  { id: 'kwh100', name: 'Electric, kWh per 100 km', effLabel: 'kWh per 100 km', priceLabel: 'Price per kWh', unit: 'km' },
  { id: 'mikwh', name: 'Electric, miles per kWh', effLabel: 'Miles per kWh', priceLabel: 'Price per kWh', unit: 'mi' },
];
/** Energy cost per km or mile for the chosen fuel type. */
export const energyPerUnit = (fuel: Fuel, eff: number, price: number) => {
  if (!(eff > 0) || !(price >= 0)) return NaN;
  return fuel === 'l100' || fuel === 'kwh100' ? (eff / 100) * price : price / eff;
};
export type Split = { total: number; running: number; fixed: number; driver: number; riders: number[]; perUnit: number };
export type SplitIn = { dist: number; perUnit: number; tolls?: number; parking?: number; riders: (number | null)[]; driverPays?: boolean; byDistance?: boolean };
/**
 * Split the trip. `riders` lists how far each passenger rides (null or at least dist = the whole trip).
 * Equal: everything divided by the people who pay. By distance: each stretch of road is divided by the people in the car on it;
 * tolls and parking are always divided equally among everyone who pays.
 */
export function splitCost(o: SplitIn): Split {
  const D = o.dist, per = o.perUnit, tolls = o.tolls ?? 0, park = o.parking ?? 0, dp = o.driverPays !== false;
  const run = D * per, fixed = tolls + park;
  const d = o.riders.map((r) => (r == null ? D : Math.min(Math.max(r, 0), D)));
  const people = d.length + (dp ? 1 : 0);
  const fixedEach = people > 0 ? fixed / people : 0;
  let driver = dp ? fixedEach : 0;
  const riders = d.map(() => fixedEach);
  if (!o.byDistance) {
    const each = people > 0 ? run / people : 0;
    if (dp) driver += each;
    d.forEach((_, i) => (riders[i] += each));
  } else {
    const cuts = [...new Set([0, D, ...d])].sort((a, b) => a - b);
    for (let k = 1; k < cuts.length; k++) {
      const a = cuts[k - 1], b = cuts[k], cost = (b - a) * per;
      const on = d.map((x, i) => (x >= b ? i : -1)).filter((i) => i >= 0);
      const n = on.length + (dp ? 1 : 0);
      if (n === 0) continue;
      if (dp) driver += cost / n;
      on.forEach((i) => (riders[i] += cost / n));
    }
  }
  const paid = driver + riders.reduce((s, v) => s + v, 0);
  const total = run + fixed;
  // when the driver does not pay and nobody rides on a stretch, the driver carries that part
  return { total, running: run, fixed, driver: dp ? driver : total - paid, riders, perUnit: per };
}
export const WEEKS_PER_MONTH = 52 / 12;
export const money = (v: number) => (Number.isFinite(v) ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '');
