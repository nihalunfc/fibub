// Contraction timer maths: durations, gaps between starts, averages over the last hour and the 5-1-1 / 3-1-1 rule of thumb.
// Plain TypeScript, no DOM. Times are milliseconds. A contraction with end = null is still going.
export type Contraction = { start: number; end: number | null };
export const HOUR = 3600000;

export const durations = (list: Contraction[]) => list.filter((c) => c.end !== null && c.end >= c.start).map((c) => (c.end! - c.start) / 1000);
/** Seconds from the start of one contraction to the start of the next (how labour guides count "apart"). */
export const intervals = (list: Contraction[]) => list.slice(1).map((c, i) => (c.start - list[i].start) / 1000).filter((x) => x > 0);
const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);

export type Stats = { count: number; avgDur: number; avgGap: number; lastDur: number; lastGap: number; spanMin: number };
/** Stats for the contractions that started in the hour before the latest one. NaN where there is nothing to average. */
export function lastHour(list: Contraction[]): Stats {
  const done = list.filter((c) => c.end !== null);
  if (!done.length) return { count: 0, avgDur: NaN, avgGap: NaN, lastDur: NaN, lastGap: NaN, spanMin: 0 };
  const latest = done[done.length - 1].start;
  const w = done.filter((c) => c.start >= latest - HOUR);
  const d = durations(w), g = intervals(w);
  const all = intervals(done);
  return { count: w.length, avgDur: mean(d), avgGap: mean(g), lastDur: d[d.length - 1] ?? NaN, lastGap: all.length ? all[all.length - 1] : NaN, spanMin: (w[w.length - 1].start - w[0].start) / 60000 };
}

export type Rule = 'none' | 'building' | 'pattern';
/** The 5-1-1 rule: contractions about 5 minutes apart or closer, each about 1 minute (60 s) or longer, for 1 hour or more. gapMin 3 gives 3-1-1. */
export function rule511(s: Stats, gapMin = 5): { state: Rule; text: string } {
  if (s.count < 3 || !isFinite(s.avgGap)) return { state: 'none', text: 'Time at least 3 contractions to see a pattern.' };
  const gapOk = s.avgGap <= gapMin * 60 + 0.5, durOk = s.avgDur >= 59.5, hourOk = s.spanMin >= 55;
  const name = `${gapMin}-1-1`;
  if (gapOk && durOk && hourOk) return { state: 'pattern', text: `Your timings match the ${name} pattern for the last hour. Call your midwife or maternity unit now, as they have advised.` };
  const miss: string[] = [];
  if (!gapOk) miss.push(`about ${Math.round(s.avgGap / 6) / 10} minutes apart on average (${name} means ${gapMin} or less)`);
  if (!durOk) miss.push(`lasting about ${Math.round(s.avgDur)} seconds (${name} means about 60 or more)`);
  if (!hourOk) miss.push(`only ${Math.round(s.spanMin)} minutes recorded so far (${name} means for an hour)`);
  return { state: 'building', text: `Not at ${name} yet: ${miss.join('; ')}.` };
}

export const fmtSec = (s: number) => {
  if (!isFinite(s) || s < 0) return '-';
  const m = Math.floor(Math.round(s) / 60), r = Math.round(s) % 60;
  return m ? `${m} min ${String(r).padStart(2, '0')} s` : `${r} s`;
};
export const clock = (t: number) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export function toCsv(list: Contraction[]): string {
  const rows = ['number,start,duration_seconds,seconds_since_previous_start'];
  list.forEach((c, i) => rows.push([i + 1, new Date(c.start).toISOString(), c.end === null ? '' : Math.round((c.end - c.start) / 1000), i ? Math.round((c.start - list[i - 1].start) / 1000) : ''].join(',')));
  return rows.join('\n');
}
