// Pure logic for the job application tracker (#T2376). No DOM.
export const STAGES = ['Saved', 'Applied', 'Replied', 'Interview', 'Offer', 'Accepted', 'Rejected', 'No reply'] as const;
export type App = { company: string; role: string; applied: string; stage: string; interviewed: boolean; next: string; note: string };
const day = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.parse(s + 'T00:00:00Z') / 864e5 : NaN);
export const daysBetween = (a: string, b: string) => day(b) - day(a);
export type Line = App & { due: string; rank: number };
/** Counts, rates out of the applications actually sent, and what needs doing by `today`. `wait` = days before a quiet application is worth a follow-up. */
export function summarise(apps: App[], today: string, wait: number) {
  const list = apps.filter((a) => a.company || a.role);
  const sent = list.filter((a) => a.stage !== 'Saved');
  const iv = sent.filter((a) => a.interviewed || ['Interview', 'Offer', 'Accepted'].includes(a.stage));
  const replied = sent.filter((a) => iv.includes(a) || ['Replied', 'Rejected'].includes(a.stage));
  const offers = sent.filter((a) => ['Offer', 'Accepted'].includes(a.stage));
  const closed = ['Rejected', 'Accepted', 'No reply'];
  const lines: Line[] = list.map((a) => {
    const n = daysBetween(today, a.next), old = daysBetween(a.applied, today);
    if (closed.includes(a.stage)) return { ...a, due: 'Closed', rank: 1e6 };
    if (Number.isFinite(n)) return { ...a, due: n < 0 ? `Overdue by ${-n} day${n === -1 ? '' : 's'}` : n === 0 ? 'Today' : `In ${n} day${n === 1 ? '' : 's'}`, rank: n };
    if (a.stage === 'Applied' && old >= wait) return { ...a, due: `Follow up: quiet for ${old} days`, rank: 0 };
    return { ...a, due: '', rank: 1e5 };
  }).sort((a, b) => a.rank - b.rank);
  const week = sent.filter((a) => { const d = daysBetween(a.applied, today); return d >= 0 && d < 7; }).length;
  const pct = (n: number) => (sent.length ? (n / sent.length) * 100 : 0);
  return { total: list.length, sent: sent.length, replied: replied.length, interviews: iv.length, offers: offers.length, replyPct: pct(replied.length), interviewPct: pct(iv.length), week, todo: lines.filter((l) => l.rank <= 0).length, lines, stages: STAGES.map((s) => [s, list.filter((a) => a.stage === s).length] as [string, number]) };
}
