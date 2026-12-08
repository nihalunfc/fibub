// Plant watering schedule maths: next watering date from the last one and an interval in days, and the .ics file.
export const DAY = 86400000;
export type Plant = { name: string; every: number; last: string; note?: string };
export const parseDay = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
export const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);
export const todayUtc = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };

export type Row = { p: Plant; next: number; diff: number; state: 'overdue' | 'today' | 'soon' | 'later' };
/** Next date = last watered + every N days. diff = days from today (negative = overdue). Plants with a bad date or interval are left out. */
export function schedule(plants: Plant[], today: number): Row[] {
  const rows: Row[] = [];
  for (const p of plants) {
    const last = parseDay(p.last), n = Math.floor(Number(p.every));
    if (!Number.isFinite(last) || !(n >= 1 && n <= 365)) continue;
    const next = last + n * DAY, diff = Math.round((next - today) / DAY);
    rows.push({ p, next, diff, state: diff < 0 ? 'overdue' : diff === 0 ? 'today' : diff <= 3 ? 'soon' : 'later' });
  }
  return rows.sort((a, b) => a.next - b.next || a.p.name.localeCompare(b.p.name));
}
export const when = (diff: number) => diff < 0 ? `${-diff} day${diff === -1 ? '' : 's'} overdue` : diff === 0 ? 'today' : diff === 1 ? 'tomorrow' : `in ${diff} days`;

const esc = (s: string) => s.replace(/[\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, ' ');
/** One repeating all-day event per plant, starting on its next watering day (or today if overdue), repeating every N days. */
export function wateringIcs(rows: Row[], today: number, stamp: string): string {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub.com//Plant watering schedule//EN', 'CALSCALE:GREGORIAN'];
  rows.forEach((r, i) => {
    const start = Math.max(r.next, today), ymd = (t: number) => isoDay(t).replace(/-/g, '');
    L.push('BEGIN:VEVENT', `UID:${ymd(r.next)}-${i}-${r.p.every}-water@fibub.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(start)}`, `DTEND;VALUE=DATE:${ymd(start + DAY)}`,
      `RRULE:FREQ=DAILY;INTERVAL=${Math.floor(r.p.every)}`, `SUMMARY:${esc('Water ' + (r.p.name.trim() || 'plant'))}`,
      `DESCRIPTION:${esc(`Every ${r.p.every} day${r.p.every === 1 ? '' : 's'}.${r.p.note ? ' ' + r.p.note : ''} Made with fibub.com`)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
