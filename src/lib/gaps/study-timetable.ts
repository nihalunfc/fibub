// Spread topics over the days before an exam: study days, rest days and revision days at the end.
export type Topic = { name: string; hours: number }; // hours = hours needed, or a difficulty weight in 'difficulty' mode
export type Mode = 'hours' | 'difficulty';
export type Item = { name: string; hours: number };
export type Day = { date: string; weekday: number; type: 'study' | 'revision' | 'rest'; items: Item[] };
export type Plan = { days: Day[]; needed: number; capacity: number; shortfall: number; unplaced: Item[]; error: string };

const MS = 86400000;
export const isoDate = (t: number) => new Date(t).toISOString().slice(0, 10);
export const parseIso = (s: string): number => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.parse(s + 'T00:00:00Z') : NaN);

/**
 * start and exam are YYYY-MM-DD. Days run from start up to the day before the exam.
 * restDays: weekdays (0 = Sunday ... 6 = Saturday) with no study. revisionDays: the last N non-rest days.
 */
export function plan(topics: Topic[], mode: Mode, start: string, exam: string, hoursPerDay: number, restDays: number[], revisionDays: number): Plan {
  const empty = (error: string): Plan => ({ days: [], needed: 0, capacity: 0, shortfall: 0, unplaced: [], error });
  const s = parseIso(start), e = parseIso(exam);
  if (!Number.isFinite(s) || !Number.isFinite(e)) return empty('Choose a start date and an exam date.');
  if (e <= s) return empty('The exam date must be after the start date.');
  if (!(hoursPerDay > 0) || hoursPerDay > 24) return empty('Study hours per day must be more than 0 and at most 24.');
  const list = topics.filter((t) => t.name.trim() && Number.isFinite(t.hours) && t.hours > 0);
  if (!list.length) return empty('Add at least one topic with a number above 0.');
  const days: Day[] = [];
  for (let t = s; t < e; t += MS) {
    const wd = new Date(t).getUTCDay();
    days.push({ date: isoDate(t), weekday: wd, type: restDays.includes(wd) ? 'rest' : 'study', items: [] });
  }
  const working = days.filter((d) => d.type === 'study');
  const rev = Math.max(0, Math.min(Math.floor(revisionDays) || 0, working.length));
  working.slice(working.length - rev).forEach((d) => (d.type = 'revision'));
  const study = days.filter((d) => d.type === 'study');
  const capacity = study.length * hoursPerDay;
  let needed: number;
  let want: Item[];
  if (mode === 'hours') { want = list.map((t) => ({ name: t.name.trim(), hours: t.hours })); needed = want.reduce((a, t) => a + t.hours, 0); }
  else { const sum = list.reduce((a, t) => a + t.hours, 0); want = list.map((t) => ({ name: t.name.trim(), hours: (capacity * t.hours) / sum })); needed = capacity; }
  // Fill study days in order, topic after topic.
  let di = 0, left = study.length ? hoursPerDay : 0;
  const unplaced: Item[] = [];
  for (const w of want) {
    let rest = w.hours;
    while (rest > 1e-9 && di < study.length) {
      const put = Math.min(rest, left);
      study[di].items.push({ name: w.name, hours: put });
      rest -= put; left -= put;
      if (left <= 1e-9) { di++; left = hoursPerDay; }
    }
    if (rest > 1e-9) unplaced.push({ name: w.name, hours: rest });
  }
  // Revision days: every topic gets an equal share of each day.
  for (const d of days.filter((x) => x.type === 'revision')) {
    const share = hoursPerDay / list.length;
    d.items = list.map((t) => ({ name: t.name.trim(), hours: share }));
  }
  return { days, needed, capacity, shortfall: Math.max(0, needed - capacity), unplaced, error: '' };
}

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
