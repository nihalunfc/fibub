// Hydroponic nutrient arithmetic. Plain maths, no DOM. EC is in mS/cm.
export const SCALES = [
  { id: '500', factor: 500, name: '500 scale (NaCl, 0.5)' },
  { id: '640', factor: 640, name: '640 scale (KCl, 0.64)' },
  { id: '700', factor: 700, name: '700 scale (442, 0.7)' },
] as const;
export const GAL = 3.785411784; // litres in a US gallon

export const ecToPpm = (ec: number, factor: number) => ec * factor;
export const ppmToEc = (ppm: number, factor: number) => (factor > 0 ? ppm / factor : NaN);

/** mL of concentrate to add to `volumeL` litres to raise EC from `start` to `target`, when 1 mL per litre raises EC by `risePerMlPerL`. */
export function doseMl(target: number, start: number, risePerMlPerL: number, volumeL: number) {
  if (![target, start, risePerMlPerL, volumeL].every(Number.isFinite) || risePerMlPerL <= 0 || volumeL <= 0 || target < 0 || start < 0) return null;
  const mlPerL = Math.max(0, (target - start) / risePerMlPerL);
  return { mlPerL, totalMl: mlPerL * volumeL, needed: target > start };
}

/** Plain water (EC `water`) to add to `volume` of solution at EC `now` to bring it down to `target`. Same unit for volume in and out. */
export function waterToDilute(volume: number, now: number, target: number, water = 0) {
  if (![volume, now, target, water].every(Number.isFinite) || volume <= 0 || target <= water || now < 0) return null;
  return Math.max(0, (volume * (now - target)) / (target - water));
}

/** Fresh mix (EC `mix`, stronger than target) to add to `volume` at EC `now` (weaker than target) to reach `target`. */
export function mixToRaise(volume: number, now: number, target: number, mix: number) {
  if (![volume, now, target, mix].every(Number.isFinite) || volume <= 0 || mix <= target) return null;
  return Math.max(0, (volume * (target - now)) / (mix - target));
}

/** Rough starting ranges, editable on the page: EC in mS/cm, pH. Rules of thumb, not a standard. */
export const CROPS: { id: string; name: string; ecLow: number; ecHigh: number; phLow: number; phHigh: number }[] = [
  { id: 'lettuce', name: 'Lettuce and leafy greens', ecLow: 0.8, ecHigh: 1.2, phLow: 5.5, phHigh: 6.5 },
  { id: 'basil', name: 'Basil and herbs', ecLow: 1.0, ecHigh: 1.6, phLow: 5.5, phHigh: 6.5 },
  { id: 'strawberry', name: 'Strawberry', ecLow: 1.0, ecHigh: 1.5, phLow: 5.5, phHigh: 6.2 },
  { id: 'cucumber', name: 'Cucumber', ecLow: 1.7, ecHigh: 2.5, phLow: 5.5, phHigh: 6.0 },
  { id: 'pepper', name: 'Pepper', ecLow: 1.8, ecHigh: 2.8, phLow: 5.8, phHigh: 6.3 },
  { id: 'tomato', name: 'Tomato', ecLow: 2.0, ecHigh: 3.5, phLow: 5.8, phHigh: 6.3 },
];
