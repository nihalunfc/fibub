// E-bike range estimate: pure TypeScript, no DOM. A simple physics model, not a promise.
export const G = 9.81, RHO = 1.2, EFF = 0.75, STANDBY_W = 5;
// Typical speed (km/h) and motor share of the wheel power for each assist level. Editable guesses, not standards.
export const LEVELS: Record<string, { name: string; kmh: number; share: number }> = {
  eco: { name: 'Eco', kmh: 18, share: 0.25 }, tour: { name: 'Tour', kmh: 22, share: 0.5 },
  sport: { name: 'Sport', kmh: 25, share: 0.7 }, turbo: { name: 'Turbo', kmh: 25, share: 0.85 },
};
// Metres climbed per km (up only; downhill gives nothing back in this model).
export const TERRAIN: Record<string, { name: string; climb: number }> = {
  flat: { name: 'Flat', climb: 0 }, rolling: { name: 'Rolling', climb: 10 }, hilly: { name: 'Hilly', climb: 25 }, mountain: { name: 'Steep hills', climb: 50 },
};
// Battery capacity left at a temperature (C): straight lines between these points.
const TEMPS: [number, number][] = [[-20, 0.6], [-10, 0.7], [0, 0.85], [10, 0.95], [20, 1]];
export const tempFactor = (c: number) => {
  if (c <= TEMPS[0][0]) return TEMPS[0][1]; if (c >= 20) return 1;
  for (let i = 1; i < TEMPS.length; i++) if (c <= TEMPS[i][0]) { const [x0, y0] = TEMPS[i - 1], [x1, y1] = TEMPS[i]; return y0 + (y1 - y0) * (c - x0) / (x1 - x0); }
  return 1;
};
export interface EbIn { wh: number; level: string; kg: number; terrain: string; tempC: number; healthPct: number; usablePct: number; cdA: number; crr: number; price: number }
export function ebike(i: EbIn) {
  const L = LEVELS[i.level], T = TERRAIN[i.terrain];
  const v = L.kmh / 3.6;
  const flatN = i.crr * i.kg * G + 0.5 * RHO * i.cdA * v * v; // N at the wheel on the flat
  const flatWhKm = flatN * 1000 / 3600;
  const climbWhKm = i.kg * G * T.climb / 3600;
  const wheelWhKm = flatWhKm + climbWhKm;
  const batteryWhKm = wheelWhKm * L.share / EFF + STANDBY_W / L.kmh;
  const usable = i.wh * (i.usablePct / 100) * (i.healthPct / 100) * tempFactor(i.tempC);
  const km = batteryWhKm > 0 ? usable / batteryWhKm : NaN;
  const chargeWh = i.wh * (i.usablePct / 100) / 0.85; // rough: charger loses about 15%
  const costPerCharge = chargeWh / 1000 * i.price;
  const per100 = batteryWhKm * 100 / 1000 * i.price / 0.85;
  return { whPerKm: batteryWhKm, usableWh: usable, km, miles: km / 1.609344, tempFactor: tempFactor(i.tempC), costPerCharge, costPer100km: per100 };
}
