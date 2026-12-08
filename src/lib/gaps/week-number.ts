// ISO 8601 and US-style (Sunday start) week numbers. Plain TypeScript, no DOM. Dates are year/month/day numbers (month 1-12).

const DAY = 86400000;
export const days = (y: number, m: number, d: number) => Math.floor(Date.UTC(y, m - 1, d) / DAY);
const fromDays = (n: number) => { const x = new Date(n * DAY); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
/** Day of the week, 1 = Monday ... 7 = Sunday. */
export const isoWeekday = (n: number) => ((((n + 3) % 7) + 7) % 7) + 1;
export const pad = (n: number) => String(n).padStart(2, '0');
export const fmt = (n: number) => { const x = fromDays(n); return `${String(x.y).padStart(4, '0')}-${pad(x.m)}-${pad(x.d)}`; };
export const parse = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim()); if (!m) return null; const n = days(+m[1], +m[2], +m[3]); return fmt(n) === s.trim() ? n : null; };
const monday = (n: number) => n - (isoWeekday(n) - 1);

/** ISO week-numbering year and week of a day number. The week with the year's first Thursday is week 1. */
export function isoWeek(n: number) {
  const thu = monday(n) + 3, y = fromDays(thu).y;
  return { year: y, week: Math.floor((thu - days(y, 1, 1)) / 7) + 1 };
}
/** 52 or 53. */
export function weeksInIsoYear(y: number) { return isoWeek(days(y, 12, 28)).week; }
/** Monday of ISO week `w` of year `y` (day number). */
export function isoWeekStart(y: number, w: number) { return monday(days(y, 1, 4)) + (w - 1) * 7; }

/** US-style: weeks start on Sunday and week 1 is the week with 1 January. Returns the week (1-54) and the Sunday that starts it. */
export function usWeek(n: number) {
  const y = fromDays(n).y, jan1 = days(y, 1, 1), sunJan1 = jan1 - (isoWeekday(jan1) % 7);
  const start = n - (isoWeekday(n) % 7);
  return { year: y, week: Math.floor((start - sunJan1) / 7) + 1, start };
}

/** Every ISO week of a year with its Monday and Sunday. */
export function listWeeks(y: number) {
  const k = weeksInIsoYear(y);
  return Array.from({ length: k }, (_, i) => { const s = isoWeekStart(y, i + 1); return { week: i + 1, start: s, end: s + 6 }; });
}
export const weekLabel = (y: number, w: number) => `${y}-W${pad(w)}`;
export const dayOfYear = (n: number) => n - days(fromDays(n).y, 1, 1) + 1;
export const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
