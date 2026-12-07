// Business-day maths and public holiday lists (2026 and 2027). Plain TypeScript, no DOM. Dates are ISO strings, worked in UTC.
export type Region = 'none' | 'ca-fed' | 'ca-on' | 'us' | 'uk' | 'in';
export type Holiday = { date: string; name: string };
export const DAY = 86400000;
export const WEEKENDS: Record<string, { name: string; days: number[] }> = {
  'sat-sun': { name: 'Saturday and Sunday', days: [6, 0] },
  'fri-sat': { name: 'Friday and Saturday (Gulf states)', days: [5, 6] },
  sun: { name: 'Sunday only', days: [0] },
  none: { name: 'No weekend (7-day week)', days: [] },
};
export const REGIONS: Record<Region, { name: string; source: string; checked: string; years: number[] }> = {
  none: { name: 'No public holidays', source: '', checked: '', years: [] },
  'ca-fed': { name: 'Canada (federal)', source: 'canada.ca, "Federal public holidays and observances" and the Canada Labour Code statutory holidays', checked: 'not re-checked online on 2026-12-05 (site unreachable from the build environment)', years: [2026, 2027] },
  'ca-on': { name: 'Canada (Ontario)', source: 'ontario.ca, "Public holidays" (Employment Standards Act guide)', checked: 'not re-checked online on 2026-12-05 (site unreachable from the build environment)', years: [2026, 2027] },
  us: { name: 'USA (federal)', source: 'opm.gov, "Federal holidays" (5 U.S.C. 6103), with Friday or Monday observed dates', checked: 'not re-checked online on 2026-12-05 (site unreachable from the build environment)', years: [2026, 2027] },
  uk: { name: 'UK (England and Wales)', source: 'gov.uk/bank-holidays', checked: 'not re-checked online on 2026-12-05 (site unreachable from the build environment)', years: [2026, 2027] },
  in: { name: 'India (national gazetted)', source: 'Ministry of Personnel, Public Grievances and Pensions (DoPT) list of central government holidays, doptcirculars.nic.in', checked: '2026 entered as published; 2027 not yet published when this was written, so only fixed-date holidays are listed (add the rest as custom holidays). Moon-dependent dates can move by a day', years: [2026] },
};
const H = (date: string, name: string): Holiday => ({ date, name });
export const HOLIDAYS: Record<Region, Holiday[]> = {
  none: [],
  'ca-fed': [
    H('2026-01-01', "New Year's Day"), H('2026-04-03', 'Good Friday'), H('2026-05-18', 'Victoria Day'), H('2026-07-01', 'Canada Day'), H('2026-09-07', 'Labour Day'), H('2026-09-30', 'National Day for Truth and Reconciliation'), H('2026-10-12', 'Thanksgiving'), H('2026-11-11', 'Remembrance Day'), H('2026-12-25', 'Christmas Day'), H('2026-12-26', 'Boxing Day'),
    H('2027-01-01', "New Year's Day"), H('2027-03-26', 'Good Friday'), H('2027-05-24', 'Victoria Day'), H('2027-07-01', 'Canada Day'), H('2027-09-06', 'Labour Day'), H('2027-09-30', 'National Day for Truth and Reconciliation'), H('2027-10-11', 'Thanksgiving'), H('2027-11-11', 'Remembrance Day'), H('2027-12-25', 'Christmas Day'), H('2027-12-26', 'Boxing Day'),
  ],
  'ca-on': [
    H('2026-01-01', "New Year's Day"), H('2026-02-16', 'Family Day'), H('2026-04-03', 'Good Friday'), H('2026-05-18', 'Victoria Day'), H('2026-07-01', 'Canada Day'), H('2026-09-07', 'Labour Day'), H('2026-10-12', 'Thanksgiving'), H('2026-12-25', 'Christmas Day'), H('2026-12-26', 'Boxing Day'),
    H('2027-01-01', "New Year's Day"), H('2027-02-15', 'Family Day'), H('2027-03-26', 'Good Friday'), H('2027-05-24', 'Victoria Day'), H('2027-07-01', 'Canada Day'), H('2027-09-06', 'Labour Day'), H('2027-10-11', 'Thanksgiving'), H('2027-12-25', 'Christmas Day'), H('2027-12-26', 'Boxing Day'),
  ],
  us: [
    H('2026-01-01', "New Year's Day"), H('2026-01-19', 'Martin Luther King Jr. Day'), H('2026-02-16', "Washington's Birthday"), H('2026-05-25', 'Memorial Day'), H('2026-06-19', 'Juneteenth'), H('2026-07-03', 'Independence Day (observed)'), H('2026-09-07', 'Labor Day'), H('2026-10-12', 'Columbus Day'), H('2026-11-11', 'Veterans Day'), H('2026-11-26', 'Thanksgiving Day'), H('2026-12-25', 'Christmas Day'),
    H('2027-01-01', "New Year's Day"), H('2027-01-18', 'Martin Luther King Jr. Day'), H('2027-02-15', "Washington's Birthday"), H('2027-05-31', 'Memorial Day'), H('2027-06-18', 'Juneteenth (observed)'), H('2027-07-05', 'Independence Day (observed)'), H('2027-09-06', 'Labor Day'), H('2027-10-11', 'Columbus Day'), H('2027-11-11', 'Veterans Day'), H('2027-11-25', 'Thanksgiving Day'), H('2027-12-24', 'Christmas Day (observed)'), H('2027-12-31', "New Year's Day 2028 (observed; 1 January 2028 is a Saturday)"),
  ],
  uk: [
    H('2026-01-01', "New Year's Day"), H('2026-04-03', 'Good Friday'), H('2026-04-06', 'Easter Monday'), H('2026-05-04', 'Early May bank holiday'), H('2026-05-25', 'Spring bank holiday'), H('2026-08-31', 'Summer bank holiday'), H('2026-12-25', 'Christmas Day'), H('2026-12-28', 'Boxing Day (substitute day)'),
    H('2027-01-01', "New Year's Day"), H('2027-03-26', 'Good Friday'), H('2027-03-29', 'Easter Monday'), H('2027-05-03', 'Early May bank holiday'), H('2027-05-31', 'Spring bank holiday'), H('2027-08-30', 'Summer bank holiday'), H('2027-12-27', 'Christmas Day (substitute day)'), H('2027-12-28', 'Boxing Day (substitute day)'),
  ],
  in: [
    H('2026-01-26', 'Republic Day'), H('2026-03-04', 'Holi'), H('2026-03-21', 'Id-ul-Fitr (moon-dependent)'), H('2026-03-31', 'Mahavir Jayanti'), H('2026-04-03', 'Good Friday'), H('2026-05-01', 'Buddha Purnima'), H('2026-05-27', 'Id-ul-Zuha / Bakrid (moon-dependent)'), H('2026-06-26', 'Muharram (moon-dependent)'), H('2026-08-15', 'Independence Day'), H('2026-08-26', 'Milad-un-Nabi (moon-dependent)'), H('2026-09-04', 'Janmashtami'), H('2026-10-02', 'Mahatma Gandhi Jayanti'), H('2026-10-20', 'Dussehra'), H('2026-11-08', 'Diwali'), H('2026-11-24', 'Guru Nanak Jayanti'), H('2026-12-25', 'Christmas Day'),
    H('2027-01-26', 'Republic Day'), H('2027-08-15', 'Independence Day'), H('2027-10-02', 'Mahatma Gandhi Jayanti'), H('2027-12-25', 'Christmas Day'),
  ],
};

