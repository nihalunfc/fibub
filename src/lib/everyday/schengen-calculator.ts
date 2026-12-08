// Schengen 90/180-day rule maths. Plain TypeScript, no DOM. Days are whole UTC days (entry and exit days both count as days in the area).
export type Trip = { entry: number; exit: number };
export const LIMIT = 90;
export const WINDOW = 180;
const DAY = 86400000;

/** "2026-12-08" to a day number (days since 1970-01-01), or NaN. */
export function toDay(iso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return NaN;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  return d.getUTCMonth() === +m[2] - 1 ? Math.round(t / DAY) : NaN;
}
export function toIso(day: number): string { return new Date(day * DAY).toISOString().slice(0, 10); }

/** Every day spent in the area, as a set (overlapping trips count each day once). */
export function presence(trips: Trip[]): Set<number> {
  const s = new Set<number>();
  for (const t of trips) for (let d = t.entry; d <= t.exit; d++) s.add(d);
  return s;
}
/** Days spent in the 180 days that end on `ref` (ref included). */
export function usedOn(s: Set<number>, ref: number): number {
  let n = 0;
  for (let d = ref - WINDOW + 1; d <= ref; d++) if (s.has(d)) n++;
  return n;
}
/** How many days in a row you may stay if you enter on `entry`, given the other days in `s`. 0 when you may not enter. */
export function maxStay(s: Set<number>, entry: number, cap = WINDOW): number {
  const added = new Set(s);
  let n = 0;
  for (let k = 0; k < cap; k++) {
    added.add(entry + k);
    if (usedOn(added, entry + k) > LIMIT) break;
    n++;
  }
  return n;
}
/** The first day from `from` on when you could enter and stay `want` days without breaking the rule (searches a year ahead). */
export function earliestEntry(s: Set<number>, from: number, want: number): number | null {
  for (let e = from; e <= from + 365; e++) if (maxStay(s, e, want) >= want) return e;
  return null;
}
/** First day inside each trip on which the 180-day total goes over 90, or null. */
export function overstay(s: Set<number>, t: Trip): number | null {
  for (let d = t.entry; d <= t.exit; d++) if (usedOn(s, d) > LIMIT) return d;
  return null;
}

export type Result =
  | { ok: false; msg: string }
  | { ok: true; used: number; left: number; windowStart: number; stay: number; latestExit: number | null; earliest: number | null; over: (number | null)[] };

export function analyse(trips: Trip[], ref: number, plannedEntry: number, want: number): Result {
  if (!Number.isFinite(ref)) return { ok: false, msg: 'Pick the date you want to check (a day in the calendar).' };
  for (const t of trips) {
    if (!Number.isFinite(t.entry) || !Number.isFinite(t.exit)) return { ok: false, msg: 'Fill in both dates of every trip, or remove the empty row.' };
    if (t.exit < t.entry) return { ok: false, msg: 'A trip cannot leave before it enters. Check the dates in each row.' };
  }
  if (!(want >= 1 && want <= 180)) return { ok: false, msg: 'Type how many days you want to stay (1 to 180).' };
  const s = presence(trips);
  const used = usedOn(s, ref);
  const entry = Number.isFinite(plannedEntry) ? plannedEntry : ref;
  const stay = maxStay(s, entry);
  return {
    ok: true, used, left: Math.max(0, LIMIT - used), windowStart: ref - WINDOW + 1,
    stay, latestExit: stay > 0 ? entry + stay - 1 : null,
    earliest: earliestEntry(s, entry, want),
    over: trips.map((t) => overstay(s, t)),
  };
}
