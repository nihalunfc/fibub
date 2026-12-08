// Pure maths for Life in weeks (#T2232). No DOM. Dates are 'YYYY-MM-DD' strings, worked in whole UTC days.
// One row per year of age, 52 weeks per row (the 52-week grid made popular by Tim Urban's "Your Life in Weeks").
// A row starts on a birthday; the leftover 1 or 2 days of each year join week 52.
export const WEEKS_PER_ROW = 52;
const DAY = 86400000;
export function parseDate(s: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  return Math.round(t / DAY);
}
export const fmtDay = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);
/** the day of the birthday at a given age (29 February falls on 28 February in other years) */
export function birthdayAt(birth: number, age: number): number {
  const b = new Date(birth * DAY);
  const y = b.getUTCFullYear() + age, mo = b.getUTCMonth();
  const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  return Math.round(Date.UTC(y, mo, Math.min(b.getUTCDate(), last)) / DAY);
}
/** whole years of age on a day */
export function ageOn(birth: number, day: number): number {
  let a = new Date(day * DAY).getUTCFullYear() - new Date(birth * DAY).getUTCFullYear();
  if (birthdayAt(birth, a) > day) a--;
  return a;
}
/** the grid cell (row = age, col = week 0..51) that holds a day */
export function cellOf(birth: number, day: number): { row: number; col: number } {
  const row = ageOn(birth, day);
  const col = Math.min(WEEKS_PER_ROW - 1, Math.floor((day - birthdayAt(birth, row)) / 7));
  return { row, col };
}
export type Out = { years: number; total: number; lived: number; left: number; pctLived: number; daysLived: number; age: number; weeksToBirthday: number; daysToBirthday: number; current: { row: number; col: number } };
/** lived = cells whose week has started by today (the current week counts as lived) */
export function calc(birthIso: string, todayIso: string, years: number): Out | { error: string } {
  const birth = parseDate(birthIso), today = parseDate(todayIso);
  if (birth === null) return { error: 'Birth date: pick a real date.' };
  if (today === null) return { error: 'Today: pick a real date.' };
  if (birth > today) return { error: 'Birth date: it is after today. Check the year.' };
  if (!Number.isFinite(years) || years < 1 || years > 130 || Math.round(years) !== years) return { error: 'Live to age: type a whole number from 1 to 130.' };
  const total = years * WEEKS_PER_ROW;
  const current = cellOf(birth, today);
  const lived = Math.min(total, current.row * WEEKS_PER_ROW + current.col + 1);
  const next = birthdayAt(birth, current.row + 1);
  return {
    years, total, lived, left: total - lived, pctLived: (lived / total) * 100, daysLived: today - birth, age: current.row,
    weeksToBirthday: Math.ceil((next - today) / 7), daysToBirthday: next - today, current,
  };
}
