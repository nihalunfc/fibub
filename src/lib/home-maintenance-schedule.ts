// Home maintenance schedule: next due date = last done + interval in months (blank last done = due today), status, .ics with a repeat.
import { DAY, parseDay, isoDay, addMonths } from './warranty-tracker';
export { DAY, parseDay, isoDay, addMonths };
export type Task = { name: string; months: number; last: string };
export const SOON = 14;
/** Starting list. Intervals are common guidance; the maker's manual or your local rules come first. */
export const DEFAULTS: Task[] = [
  { name: 'Test smoke and carbon monoxide alarms', months: 1, last: '' },
  { name: 'Replace furnace or air-conditioner filter', months: 3, last: '' },
  { name: 'Test GFCI / RCD trip buttons', months: 3, last: '' },
  { name: 'Clean gutters and downpipes', months: 6, last: '' },
  { name: 'Replace fridge water filter', months: 6, last: '' },
  { name: 'Replace smoke alarm batteries (not sealed 10-year alarms)', months: 12, last: '' },
  { name: 'Service boiler or furnace', months: 12, last: '' },
  { name: 'Clean dryer vent and duct', months: 12, last: '' },
  { name: 'Drain a little from the water heater', months: 12, last: '' },
  { name: 'Check roof, caulk and window seals', months: 12, last: '' },
  { name: 'Replace smoke alarms (check the date on the back)', months: 120, last: '' },
];
export type Row = { t: Task; due: number; left: number; state: 'overdue' | 'soon' | 'later' };
export function rows(tasks: Task[], today: number): Row[] {
  const out: Row[] = [];
  for (const t of tasks) {
    const n = Math.floor(Number(t.months));
    if (!(n >= 1 && n <= 600)) continue;
    let due = today;
    if (t.last) { const l = parseDay(t.last); if (!Number.isFinite(l)) continue; due = addMonths(l, n); }
    const left = Math.round((due - today) / DAY);
    out.push({ t, due, left, state: left < 0 ? 'overdue' : left <= SOON ? 'soon' : 'later' });
  }
  return out.sort((a, b) => a.due - b.due);
}
export const leftText = (left: number) => left < 0 ? `${-left} day${left === -1 ? '' : 's'} overdue` : left === 0 ? 'due today' : `in ${left} day${left === 1 ? '' : 's'}`;
export const everyText = (m: number) => m % 12 === 0 ? `${m / 12} year${m === 12 ? '' : 's'}` : `${m} month${m === 1 ? '' : 's'}`;
const esc = (s: string) => s.replace(/[\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, ' ');
/** One all-day event per task on its next due date (today if overdue), repeating every interval for about five years, with an alarm 3 days before. */
export function maintenanceIcs(rs: Row[], today: number, stamp: string): string {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub.com//Home maintenance schedule//EN', 'CALSCALE:GREGORIAN'];
  const ymd = (t: number) => isoDay(t).replace(/-/g, '');
  rs.forEach((r, i) => {
    const start = Math.max(r.due, today), n = Math.floor(r.t.months), count = Math.max(1, Math.floor(60 / n)), nm = r.t.name.trim() || 'Home task';
    L.push('BEGIN:VEVENT', `UID:${ymd(start)}-${i}-home@fibub.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(start)}`, `DTEND;VALUE=DATE:${ymd(start + DAY)}`,
      ...(count > 1 ? [`RRULE:FREQ=MONTHLY;INTERVAL=${n};COUNT=${count}`] : []),
      `SUMMARY:${esc(nm)}`, `DESCRIPTION:${esc(`Repeats every ${everyText(n)}. Check the maker's manual for your home. Made with fibub.com`)}`, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(nm)}`, 'TRIGGER:-P3D', 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
