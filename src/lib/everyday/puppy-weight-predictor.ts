// Puppy adult-weight estimate. Plain TypeScript, no DOM. #T1848
// Share of adult weight a puppy has reached by age, per adult-size class. These are fibub's smoothed rule-of-thumb
// bands (from commonly published puppy growth guides), NOT a veterinary table: real puppies vary by breed and litter.
export const WEEKS = [8, 12, 16, 20, 26, 39, 52, 78, 104];
export const CLASSES = [
  { id: 'toy', name: 'Toy (adult under 10 lb / 4.5 kg)', frac: [0.30, 0.45, 0.60, 0.72, 0.85, 0.97, 1, 1, 1] },
  { id: 'small', name: 'Small (10 to 25 lb / 4.5 to 11 kg)', frac: [0.22, 0.35, 0.50, 0.62, 0.78, 0.94, 1, 1, 1] },
  { id: 'medium', name: 'Medium (25 to 50 lb / 11 to 23 kg)', frac: [0.17, 0.28, 0.42, 0.55, 0.72, 0.90, 0.98, 1, 1] },
  { id: 'large', name: 'Large (50 to 100 lb / 23 to 45 kg)', frac: [0.13, 0.23, 0.36, 0.48, 0.65, 0.85, 0.95, 1, 1] },
  { id: 'giant', name: 'Giant (over 100 lb / 45 kg)', frac: [0.10, 0.18, 0.29, 0.40, 0.56, 0.78, 0.90, 0.98, 1] },
] as const;
export type ClassId = (typeof CLASSES)[number]['id'];
export const cls = (id: string) => CLASSES.find((c) => c.id === id) ?? CLASSES[2];
/** Fraction of adult weight at an age in weeks (linear between the table points; 0 at birth is not used). */
export function fractionAt(id: string, weeks: number): number {
  if (!(weeks >= 8)) return NaN;
  const f = cls(id).frac;
  if (weeks >= WEEKS[WEEKS.length - 1]) return 1;
  for (let i = 1; i < WEEKS.length; i++) if (weeks <= WEEKS[i]) return f[i - 1] + ((weeks - WEEKS[i - 1]) / (WEEKS[i] - WEEKS[i - 1])) * (f[i] - f[i - 1]);
  return 1;
}
/** Adult weight estimate and a plus or minus 15 percent range, same unit as the input weight. */
export function predict(id: string, weeks: number, weight: number, spread = 0.15) {
  const fr = fractionAt(id, weeks);
  if (!(weight > 0) || !Number.isFinite(fr)) return null;
  const adult = weight / fr;
  return { fraction: fr, adult, low: adult * (1 - spread), high: adult * (1 + spread) };
}
/** Which size class an adult weight (kg) falls into. */
export const classForKg = (kg: number): ClassId => (kg < 4.5 ? 'toy' : kg < 11 ? 'small' : kg < 23 ? 'medium' : kg < 45 ? 'large' : 'giant');
/** Expected weight at a future age, given the estimate. */
export const weightAt = (id: string, weeks: number, adult: number) => adult * fractionAt(id, weeks);
