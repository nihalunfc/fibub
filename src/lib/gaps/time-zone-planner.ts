// Time zone planner: for one day, which half-hour slots fall inside each person's working hours, the best overlaps,
// a copyable line and an .ics file. Plain TypeScript, no DOM; daylight saving comes from the browser's Intl data.
export type Person = { tz: string; name: string; start: number; end: number }; // start and end in minutes after midnight
export type Cell = { min: number; day: number; work: boolean }; // local minutes after midnight, day offset from the date, in working hours
export type Slot = { at: number; cells: Cell[]; count: number };

/** Offset of a zone from UTC in minutes at an instant. */
export function offsetMin(tz: string, at: Date): number {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(at);
  const g = (t: string) => +p.find((x) => x.type === t)!.value;
  return Math.round((Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second')) - Math.floor(at.getTime() / 1000) * 1000) / 60000);
}
/** The instant when a wall clock in `tz` reads y-m-d h:min (two passes cover daylight-saving changes). */
export function zonedToUtc(tz: string, y: number, mo: number, d: number, h: number, mi: number): number {
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  let t = wall - offsetMin(tz, new Date(wall)) * 60000;
  t = wall - offsetMin(tz, new Date(t)) * 60000;
  return t;
}
export const parseDate = (s: string): [number, number, number] | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3], t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? [y, mo, d] : null;
};
/** "Asia/Kolkata" -> "Kolkata", "America/Argentina/Buenos_Aires" -> "Buenos Aires". */
export const cityName = (tz: string) => tz.split('/').pop()!.replace(/_/g, ' ');
/** "09:30" -> 570, or null. */
export const parseHm = (s: string): number | null => { const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim()); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
export const fmtHm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

/** Is a slot of `len` minutes starting at local minute `m` inside start..end? (end <= start means overnight.) */
export function inHours(m: number, len: number, start: number, end: number): boolean {
  if (start === end) return true;
  if (start < end) return m >= start && m + len <= end;
  return m >= start || m + len <= end;
}

/** 48 half-hour slots from midnight on `date` in the zone of the first person; for each, every person's local time and whether it is a working time. */
export function grid(date: string, people: Person[], len = 30): Slot[] {
  const d = parseDate(date);
  if (!d || !people.length) return [];
  const t0 = zonedToUtc(people[0].tz, d[0], d[1], d[2], 0, 0);
  const dayStart = (tz: string) => zonedToUtc(tz, d[0], d[1], d[2], 0, 0);
  const out: Slot[] = [];
  for (let i = 0; i < 1440 / len; i++) {
    const at = t0 + i * len * 60000;
    const cells = people.map((p) => {
      const o = offsetMin(p.tz, new Date(at));
      const local = Math.floor(at / 60000) + o; // minutes since epoch on the local wall clock
      const dayOf = Math.floor(local / 1440), min = local - dayOf * 1440;
      const base = Math.floor((Math.floor(dayStart(p.tz) / 60000) + offsetMin(p.tz, new Date(dayStart(p.tz)))) / 1440);
      return { min, day: dayOf - base, work: inHours(min, len, p.start, p.end) };
    });
    out.push({ at, cells, count: cells.filter((c) => c.work).length });
  }
  return out;
}

/** Runs of consecutive slots where the most people (all, if anyone's hours overlap) are in working hours. */
export function bestRuns(slots: Slot[], people: number): { from: number; to: number; count: number; all: boolean }[] {
  if (!slots.length) return [];
  const best = Math.max(...slots.map((s) => s.count));
  if (best === 0) return [];
  const runs: { from: number; to: number; count: number; all: boolean }[] = [];
  let cur: { from: number; to: number; count: number; all: boolean } | null = null;
  for (let i = 0; i < slots.length; i++) {
    if (slots[i].count === best) { if (cur) cur.to = i; else cur = { from: i, to: i, count: best, all: best === people }; }
    else if (cur) { runs.push(cur); cur = null; }
  }
  if (cur) runs.push(cur);
  return runs;
}

const dayFmt = (tz: string, at: number) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(at)).replace(',', '');
/** Local time as H:MM (24 hour) in a zone. */
export function timeIn(tz: string, at: number): string {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', hour: 'numeric', minute: '2-digit' }).formatToParts(new Date(at));
  return `${+p.find((x) => x.type === 'hour')!.value}:${p.find((x) => x.type === 'minute')!.value}`;
}
/** "Wed 9 Dec, 9:30 Toronto / 20:00 Kolkata / 18:30 Dubai (+1 day marks another date)". */
export function shareLine(at: number, people: Person[]): string {
  if (!people.length) return '';
  const first = people[0], firstDay = dayFmt(first.tz, at);
  const parts = people.map((p, i) => {
    let s = `${timeIn(p.tz, at)} ${p.name}`;
    if (i > 0) { const dd = dayFmt(p.tz, at); if (dd !== firstDay) s += ` (${dd})`; }
    return s;
  });
  return `${firstDay}, ${parts.join(' / ')}`;
}

const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
/** A one-event calendar file in UTC, so every calendar shows it at the right local time. */
export function ics(at: number, minutes: number, title: string, description: string, now = Date.now()): string {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub.com//Time zone planner//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${stamp(at)}-${minutes}@fibub.com`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(at)}`, `DTEND:${stamp(at + minutes * 60000)}`,
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(description)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}

/** Friendly search over zone ids and a few country words. */
export const ALIASES: Record<string, string> = { india: 'Asia/Kolkata', mumbai: 'Asia/Kolkata', delhi: 'Asia/Kolkata', uk: 'Europe/London', uae: 'Asia/Dubai', dubai: 'Asia/Dubai', 'new york': 'America/New_York', 'los angeles': 'America/Los_Angeles', vancouver: 'America/Vancouver', calgary: 'America/Edmonton', 'saudi arabia': 'Asia/Riyadh', qatar: 'Asia/Qatar', kuwait: 'Asia/Kuwait', bahrain: 'Asia/Bahrain', oman: 'Asia/Muscat', sydney: 'Australia/Sydney', 'san francisco': 'America/Los_Angeles' };
export function searchZones(all: string[], q: string, max = 12): string[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const hits: string[] = [];
  for (const [k, v] of Object.entries(ALIASES)) if (k.includes(s) && all.includes(v) && !hits.includes(v)) hits.push(v);
  for (const z of all) if (!hits.includes(z) && z.toLowerCase().replace(/_/g, ' ').includes(s)) hits.push(z);
  return hits.slice(0, max);
}
