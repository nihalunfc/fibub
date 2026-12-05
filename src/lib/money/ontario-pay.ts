// Ontario minimum wage and overtime (Employment Standards Act, 2000), plus the federal minimum wage.
// Sources (checked 2026-12-05): ontario.ca/minimumwage (from 1 Oct 2026: general 17.95, student 16.90, homeworker 19.70;
// previous rates 17.60, 16.60, 19.35), ontario.ca "Your guide to the ESA: Overtime pay" (over 44 hours a week at 1.5 times;
// averaging agreement over 2 to 4 weeks; salaried: weekly pay / 44), canada.ca ESDC news release of 24 March 2026
// (federal minimum wage 18.15 from 1 April 2026).
export const ON_MIN = {
  general: { now: 17.95, before: 17.60, label: 'General' },
  student: { now: 16.90, before: 16.60, label: 'Student (under 18, up to 28 hours a week in school, or any hours in breaks)' },
  homeworker: { now: 19.70, before: 19.35, label: 'Homeworker' },
} as const;
export type MinKind = keyof typeof ON_MIN;
export const FED_MIN = 18.15;
export const OT_AFTER = 44, OT_MULT = 1.5;
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;

/** Regular and overtime hours for the weeks given. With averaging the overtime is judged over all weeks together. */
export function splitHours(weeks: number[], averaging: boolean, after = OT_AFTER) {
  const w = weeks.map(pos);
  const total = w.reduce((a, b) => a + b, 0);
  const ot = averaging ? pos(total - after * w.length) : w.reduce((a, h) => a + pos(h - after), 0);
  return { total, ot, regular: total - ot, perWeek: w.map((h) => pos(h - after)) };
}
export interface OtInput { rate: number; weeks: number[]; averaging: boolean; mult?: number; paid?: number }
export function ontarioPay(i: OtInput) {
  const mult = i.mult ?? OT_MULT, rate = pos(i.rate);
  const h = splitHours(i.weeks, i.averaging);
  const regularPay = r2(h.regular * rate), otPay = r2(h.ot * rate * mult);
  const expected = r2(regularPay + otPay);
  const paid = i.paid === undefined || i.paid < 0 || !isFinite(i.paid) ? null : r2(i.paid);
  return { ...h, regularPay, otPay, expected, paid, short: paid === null ? null : r2(expected - paid), otRate: r2(rate * mult) };
}
/** Is the hourly rate at or above the minimum? */
export function belowMinimum(rate: number, kind: MinKind, federal = false) {
  const min = federal ? Math.max(FED_MIN, ON_MIN[kind].now) : ON_MIN[kind].now;
  return { min, below: rate > 0 && rate < min, gap: r2(pos(min - rate)) };
}
/** Regular hourly rate from a fixed weekly salary: weekly pay divided by 44 (ESA overtime guide). */
export const salaryRate = (weekly: number) => r2(pos(weekly) / OT_AFTER);
