// Body fat estimates. Plain TypeScript, no DOM.
export type Sex = 'm' | 'f';
export const IN = 2.54, LB = 0.45359237;
// US Navy circumference method (Hodgdon and Beckett 1984), all lengths in cm.
export function navy(sex: Sex, height: number, neck: number, waist: number, hip: number): number | null {
  const x = sex === 'm' ? waist - neck : waist + hip - neck;
  if (!(height > 0) || !(neck > 0) || !(waist > 0) || (sex === 'f' && !(hip > 0)) || !(x > 0)) return null;
  const d = sex === 'm' ? 1.0324 - 0.19077 * Math.log10(x) + 0.15456 * Math.log10(height) : 1.29579 - 0.35004 * Math.log10(x) + 0.221 * Math.log10(height);
  return 495 / d - 450;
}
// Deurenberg et al. 1991, adults: 1.20 BMI + 0.23 age - 10.8 sex - 5.4 (sex = 1 for men, 0 for women).
export function deurenberg(sex: Sex, weightKg: number, heightCm: number, age: number): number | null {
  if (!(weightKg > 0) || !(heightCm > 0) || !(age > 0)) return null;
  const bmi = weightKg / (heightCm / 100) ** 2;
  return 1.2 * bmi + 0.23 * age - 10.8 * (sex === 'm' ? 1 : 0) - 5.4;
}
export const CATS: Record<Sex, [string, number, number][]> = {
  m: [['Essential fat', 2, 5], ['Athletes', 6, 13], ['Fitness', 14, 17], ['Average', 18, 24], ['Above average (obese range)', 25, 100]],
  f: [['Essential fat', 10, 13], ['Athletes', 14, 20], ['Fitness', 21, 24], ['Average', 25, 31], ['Above average (obese range)', 32, 100]],
};
export function category(sex: Sex, pct: number) {
  const t = CATS[sex]; if (pct < t[0][1]) return 'Below the essential range';
  for (const [n, lo, hi] of t) if (pct >= lo && pct < hi + 1) return n;
  return t[t.length - 1][0];
}
export const masses = (weightKg: number, pct: number) => ({ fat: weightKg * pct / 100, lean: weightKg * (1 - pct / 100) });
