// IOM 2009 pregnancy weight gain guidance. Pure logic, no DOM.
// Source: Institute of Medicine (US) and National Research Council, Weight Gain During Pregnancy: Reexamining the Guidelines (2009).
export type Cat = 'under' | 'normal' | 'over' | 'obese';
export const CAT_NAMES: Record<Cat, string> = { under: 'Underweight (BMI under 18.5)', normal: 'Normal weight (BMI 18.5 to 24.9)', over: 'Overweight (BMI 25 to 29.9)', obese: 'Obese (BMI 30 or more)' };
export const LB = 0.45359237;
export const kgToLb = (kg: number) => kg / LB;

export const bmi = (kg: number, cm: number) => kg / ((cm / 100) ** 2);
export const category = (b: number): Cat => (b < 18.5 ? 'under' : b < 25 ? 'normal' : b < 30 ? 'over' : 'obese');

export type Rec = { low: number; high: number; rateLow: number | null; rateHigh: number | null; note: string };
// Total gain in kg for the whole pregnancy, and the weekly rate (kg per week) in the 2nd and 3rd trimesters (singletons).
const SINGLE: Record<Cat, Rec> = {
  under: { low: 12.5, high: 18, rateLow: 0.44, rateHigh: 0.58, note: '' },
  normal: { low: 11.5, high: 16, rateLow: 0.35, rateHigh: 0.5, note: '' },
  over: { low: 7, high: 11.5, rateLow: 0.23, rateHigh: 0.33, note: '' },
  obese: { low: 5, high: 9, rateLow: 0.17, rateHigh: 0.27, note: '' },
};
// IOM gives provisional twin ranges only for normal, overweight and obese, and no weekly rate.
const TWINS: Partial<Record<Cat, Rec>> = {
  normal: { low: 17, high: 25, rateLow: null, rateHigh: null, note: '' },
  over: { low: 14, high: 23, rateLow: null, rateHigh: null, note: '' },
  obese: { low: 11, high: 19, rateLow: null, rateHigh: null, note: '' },
};
/** The recommended range, or null where the IOM gave none (twins when underweight). */
export function recommended(c: Cat, twins: boolean): Rec | null { return twins ? TWINS[c] ?? null : SINGLE[c]; }

/** Gain in the first trimester (to week 13): 0.5 to 2 kg (IOM). */
export const FIRST_TRI = { low: 0.5, high: 2 };
/** The recommended band at a week (0 to 40): straight lines from 0 to the end of the first trimester, then to the total at week 40. */
export function band(r: Rec, week: number) {
  const w = Math.max(0, Math.min(40, week));
  const at = (first: number, total: number) => (w <= 13 ? (first * w) / 13 : first + ((total - first) * (w - 13)) / 27);
  return { low: at(FIRST_TRI.low, r.low), high: at(FIRST_TRI.high, r.high) };
}
export type Status = 'below' | 'within' | 'above';
export function status(r: Rec, week: number, gainKg: number): Status {
  const b = band(r, week);
  return gainKg < b.low - 1e-9 ? 'below' : gainKg > b.high + 1e-9 ? 'above' : 'within';
}
export const toKg = (v: number, imperial: boolean) => (imperial ? v * LB : v);
export const heightCm = (v1: number, v2: number, imperial: boolean) => (imperial ? (v1 * 12 + v2) * 2.54 : v1);
