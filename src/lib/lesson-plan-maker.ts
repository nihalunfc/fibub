// Lesson plan maker: timing of activities against the lesson length and the report sections for print, PDF and Word. Plain TypeScript, no DOM.
import type { Section } from './report';

export type Activity = { name: string; mins: number; details: string };
export type Plan = { title: string; subject: string; level: string; date: string; length: number; objectives: string; materials: string; activities: Activity[]; assessment: string; support: string; extension: string; notes: string };

export const lines = (s: string) => s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
export const total = (a: Activity[]) => a.reduce((s, x) => s + (x.mins > 0 ? Math.round(x.mins) : 0), 0);

export type Timing = { total: number; diff: number; state: 'ok' | 'short' | 'over' | 'bad'; text: string };
/** Compare the activities with the lesson length. diff = length - total (positive = unplanned minutes). */
export function timing(p: Plan): Timing {
  const t = total(p.activities);
  if (!(p.length > 0)) return { total: t, diff: NaN, state: 'bad', text: 'Enter the lesson length in minutes (more than 0).' };
  const d = Math.round(p.length) - t;
  if (!p.activities.length) return { total: 0, diff: d, state: 'short', text: `No activities yet: ${Math.round(p.length)} minutes to plan.` };
  if (d === 0) return { total: t, diff: 0, state: 'ok', text: `Activities add up to ${t} of ${Math.round(p.length)} minutes. The lesson is fully planned.` };
  if (d > 0) return { total: t, diff: d, state: 'short', text: `Activities add up to ${t} of ${Math.round(p.length)} minutes: ${d} minute${d > 1 ? 's' : ''} still to plan.` };
  return { total: t, diff: d, state: 'over', text: `Activities add up to ${t} of ${Math.round(p.length)} minutes: ${-d} minute${d < -1 ? 's' : ''} too many.` };
}
/** Change the last activity so the total matches the lesson length (never below 1 minute). Returns the plan unchanged if there is nothing to adjust. */
export function fitLast(p: Plan): Activity[] {
  if (!p.activities.length || !(p.length > 0)) return p.activities;
  const a = p.activities.map((x) => ({ ...x })), last = a[a.length - 1], others = total(a.slice(0, -1));
  last.mins = Math.max(1, Math.round(p.length) - others);
  return a;
}
/** Minute marks for each activity: "0-5", "5-20", ... */
export function schedule(a: Activity[]): string[] {
  let t = 0; return a.map((x) => { const m = x.mins > 0 ? Math.round(x.mins) : 0; const s = `${t}-${t + m}`; t += m; return s; });
}

export function sections(p: Plan): Section[] {
  const out: Section[] = [];
  const facts: [string, string][] = [['Subject', p.subject.trim()], ['Class or level', p.level.trim()], ['Date', p.date.trim()], ['Lesson length', p.length > 0 ? `${Math.round(p.length)} minutes` : '']].filter((f): f is [string, string] => !!f[1]);
  if (facts.length) out.push({ title: 'Overview', facts });
  const obj = lines(p.objectives); if (obj.length) out.push({ title: 'Learning objectives', text: ['By the end of the lesson students will be able to:', ...obj.map((x) => `• ${x}`)] });
  const mat = lines(p.materials); if (mat.length) out.push({ title: 'Materials', text: mat.map((x) => `• ${x}`) });
  if (p.activities.length) { const sc = schedule(p.activities); out.push({ title: 'Lesson activities', table: { head: ['Minutes', 'Length', 'Activity', 'Details'], rows: p.activities.map((a, i) => [sc[i], `${a.mins > 0 ? Math.round(a.mins) : 0} min`, a.name.trim() || 'Activity', a.details.trim()]) }, note: timing(p).text }); }
  const as = lines(p.assessment); if (as.length) out.push({ title: 'Assessment', text: as });
  const df: [string, string][] = [['Support', p.support.trim()], ['Extension', p.extension.trim()]].filter((f): f is [string, string] => !!f[1]);
  if (df.length) out.push({ title: 'Differentiation', facts: df });
  const nt = lines(p.notes); if (nt.length) out.push({ title: 'Homework and notes', text: nt });
  return out;
}
export function plainText(p: Plan): string {
  const sc = schedule(p.activities);
  return [p.title || 'Lesson plan', ...sections(p).flatMap((s) => ['', s.title.toUpperCase(), ...(s.facts ?? []).map(([k, v]) => `${k}: ${v}`), ...(s.text ?? []), ...(s.table ? p.activities.map((a, i) => `${sc[i]} min  ${a.name}${a.details ? ': ' + a.details : ''}`) : [])])].join('\n');
}
export const samplePlan = (): Plan => ({
  title: 'Fractions: adding with different denominators', subject: 'Maths', level: 'Year 6', date: '', length: 45,
  objectives: 'Find a common denominator for two fractions\nAdd two fractions with different denominators\nExplain each step in words',
  materials: 'Fraction strips\nMini whiteboards\nPractice sheet (12 questions)',
  activities: [
    { name: 'Starter', mins: 5, details: 'Quick-fire equivalent fractions on whiteboards' },
    { name: 'Teach', mins: 15, details: 'Worked examples 1/2 + 1/3 and 3/4 + 1/6 with fraction strips' },
    { name: 'Practice', mins: 20, details: 'Practice sheet in pairs; teacher circulates' },
    { name: 'Plenary', mins: 5, details: 'Exit question: 2/5 + 1/4' },
  ],
  assessment: 'Mini-whiteboard checks during the teach\nExit question marked 0-2',
  support: 'Fraction strips and a worked example card; denominators 2, 3, 4 only',
  extension: 'Add three fractions; write a word problem for a partner', notes: '',
});
