// Generator sizing helpers. Plain TypeScript, no DOM.
// Method: running watts add up; of the starting (surge) watts only the biggest extra is added, because motors rarely all start in the same second.
export type Appliance = { id: string; name: string; run: number; start: number };

/** Typical figures only (fibub's rounded examples). Nameplates differ: type your own. */
export const APPLIANCES: Appliance[] = [
  { id: 'fridge', name: 'Refrigerator', run: 200, start: 600 },
  { id: 'freezer', name: 'Chest freezer', run: 150, start: 450 },
  { id: 'sump', name: 'Sump pump (1/3 hp)', run: 800, start: 2400 },
  { id: 'well', name: 'Well pump (1/2 hp)', run: 1000, start: 3000 },
  { id: 'furnace', name: 'Furnace fan', run: 600, start: 1800 },
  { id: 'window-ac', name: 'Window air conditioner (10,000 BTU/h)', run: 1200, start: 3600 },
  { id: 'central-ac', name: 'Central air conditioner (3 ton)', run: 3500, start: 10500 },
  { id: 'lights', name: 'LED lights (10 bulbs)', run: 100, start: 100 },
  { id: 'tv', name: 'Television', run: 150, start: 150 },
  { id: 'router', name: 'Wi-Fi router and modem', run: 25, start: 25 },
  { id: 'phones', name: 'Phone and laptop chargers', run: 100, start: 100 },
  { id: 'fan', name: 'Pedestal fan', run: 75, start: 150 },
  { id: 'microwave', name: 'Microwave oven', run: 1000, start: 1000 },
  { id: 'kettle', name: 'Electric kettle', run: 1500, start: 1500 },
  { id: 'coffee', name: 'Coffee maker', run: 900, start: 900 },
  { id: 'washer', name: 'Washing machine', run: 500, start: 1500 },
  { id: 'heater', name: 'Space heater', run: 1500, start: 1500 },
  { id: 'heater-water', name: 'Electric water heater', run: 4000, start: 4000 },
  { id: 'saw', name: 'Circular saw', run: 1400, start: 2300 },
];
export const SIZES = [1000, 1500, 2000, 2500, 3000, 3500, 4000, 5000, 6500, 8000, 10000, 12000, 15000, 20000];
/** Rough fuel use at full load, in litres per kWh of electricity. Editable on the page. */
export const FUELS: Record<string, { name: string; lPerKwh: number }> = {
  petrol: { name: 'Petrol (gasoline)', lPerKwh: 0.45 },
  diesel: { name: 'Diesel', lPerKwh: 0.33 },
  lpg: { name: 'Propane (liquid litres)', lPerKwh: 0.55 },
};
/** Fraction of full-load fuel flow a generator burns with nothing connected. */
export const IDLE_SHARE = 0.25;
export const LOAD_LIMIT = 0.8;

export type Line = { qty: number; run: number; start: number };

export function totals(lines: Line[]) {
  let run = 0, extra = 0;
  for (const l of lines) {
    const q = Math.max(0, l.qty), r = Math.max(0, l.run), s = Math.max(r, l.start || 0);
    run += q * r;
    // When several identical units start together the surge is q times their extra; take the worst single group.
    extra = Math.max(extra, q * (s - r));
  }
  return { run, extra, peak: run + extra };
}

/** Smallest generator (watts) that covers the surge and keeps the running load under 80% of its rating. */
export function need(t: { run: number; peak: number }) { return Math.max(t.peak, t.run / LOAD_LIMIT); }
export const nextSize = (w: number) => SIZES.find((s) => s >= w - 1e-9);

/** Litres per hour at a given load (watts) on a generator of a given rating (watts). */
export function fuelPerHour(loadW: number, ratedW: number, lPerKwh: number) {
  if (!(ratedW > 0) || !(loadW >= 0)) return NaN;
  const f = Math.min(1, loadW / ratedW);
  return (ratedW / 1000) * (IDLE_SHARE + (1 - IDLE_SHARE) * f) * lPerKwh;
}
/** kVA label for a generator given in kW, at power factor 0.8. */
export const kva = (w: number, pf = 0.8) => w / 1000 / pf;
