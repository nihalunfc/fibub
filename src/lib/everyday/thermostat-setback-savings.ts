// Thermostat setback savings by a simple degree-hours model. Plain maths, no DOM.
// saving % = k x (sum of degrees x hours) / 8, where k is the % saved per degree F held for 8 hours a day.
export const F_PER_C = 1.8;
export const DEFAULT_K_PER_F = 1; // % per degree F per 8 h a day: an editable rule of thumb, not a measured value

export interface Setback { degrees: number; hours: number; }

/** Degree-hours a day, in the unit the degrees were given in. */
export const degreeHours = (s: Setback[]) => s.reduce((t, x) => t + x.degrees * x.hours, 0);

/**
 * Yearly saving. degrees are in `unit`; kPerUnit is the % per degree (in that unit) per 8 h.
 * Returns null for unusable input (negative or non-numeric numbers, more than 24 h in a day).
 */
export function setbackSavings(s: Setback[], kPerUnit: number, yearlyBill: number) {
  if (!Number.isFinite(kPerUnit) || kPerUnit < 0 || !Number.isFinite(yearlyBill) || yearlyBill < 0) return null;
  if (s.some((x) => !Number.isFinite(x.degrees) || !Number.isFinite(x.hours) || x.degrees < 0 || x.hours < 0)) return null;
  const hours = s.reduce((t, x) => t + x.hours, 0);
  if (hours > 24) return null;
  const dh = degreeHours(s);
  const pct = Math.min(100, (kPerUnit * dh) / 8);
  return { hours, degreeHours: dh, pct, saving: (yearlyBill * pct) / 100, newBill: yearlyBill * (1 - pct / 100) };
}
