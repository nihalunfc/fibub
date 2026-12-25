// EV charging time and cost. The DC taper above 80% is a rule of thumb (power falls to a third), not a measured curve.
export const TAPER_FROM = 80;
export const TAPER_FACTOR = 3; // above 80% the charge takes about three times as long per kWh
export type EvIn = { battery: number; start: number; target: number; kw: number; loss: number; taper: boolean; home: number; pub: number; eff: number; petrolPrice: number; lPer100: number };
export function ev(i: EvIn) {
  const added = i.battery * (i.target - i.start) / 100;
  const grid = added / (1 - i.loss / 100);
  const lo = Math.min(i.target, TAPER_FROM), hi = i.target;
  const eLow = i.battery * Math.max(0, lo - i.start) / 100;
  const eHigh = i.battery * Math.max(0, hi - Math.max(i.start, TAPER_FROM)) / 100;
  const hours = ((i.taper ? eLow + eHigh * TAPER_FACTOR : added) / (1 - i.loss / 100)) / i.kw;
  const perKmGrid = i.eff / (1 - i.loss / 100) / 100; // kWh from the grid per km
  return { added, grid, hours, homeCost: grid * i.home, pubCost: grid * i.pub, rangeKm: added / i.eff * 100, evHome100: perKmGrid * 100 * i.home, evPub100: perKmGrid * 100 * i.pub, petrol100: i.lPer100 * i.petrolPrice };
}
export const fmtTime = (h: number) => { const m = Math.round(h * 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