export const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export function parseIso(s: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return NaN;
  const ms = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  return iso(ms) === s.trim() ? ms : NaN;
}
export const dow = (ms: number) => new Date(ms).getUTCDay();
export const DAYNAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const label = (ms: number) => `${DAYNAMES[dow(ms)]} ${iso(ms)}`;

/** Read typed holidays: one per line, a date as YYYY-MM-DD, optional name after it. */
export function parseHolidays(text: string): { set: Set<number>; bad: string[] } {
  const set = new Set<number>(), bad: string[] = [];
  for (const raw of text.split(/\n|;/)) {
    const line = raw.trim(); if (!line) continue;
    const ms = parseIso(line.slice(0, 10));
    if (Number.isNaN(ms)) bad.push(line); else set.add(ms);
  }
  return { set, bad };
}
export function holidaySet(region: Region, custom: Set<number>): Set<number> {
  const s = new Set<number>(custom);
  for (const h of HOLIDAYS[region]) s.add(parseIso(h.date));
  return s;
}
export type Rules = { weekend: number[]; holidays: Set<number> };
export const isWorking = (ms: number, r: Rules) => !r.weekend.includes(dow(ms)) && !r.holidays.has(ms);

/** Working days from a to b. Both ends counted when `inclusive`; otherwise the start day is not counted. Order does not matter. */
export function countBetween(a: number, b: number, r: Rules, inclusive = true): { days: number; weekendDays: number; holidayDays: number; total: number } {
  const [s, e] = a <= b ? [a, b] : [b, a];
  let days = 0, weekendDays = 0, holidayDays = 0, total = 0;
  for (let t = s; t <= e; t += DAY) {
    if (!inclusive && t === s) continue;
    total++;
    if (r.weekend.includes(dow(t))) weekendDays++;
    else if (r.holidays.has(t)) holidayDays++;
    else days++;
  }
  return { days, weekendDays, holidayDays, total };
}
/** The date n working days after (or before, when n is negative) the start. The start day itself is never counted. */
export function addWorking(start: number, n: number, r: Rules): number {
  const step = n < 0 ? -DAY : DAY;
  let left = Math.abs(n), t = start;
  if (left > 0 && r.weekend.length >= 7) return NaN;
  let guard = 0;
  while (left > 0) { t += step; if (isWorking(t, r)) left--; if (++guard > 400000) return NaN; }
  return t;
}
