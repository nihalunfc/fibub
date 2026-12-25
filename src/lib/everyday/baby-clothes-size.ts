// Baby and toddler clothing size lookup for #T2007. Plain TypeScript, no DOM.
// The table is a rounded, typical chart in the pattern most US brands and UK/EU shops use (labelled by age in the US,
// by maximum height in cm in the EU, by age and height in the UK). Brand charts differ; this is an estimate.
export interface Size { us: string; ageFrom: number; ageTo: number; lb: number; cm: number; eu: number; uk: string; }
export const SIZES: Size[] = [
  { us: 'Newborn (NB)', ageFrom: 0, ageTo: 1, lb: 8, cm: 55, eu: 56, uk: 'Newborn to 1 month (56 cm)' },
  { us: '0-3M', ageFrom: 1, ageTo: 3, lb: 12.5, cm: 61, eu: 62, uk: '0-3 months (62 cm)' },
  { us: '3-6M', ageFrom: 3, ageTo: 6, lb: 16.5, cm: 67, eu: 68, uk: '3-6 months (68 cm)' },
  { us: '6-9M', ageFrom: 6, ageTo: 9, lb: 20, cm: 72, eu: 74, uk: '6-9 months (74 cm)' },
  { us: '9-12M', ageFrom: 9, ageTo: 12, lb: 22.5, cm: 76, eu: 80, uk: '9-12 months (80 cm)' },
  { us: '12-18M', ageFrom: 12, ageTo: 18, lb: 25.5, cm: 82, eu: 86, uk: '12-18 months (86 cm)' },
  { us: '18-24M', ageFrom: 18, ageTo: 24, lb: 28, cm: 87, eu: 92, uk: '18-24 months (92 cm)' },
  { us: '2T', ageFrom: 24, ageTo: 36, lb: 31, cm: 92, eu: 98, uk: '2-3 years (98 cm)' },
  { us: '3T', ageFrom: 36, ageTo: 48, lb: 34.5, cm: 98, eu: 104, uk: '3-4 years (104 cm)' },
  { us: '4T', ageFrom: 48, ageTo: 60, lb: 39, cm: 104, eu: 110, uk: '4-5 years (110 cm)' },
  { us: '5T', ageFrom: 60, ageTo: 72, lb: 44, cm: 110, eu: 116, uk: '5-6 years (116 cm)' },
];
export const CM_PER_IN = 2.54, LB_PER_KG = 2.20462;
export const byAge = (m: number): number => SIZES.findIndex((s) => m >= s.ageFrom && m < s.ageTo);
export const byHeight = (cm: number): number => SIZES.findIndex((s) => cm <= s.cm);
export const byWeight = (lb: number): number => SIZES.findIndex((s) => lb <= s.lb);
export interface Pick { index: number; size: Size; basis: string[]; sizeUp: string; outOfRange: boolean; }
/** Give any of age (months), height (cm), weight (lb); NaN or 0 means not given. The biggest size any input points to wins. */
export function pick(ageM: number, cm: number, lb: number): Pick | null {
  const got: { name: string; i: number }[] = [];
  if (ageM >= 0 && Number.isFinite(ageM) && ageM < 72) got.push({ name: 'age', i: byAge(ageM) });
  if (cm > 0) got.push({ name: 'height', i: byHeight(cm) });
  if (lb > 0) got.push({ name: 'weight', i: byWeight(lb) });
  if (!got.length) return null;
  const outOfRange = got.some((g) => g.i < 0);
  const idx = Math.max(...got.map((g) => (g.i < 0 ? SIZES.length - 1 : g.i)));
  const s = SIZES[idx];
  let sizeUp = '';
  if (cm > 0 && s.cm - cm <= 2 && idx < SIZES.length - 1) sizeUp = `Height is within ${Math.round((s.cm - cm) * 10) / 10} cm of the top of this size: ${SIZES[idx + 1].us} will fit for longer.`;
  else if (lb > 0 && s.lb - lb <= 1 && idx < SIZES.length - 1) sizeUp = `Weight is within 1 lb of the top of this size: ${SIZES[idx + 1].us} will fit for longer.`;
  return { index: idx, size: s, basis: got.filter((g) => g.i === idx || (g.i < 0 && idx === SIZES.length - 1)).map((g) => g.name), sizeUp, outOfRange };
}
