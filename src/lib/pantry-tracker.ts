// Pantry tracker maths (no DOM): days left, status, CSV and .ics.
import { DAY, parseDay, isoDay } from './warranty-tracker';
export { DAY, parseDay, isoDay };
export type Where = 'pantry' | 'fridge' | 'freezer';
export type Pitem = { name: string; where: Where; date: string; kind: 'use' | 'best'; qty: string };
export type Prow = { it: Pitem; left: number | null; state: 'expired' | 'soon' | 'ok' | 'none'; end: number };
export const SOON_DAYS = 7;
export function prows(items: Pitem[], today: number): Prow[] {
  const out = items.filter((it) => it.name.trim()).map((it) => {
    const end = parseDay(it.date);
    if (!Number.isFinite(end)) return { it, left: null, state: 'none' as const, end: Infinity };
    const left = Math.round((end - today) / DAY);
    return { it, left, end, state: (left < 0 ? 'expired' : left <= SOON_DAYS ? 'soon' : 'ok') as Prow['state'] };
  });
  return out.sort((a, b) => a.end - b.end);
}
export const leftText = (l: number | null) => l === null ? 'no date' : l < 0 ? `${-l} day${l === -1 ? '' : 's'} ago` : l === 0 ? 'today' : `${l} day${l === 1 ? '' : 's'} left`;
const cell = (s: string) => { let t = String(s); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
export function pantryCsv(rs: Prow[]): string {
  const L = [['Item', 'Where', 'Quantity', 'Date type', 'Date', 'Days left', 'Status'].join(',')];
  rs.forEach((r) => L.push([r.it.name, r.it.where, r.it.qty, r.it.kind === 'use' ? 'Use by' : 'Best before', r.it.date, r.left === null ? '' : String(r.left), r.state].map(cell).join(',')));
  return L.join('\r\n') + '\r\n';
}
const esc = (s: string) => s.replace(/[\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, ' ');
/** All-day event on each date (today or later) with an alarm `lead` days before. */
export function pantryIcs(rs: Prow[], today: number, lead: number, stamp: string): string {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub.com//Pantry tracker//EN', 'CALSCALE:GREGORIAN'];
  const ymd = (t: number) => isoDay(t).replace(/-/g, '');
  const ld = Math.max(0, Math.min(30, Math.floor(lead) || 0));
  rs.filter((r) => r.left !== null && r.left >= 0).forEach((r, i) => {
    const nm = r.it.name.trim(), what = r.it.kind === 'use' ? 'use by' : 'best before';
    L.push('BEGIN:VEVENT', `UID:${ymd(r.end)}-${i}-pantry@fibub.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(r.end)}`, `DTEND;VALUE=DATE:${ymd(r.end + DAY)}`,
      `SUMMARY:${esc(`${nm}: ${what} date`)}`, `DESCRIPTION:${esc(`Kept in the ${r.it.where}. Check the pack for the exact date. Made with fibub.com`)}`, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(nm + ' ' + what + ' ' + isoDay(r.end))}`, `TRIGGER:-P${ld}D`, 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
