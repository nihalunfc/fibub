// Pure maths for the taxi fare calculator (#T2241). No DOM. Any currency, km or miles.
// No company's rates are built in: the starting numbers are made-up examples, and the visitor types their own city's rates.
export type Option = {
  name: string;
  base: number; // flag fall or base fare
  perDist: number; // per km or per mile
  perMin: number; // per minute in the car (or waiting)
  booking: number; // booking or service fee, added once
  minimum: number; // minimum fare (0 = none), for base + distance + time
  surge: number; // multiplier on base + distance + time (1 = none)
  extras: number; // tolls, airport fee, luggage
  tipPct: number; // tip as a percentage of the fare before tip
};
export type Trip = { dist: number; mins: number; people: number };
export const TRIP: Trip = { dist: 12, mins: 25, people: 1 };
export const OPTIONS: Option[] = [
  { name: 'Metered taxi', base: 3.5, perDist: 1.8, perMin: 0.2, booking: 0, minimum: 0, surge: 1, extras: 0, tipPct: 10 },
  { name: 'Ride app', base: 2, perDist: 1.2, perMin: 0.3, booking: 2.5, minimum: 8, surge: 1, extras: 0, tipPct: 0 },
  { name: 'Ride app at busy time', base: 2, perDist: 1.2, perMin: 0.3, booking: 2.5, minimum: 8, surge: 1.5, extras: 0, tipPct: 0 },
];
export type Fare = { distance: number; time: number; meter: number; minUsed: boolean; surged: number; surgeAdd: number; fare: number; tip: number; total: number; perPerson: number; perDistUnit: number };
export function fare(o: Option, t: Trip): Fare {
  const distance = o.perDist * t.dist;
  const time = o.perMin * t.mins;
  const meter = o.base + distance + time;
  const minUsed = o.minimum > meter;
  const beforeSurge = Math.max(meter, o.minimum);
  const surge = o.surge > 0 ? o.surge : 1;
  const surged = beforeSurge * surge;
  const fareV = surged + o.booking + o.extras;
  const tip = (fareV * o.tipPct) / 100;
  const total = fareV + tip;
  return { distance, time, meter, minUsed, surged, surgeAdd: surged - beforeSurge, fare: fareV, tip, total, perPerson: total / Math.max(1, t.people), perDistUnit: t.dist > 0 ? total / t.dist : 0 };
}
/** Index of the cheapest option by total. */
export const cheapest = (fs: Fare[]) => fs.reduce((b, f, i) => (f.total < fs[b].total ? i : b), 0);
/** Trip length at which two options cost the same (same minutes per km as the trip), or null if they never cross. */
export function breakEven(a: Option, b: Option, t: Trip) {
  const minsPer = t.dist > 0 ? t.mins / t.dist : 0;
  const f = (o: Option, d: number) => fare(o, { dist: d, mins: d * minsPer, people: 1 }).total;
  let prev = f(a, 0.5) - f(b, 0.5);
  for (let d = 1; d <= 200; d += 0.5) {
    const cur = f(a, d) - f(b, d);
    if (prev === 0) return d - 0.5;
    if (Math.sign(cur) !== Math.sign(prev) && cur !== 0) return d;
    prev = cur;
  }
  return null;
}
