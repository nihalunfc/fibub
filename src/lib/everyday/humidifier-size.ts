// Humidifier size maths. Plain TypeScript, no DOM. #T1990
// Moisture the house loses = (air changes per hour) x (house air volume) x (indoor minus outdoor humidity ratio).
export const SQFT = 0.09290304, FT = 0.3048, GAL = 3.785411784;
export const P_KPA = 101.325; // sea-level pressure, kPa
export const TIGHTNESS = [
  { id: 'tight', name: 'Tight (new, well sealed)', ach: 0.35 },
  { id: 'average', name: 'Average', ach: 0.6 },
  { id: 'loose', name: 'Loose (older, draughty)', ach: 1.0 },
] as const;
/** Sizes people commonly meet, in US gallons a day (typical, not a standard). */
export const SIZES = [1, 2, 3, 5, 8, 12, 18];
export const cToF = (c: number) => (c * 9) / 5 + 32;
export const fToC = (f: number) => ((f - 32) * 5) / 9;
/** Saturation vapour pressure in kPa at T deg C (Magnus formula). */
export const satPressure = (tC: number) => 0.61094 * Math.exp((17.625 * tC) / (tC + 243.04));
/** Humidity ratio (kg of water per kg of dry air) at a temperature and relative humidity (%). */
export const humidityRatio = (tC: number, rh: number) => {
  const pv = (satPressure(tC) * rh) / 100;
  return (0.622 * pv) / (P_KPA - pv);
};
/** Density of the dry air (kg/m3) at T deg C and RH. */
export const airDensity = (tC: number, rh: number) => (P_KPA - (satPressure(tC) * rh) / 100) / (0.287 * (tC + 273.15));
export type In = { volumeM3: number; ach: number; inC: number; targetRh: number; outC: number; outRh: number };
export type Out = { litresDay: number; galDay: number; litresHour: number; wIn: number; wOut: number; none: boolean };
export function need(i: In): Out {
  const wIn = humidityRatio(i.inC, i.targetRh), wOut = humidityRatio(i.outC, i.outRh);
  const kgHour = i.ach * i.volumeM3 * airDensity(i.inC, i.targetRh) * (wIn - wOut);
  const lh = Math.max(0, kgHour);
  return { litresHour: lh, litresDay: lh * 24, galDay: (lh * 24) / GAL, wIn, wOut, none: kgHour <= 0 };
}
/** Smallest common size (gal/day) at least as big as the need, with 'margin' (e.g. 0.2) added. */
export const pickSize = (galDay: number, margin = 0.2) => {
  const t = galDay * (1 + margin);
  return SIZES.find((s) => s >= t) ?? null;
};
