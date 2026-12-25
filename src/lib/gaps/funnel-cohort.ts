// Funnel and cohort maths: step and overall conversion, drop-off, and retention by signup month or week.
// Plain TypeScript, no DOM. Dates are read as YYYY-MM-DD (any time part is ignored) or day/month/year.
export type StepIn = { name: string; count: number };
export type FunnelRow = { name: string; count: number; step: number | null; overall: number | null; drop: number | null; dropPct: number | null; warn: boolean };

/** "Visited, 1,000" / "Signed up<TAB>300" / "Paid: 36" per line -> steps. Lines that do not end in a number are skipped. */
export function parseSteps(text: string): StepIn[] {
  const out: StepIn[] = [];
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*(.*?)\s*(?:[\t:;,]|\s{2,}|\s)\s*"?([\d][\d,]*(?:\.\d+)?)"?\s*$/.exec(line);
    if (!m || !m[1]) continue;
    const n = Number(m[2].replace(/[,\s]/g, ''));
    if (isFinite(n) && n >= 0) out.push({ name: m[1].replace(/^"|"$/g, '').trim(), count: n });
  }
  return out;
}

export function funnel(steps: StepIn[]): FunnelRow[] {
  const first = steps[0]?.count ?? 0;
  return steps.map((s, i) => {
    const prev = i ? steps[i - 1].count : null;
    return {
      name: s.name, count: s.count,
      step: prev === null ? null : prev > 0 ? s.count / prev : null,
      overall: i === 0 ? null : first > 0 ? s.count / first : null,
      drop: prev === null ? null : prev - s.count,
      dropPct: prev === null ? null : prev > 0 ? (prev - s.count) / prev : null,
      warn: prev !== null && s.count > prev,
    };
  });
}
/** The step that loses the biggest share of the people who reached it. */
export function biggestDrop(rows: FunnelRow[]): FunnelRow | null {
  let best: FunnelRow | null = null;
  for (const r of rows) if (r.dropPct !== null && r.drop! > 0 && (!best || r.dropPct > best.dropPct!)) best = r;
  return best;
}

/** From rows of (user, event): steps in the order given (or order of first appearance). A user counts at a step only if they did every earlier step too when `strict`. */
export function fromEvents(rows: string[][], userCol: number, eventCol: number, order?: string[], strict = true): StepIn[] {
  const byUser = new Map<string, Set<string>>(); const seen: string[] = [];
  for (const r of rows) {
    const u = (r[userCol] ?? '').trim(), e = (r[eventCol] ?? '').trim();
    if (!u || !e) continue;
    if (!byUser.has(u)) byUser.set(u, new Set());
    byUser.get(u)!.add(e);
    if (!seen.includes(e)) seen.push(e);
  }
  const steps = order && order.length ? order : seen;
  return steps.map((name, i) => {
    let n = 0;
    for (const evs of byUser.values()) if (evs.has(name) && (!strict || steps.slice(0, i).every((p) => evs.has(p)))) n++;
    return { name, count: n };
  });
}

/** A date to a day number (days since 1970-01-01), or null. */
export function toDay(v: string, order: 'dmy' | 'mdy' = 'dmy'): number | null {
  const s = v.trim();
  let y: number, mo: number, d: number;
  let m = /^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})(?:[T ].*)?$/.exec(s);
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else if ((m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})(?:[T ].*)?$/.exec(s))) { y = +m[3]; [d, mo] = order === 'dmy' ? [+m[1], +m[2]] : [+m[2], +m[1]]; }
  else return null;
  const t = Date.UTC(y, mo - 1, d); const c = new Date(t);
  return c.getUTCFullYear() === y && c.getUTCMonth() === mo - 1 && c.getUTCDate() === d ? t / 86400000 : null;
}
const ymd = (day: number) => new Date(day * 86400000);
/** Period number of a day: months since year 0, or weeks since the Monday before 1970-01-01 (Mon 1969-12-29). */
export const periodOf = (day: number, unit: 'month' | 'week') => (unit === 'month' ? ymd(day).getUTCFullYear() * 12 + ymd(day).getUTCMonth() : Math.floor((day + 3) / 7));
export function periodLabel(p: number, unit: 'month' | 'week'): string {
  if (unit === 'month') return `${Math.floor(p / 12)}-${String((p % 12) + 1).padStart(2, '0')}`;
  return ymd(p * 7 - 3).toISOString().slice(0, 10);
}

export type Cohorts = { labels: string[]; size: number[]; counts: (number | null)[][]; pct: (number | null)[][]; periods: number; users: number; skipped: number };
/** Retention table. A user is a member of the cohort of their earliest signup date; they count as active in period 0 (signing up) and in every later period with an activity row. Periods not reached yet in the data are null. */
export function cohorts(rows: string[][], userCol: number, signupCol: number, activityCol: number, unit: 'month' | 'week' = 'month', order: 'dmy' | 'mdy' = 'dmy'): Cohorts {
  const signup = new Map<string, number>(); const acts: [string, number][] = []; let skipped = 0, latest = -Infinity;
  for (const r of rows) {
    const u = (r[userCol] ?? '').trim(), s = toDay(r[signupCol] ?? '', order);
    if (!u || s === null) { skipped++; continue; }
    if (!signup.has(u) || s < signup.get(u)!) signup.set(u, s);
    latest = Math.max(latest, s);
    const a = (r[activityCol] ?? '').trim() === '' ? null : toDay(r[activityCol], order);
    if (a !== null) { acts.push([u, a]); latest = Math.max(latest, a); } else if ((r[activityCol] ?? '').trim() !== '') skipped++;
  }
  const active = new Map<string, Set<number>>(); // user -> periods since signup
  for (const [u, a] of acts) {
    const k = periodOf(a, unit) - periodOf(signup.get(u)!, unit);
    if (k < 0) continue;
    if (!active.has(u)) active.set(u, new Set());
    active.get(u)!.add(k);
  }
  const byCohort = new Map<number, string[]>();
  for (const [u, s] of signup) { const p = periodOf(s, unit); if (!byCohort.has(p)) byCohort.set(p, []); byCohort.get(p)!.push(u); }
  const keys = [...byCohort.keys()].sort((a, b) => a - b);
  if (!keys.length) return { labels: [], size: [], counts: [], pct: [], periods: 0, users: 0, skipped };
  const lastP = periodOf(latest, unit);
  const periods = lastP - keys[0] + 1;
  const counts: (number | null)[][] = [], pct: (number | null)[][] = [], size: number[] = [];
  for (const k of keys) {
    const us = byCohort.get(k)!; size.push(us.length);
    const reach = lastP - k + 1;
    const c: (number | null)[] = [];
    for (let j = 0; j < periods; j++) c.push(j < reach ? us.filter((u) => j === 0 || active.get(u)?.has(j)).length : null);
    counts.push(c); pct.push(c.map((x) => (x === null ? null : x / us.length)));
  }
  return { labels: keys.map((k) => periodLabel(k, unit)), size, counts, pct, periods, users: signup.size, skipped };
}
export const pc = (x: number | null, d = 1) => (x === null ? '' : `${+(x * 100).toFixed(d)}%`);
