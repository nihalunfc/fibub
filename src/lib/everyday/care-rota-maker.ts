// Pure logic for the care rota maker (#T2381). No DOM.
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export type Person = { name: string; off: string; max: number };
export type Visit = { time: string; task: string; days: string };
export type Slot = { day: string; time: string; task: string; who: string | null };
/** Reads "Sat Sun", "mon-fri", "weekends", "every day". Unknown words are ignored. */
export function parseDays(s: string): string[] {
  const t = s.toLowerCase(), out = new Set<string>();
  if (/every|daily|\ball\b/.test(t)) return [...DAYS];
  if (/weekday/.test(t)) DAYS.slice(0, 5).forEach((d) => out.add(d));
  if (/weekend/.test(t)) DAYS.slice(5).forEach((d) => out.add(d));
  const ix = (w: string) => DAYS.findIndex((d) => d.toLowerCase() === w.slice(0, 3));
  const rest = t.replace(/\b([a-z]{3,9})\s*(?:-|–|to)\s*([a-z]{3,9})\b/g, (m, a, b) => {
    const i = ix(a), j = ix(b);
    if (i < 0 || j < 0) return m;
    for (let k = i; ; k = (k + 1) % 7) { out.add(DAYS[k]); if (k === j) break; }
    return ' ';
  });
  for (const w of rest.match(/[a-z]+/g) ?? []) if (!/^week/.test(w) && ix(w) >= 0) out.add(DAYS[ix(w)]);
  return DAYS.filter((d) => out.has(d));
}
/** Shares visits out fairly: hardest day first (fewest people free), each visit to the free person with the fewest visits so far, then the fewest that day. `week` shifts who goes first. */
export function makeRota(people: Person[], visits: Visit[], week = 0) {
  const ps = people.filter((p) => p.name).map((p, i, a) => ({ ...p, offDays: parseDays(p.off), n: 0, order: (i - (week % a.length) + a.length) % a.length }));
  const slots: Slot[] = [];
  for (const d of DAYS) for (const v of visits) if ((v.task || v.time) && (parseDays(v.days).length ? parseDays(v.days) : DAYS as readonly string[]).includes(d)) slots.push({ day: d, time: v.time, task: v.task || 'Visit', who: null });
  const free = (d: string) => ps.filter((p) => !p.offDays.includes(d));
  const today = new Map<string, number>();
  for (const s of [...slots].sort((a, b) => free(a.day).length - free(b.day).length)) {
    const c = free(s.day).filter((p) => p.n < p.max).sort((a, b) => a.n - b.n || (today.get(a.name + s.day) ?? 0) - (today.get(b.name + s.day) ?? 0) || a.order - b.order)[0];
    if (!c) continue;
    s.who = c.name; c.n++; today.set(c.name + s.day, (today.get(c.name + s.day) ?? 0) + 1);
  }
  const di = (d: string) => (DAYS as readonly string[]).indexOf(d);
  slots.sort((a, b) => di(a.day) - di(b.day) || a.time.localeCompare(b.time));
  return { slots, gaps: slots.filter((s) => !s.who).length, load: ps.map((p) => [p.name, p.n] as [string, number]) };
}
