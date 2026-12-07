// Notice period dates and pay in lieu. Plain TypeScript, no DOM. Dates are UTC ms; uses the helpers of the business days tool.
import { DAY, dow, isWorking, countBetween, type Rules } from './business-days-calculator';
export type Unit = 'days' | 'weeks' | 'months';
export type Count = 'calendar' | 'working';

export function addMonths(ms: number, m: number): number {
  const d = new Date(ms), y = d.getUTCFullYear(), mo = d.getUTCMonth() + m, day = d.getUTCDate();
  const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  return Date.UTC(y, mo, Math.min(day, last));
}
/** The last day of the notice. Notice starts the day after it is given, so 1 week from Monday ends next Monday. */
export function noticeEnd(start: number, amount: number, unit: Unit, count: Count, r: Rules): number {
  if (unit === 'months') return addMonths(start, amount);
  if (count === 'calendar') return start + amount * (unit === 'weeks' ? 7 : 1) * DAY;
  const perWeek = 7 - r.weekend.length;
  let left = unit === 'weeks' ? amount * perWeek : amount, t = start, guard = 0;
  if (perWeek <= 0) return NaN;
  while (left > 0) { t += DAY; if (isWorking(t, r)) left--; if (++guard > 100000) return NaN; }
  return t;
}
/** The last day you actually work: the notice end, or the working day before it if that is a weekend or holiday. */
export function lastWorkingDay(end: number, r: Rules): number {
  let t = end, guard = 0;
  while (!isWorking(t, r)) { t -= DAY; if (++guard > 400) return NaN; }
  return t;
}
export function check(amount: number, start: number): string | null {
  if (Number.isNaN(start)) return 'Pick the date you hand in your notice.';
  if (!Number.isFinite(amount) || amount <= 0 || !Number.isInteger(amount)) return 'Type the notice as a whole number above 0, for example 4 weeks.';
  if (amount > 1000) return 'That is a very long notice. Try 1,000 or fewer.';
  return null;
}
/** Pay for the working days of notice you are bought out of. Daily rate = annual pay / (working days a week x 52). */
export function buyOut(annual: number, start: number, end: number, r: Rules, daysOverride: number | null) {
  const perWeek = 7 - r.weekend.length;
  const days = countBetween(start, end, r, false).days;
  const daily = perWeek > 0 ? annual / (perWeek * 52) : NaN;
  const used = daysOverride === null ? days : Math.min(daysOverride, days);
  return { days, daily, used, pay: daily * used, ok: perWeek > 0 };
}
export const weekday = (ms: number) => dow(ms);
