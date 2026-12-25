// Rainwater harvesting maths: roof yield, first flush loss, monthly balance, tank size. Plain TypeScript, no DOM.
// 1 mm of rain on 1 square metre is 1 litre.
export const ROOFS = [
  { id: 'metal', name: 'Metal sheet (GI, aluminium, steel)', c: 0.95 },
  { id: 'shingle', name: 'Asphalt or composition shingle', c: 0.9 },
  { id: 'concrete', name: 'Concrete or RCC flat roof', c: 0.8 },
  { id: 'tile', name: 'Clay or concrete tile', c: 0.75 },
  { id: 'gravel', name: 'Tar and gravel', c: 0.7 },
  { id: 'green', name: 'Green (planted) roof', c: 0.3 },
];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const DAYS = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const SQFT_M2 = 0.09290304, IN_MM = 25.4, GAL_L = 3.785411784;

/** Litres collected in a month. areaM2 = roof plan area, rainMm = rain that month, c = runoff coefficient (0 to 1),
 * events = rain events that month, ffMm = first flush diverted per event in mm (litres per square metre). */
export function monthYield(areaM2: number, rainMm: number, c: number, events: number, ffMm: number) {
  const gross = areaM2 * rainMm * c;
  const lost = Math.min(gross, events * areaM2 * ffMm * c);
  return { gross, lost, net: gross - lost };
}
/** Tank needed to carry the biggest stretch of shortfall within a 12-month window (monthly resolution). */
export function tankNeeded(yields: number[], demands: number[]) {
  const n = yields.length, b: number[] = [0];
  for (let i = 0; i < 2 * n; i++) b.push(b[i] + yields[i % n] - demands[i % n]);
  let best = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j <= i + n; j++) best = Math.max(best, b[i] - b[j]);
  return best;
}
/** Run the tank through the year (3 laps, last lap reported). Returns the share of demand met from the tank and the overflow. */
export function simulate(yields: number[], demands: number[], tank: number) {
  const n = yields.length; let level = 0, met = 0, need = 0, over = 0;
  for (let lap = 0; lap < 3; lap++) {
    if (lap === 2) { met = need = over = 0; }
    for (let i = 0; i < n; i++) {
      level += yields[i] - demands[i];
      let short = 0;
      if (level < 0) { short = -level; level = 0; }
      if (level > tank) { over += level - tank; level = tank; }
      met += demands[i] - short; need += demands[i];
    }
  }
  return { coverage: need > 0 ? (met / need) * 100 : 0, met, need, overflow: over };
}
