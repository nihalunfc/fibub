// Warranty tracker maths: end date = purchase date + N months (a month-end purchase moves to the month's last day), days left, status, .ics.
export const DAY = 86400000;
export type Item = { name: string; bought: string; months: number; lead: number };
export const parseDay = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
export const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);
export const todayUtc = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
export function addMonths(t: number, k: number) {
  const d = new Date(t), m = d.getUTCMonth() + k, y = d.getUTCFullYear() + Math.floor(m / 12), mm = ((m % 12) + 12) % 12;
  return Date.UTC(y, mm, Math.min(d.getUTCDate(), new Date(Date.UTC(y, mm + 1, 0)).getUTCDate()));
}
export type Row = { it: Item; end: number; left: number; state: 'expired' | 'soon' | 'active' };
/** Warranties ending within SOON days are "ending soon". Items with a bad date or length (1 to 600 months) are left out. */
export const SOON = 60;
export function rows(items: Item[], today: number): Row[] {
  const out: Row[] = [];
  for (const it of items) {
    const b = parseDay(it.bought), n = Math.floor(Number(it.months));
    if (!Number.isFinite(b) || !(n >= 1 && n <= 600)) continue;
    const end = addMonths(b, n), left = Math.round((end - today) / DAY);
    out.push({ it, end, left, state: left < 0 ? 'expired' : left <= SOON ? 'soon' : 'active' });
  }
  return out.sort((a, b) => a.end - b.end);
}
export const leftText = (left: number) => left < 0 ? `ended ${-left} day${left === -1 ? '' : 's'} ago` : left === 0 ? 'ends today' : `${left} day${left === 1 ? '' : 's'} left`;
const esc = (s: string) => s.replace(/[\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, ' ');
/** One all-day event on each end date, with an alarm `lead` days before. Ended warranties are left out. */
export function warrantyIcs(rs: Row[], today: number, stamp: string): string {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub.com//Warranty tracker//EN', 'CALSCALE:GREGORIAN'];
  const ymd = (t: number) => isoDay(t).replace(/-/g, '');
  rs.filter((r) => r.end >= today).forEach((r, i) => {
    const lead = Math.max(0, Math.min(365, Math.floor(Number(r.it.lead)) || 0)), nm = r.it.name.trim() || 'Item';
    L.push('BEGIN:VEVENT', `UID:${ymd(r.end)}-${i}-warranty@fibub.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(r.end)}`, `DTEND;VALUE=DATE:${ymd(r.end + DAY)}`,
      `SUMMARY:${esc(nm + ' warranty ends')}`, `DESCRIPTION:${esc(`Bought ${r.it.bought}, ${r.it.months} month warranty. Make any claim before this date. Made with fibub.com`)}`, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(nm + ' warranty ends ' + isoDay(r.end))}`, `TRIGGER:-P${lead}D`, 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
