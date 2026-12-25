// Pure maths for the volunteer hours log (#T2383). No DOM.
export type Entry = { date: string; org: string; task: string; start: string; end: string; hours: number; contact: string };
const mins = (t: string) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t); return m ? +m[1] * 60 + +m[2] : NaN; };
/** Hours typed in win; otherwise finish minus start, and a finish before the start runs past midnight. */
export function entryHours(e: Entry): number {
  if (e.hours > 0) return e.hours;
  const a = mins(e.start), b = mins(e.end);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a === b) return 0;
  return ((b - a + 1440) % 1440) / 60;
}
export function volunteer(entries: Entry[], goal: number, today: string, due: string) {
  const lines = entries.filter((e) => e.org || e.task || e.date).map((e) => ({ ...e, h: entryHours(e) })).sort((a, b) => a.date.localeCompare(b.date));
  const total = lines.reduce((s, l) => s + l.h, 0), org = new Map<string, number>();
  for (const l of lines) org.set(l.org || 'Not named', (org.get(l.org || 'Not named') ?? 0) + l.h);
  const left = Math.max(0, goal - total), weeks = due ? (Date.parse(due) - Date.parse(today)) / 6048e5 : NaN;
  return { lines, total, left, pct: goal > 0 ? Math.min(100, (total / goal) * 100) : 0, byOrg: [...org].sort((a, b) => b[1] - a[1]), weeks, perWeek: left > 0 && weeks > 0 ? left / weeks : null, noHours: lines.filter((l) => !l.h).length };
}
