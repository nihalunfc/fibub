// Pure maths for the sunscreen calculator (#T2231). No DOM. An estimate, not medical advice.
// Body surface area: Mosteller RD, N Engl J Med 1987;317:1098: BSA (m²) = sqrt(height cm x weight kg / 3600).
// Dose: SPF is tested at 2 mg of sunscreen per cm² of skin (DermNet NZ; ISO 24444 / US FDA test method).
// Share of skin per body part: the "rule of nines" used to estimate burn areas (an approximation).
// Density 1 g per mL and the 5 mL teaspoon are round values.
export const DOSE_MG_CM2 = 2;
export const G_PER_ML = 1;
export const ML_PER_TSP = 5;
export const ML_PER_FL_OZ = 29.5735;
export const PARTS = {
  face: { name: 'Face and front of the neck', pct: 4.5 },
  head: { name: 'Ears, back of the neck, hairline', pct: 4.5 },
  arms: { name: 'Both arms and hands', pct: 18 },
  lowerLegs: { name: 'Both lower legs and feet', pct: 18 },
  upperLegs: { name: 'Both thighs', pct: 18 },
  front: { name: 'Chest and tummy', pct: 18 },
  back: { name: 'Back', pct: 18 },
} as const;
export type PartId = keyof typeof PARTS;
export const PRESETS: Record<string, { name: string; parts: PartId[] }> = {
  face: { name: 'Face only', parts: ['face'] },
  head: { name: 'Face, ears and neck', parts: ['face', 'head'] },
  tshirt: { name: 'T-shirt and shorts', parts: ['face', 'head', 'arms', 'lowerLegs'] },
  swim: { name: 'Swimsuit (whole body)', parts: ['face', 'head', 'arms', 'lowerLegs', 'upperLegs', 'front', 'back'] },
};

/** Mosteller body surface area in m² */
export const bsaMosteller = (heightCm: number, weightKg: number) => Math.sqrt((heightCm * weightKg) / 3600);
export const sharePct = (parts: PartId[]) => parts.reduce((s, p) => s + PARTS[p].pct, 0);

export type In = { heightCm: number; weightKg: number; parts: PartId[]; dose?: number; bottleMl: number; hoursOut: number; everyMin: number; startMin: number };
export type Out = { bsaM2: number; skinCm2: number; pct: number; grams: number; ml: number; tsp: number; flOz: number; perBottle: number; times: number[]; perDayMl: number; daysPerBottle: number };
/** start and reapply times (minutes after midnight) while still outside: start, start+every, ... before the end */
export function reapplyTimes(startMin: number, hoursOut: number, everyMin: number): number[] {
  const end = startMin + hoursOut * 60, out: number[] = [];
  if (!(everyMin > 0) || !(hoursOut > 0)) return [startMin];
  for (let t = startMin; t < end - 1e-9 && out.length < 50; t += everyMin) out.push(t);
  return out;
}
export function calc(i: In): Out {
  const bsaM2 = bsaMosteller(i.heightCm, i.weightKg);
  const pct = sharePct(i.parts);
  const skinCm2 = bsaM2 * 10000 * (pct / 100);
  const grams = (skinCm2 * (i.dose ?? DOSE_MG_CM2)) / 1000;
  const ml = grams / G_PER_ML;
  const times = reapplyTimes(i.startMin, i.hoursOut, i.everyMin);
  const perDayMl = ml * times.length;
  return { bsaM2, skinCm2, pct, grams, ml, tsp: ml / ML_PER_TSP, flOz: ml / ML_PER_FL_OZ, perBottle: ml > 0 ? i.bottleMl / ml : 0, times, perDayMl, daysPerBottle: perDayMl > 0 ? i.bottleMl / perDayMl : 0 };
}
export const clock = (min: number) => { const m = ((Math.round(min) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
