// Pet health record maths (no DOM): next-due status, weights, .ics.
import { DAY, parseDay, isoDay } from './warranty-tracker';
export { DAY, parseDay, isoDay };
export const KINDS = ['Vaccine', 'Medicine', 'Vet visit', 'Weight', 'Other'] as const;
export type Kind = (typeof KINDS)[number];
export type Rec = { pet: string; kind: Kind; date: string; note: string; next: string; weight: number };
export const SOON_DAYS = 30;
const key = (r: Rec) => [r.pet, r.kind, r.note].map((s) => s.trim().toLowerCase()).join('|');
export type Due = { r: Rec; end: number; left: number; state: 'overdue' | 'soon' | 'later' };
/** Next-due dates, soonest first. A due date is left out when a newer record of the same pet, kind and note exists. */
export function dues(rs: Rec[], today: number): Due[] {
  const out: Due[] = [];
  for (const r of rs) {
    const end = parseDay(r.next); if (!Number.isFinite(end)) continue;
    const d0 = parseDay(r.date);
    if (rs.some((o) => o !== r && key(o) === key(r) && parseDay(o.date) > d0)) continue;
    const left = Math.round((end - today) / DAY);
    out.push({ r, end, left, state: left < 0 ? 'overdue' : left <= SOON_DAYS ? 'soon' : 'later' });
  }
  return out.sort((a, b) => a.end - b.end);
}
export type WeightLine = { pet: string; first: number; latest: number; change: number; n: number };
export function weights(rs: Rec[]): WeightLine[] {
  const by = new Map<string, Rec[]>();
  for (const r of rs) if (r.kind === 'Weight' && r.weight > 0 && Number.isFinite(parseDay(r.date))) { const k = r.pet.trim() || 'My pet'; by.set(k, [...(by.get(k) || []), r]); }
  return [...by].map(([pet, l]) => { l.sort((a, b) => parseDay(a.date) - parseDay(b.date)); const first = l[0].weight, latest = l[l.length - 1].weight; return { pet, first, latest, change: Math.round((latest - first) * 100) / 100, n: l.length }; });
}
const esc = (s: string) => s.replace(/[\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, ' ');
export function petIcs(ds: Due[], today: number, lead: number, stamp: string): string {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub.com//Pet health record//EN', 'CALSCALE:GREGORIAN'];
  const ymd = (t: number) => isoDay(t).replace(/-/g, '');
  const ld = Math.max(0, Math.min(60, Math.floor(lead) || 0));
  ds.filter((d) => d.end >= today).forEach((d, i) => {
    const pet = d.r.pet.trim() || 'My pet', what = d.r.note.trim() || d.r.kind;
    L.push('BEGIN:VEVENT', `UID:${ymd(d.end)}-${i}-pet@fibub.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(d.end)}`, `DTEND;VALUE=DATE:${ymd(d.end + DAY)}`,
      `SUMMARY:${esc(`${pet}: ${what} due`)}`, `DESCRIPTION:${esc(`${d.r.kind} for ${pet}. Check with your vet for the right date. Made with fibub.com`)}`, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(`${pet}: ${what} due ${isoDay(d.end)}`)}`, `TRIGGER:-P${ld}D`, 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
