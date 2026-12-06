// Meeting minutes: the data, plain-text and Markdown output, and the sections for PDF and Word. No DOM.
import type { Section } from '../report';

export type Status = 'Open' | 'In progress' | 'Done';
export type Minutes = {
  title: string; date: string; start: string; end: string; location: string; chair: string; notetaker: string;
  attendees: string; apologies: string;
  agenda: { title: string; notes: string; decision: string }[];
  actions: { task: string; owner: string; due: string; status: Status }[];
  next: string;
};
export const blank = (): Minutes => ({ title: '', date: '', start: '', end: '', location: '', chair: '', notetaker: '', attendees: '', apologies: '', agenda: [], actions: [], next: '' });

const lines = (s: string) => s.split(/\r?\n|,/).map((x) => x.trim()).filter(Boolean);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** 2026-12-05 -> "5 December 2026". Anything else is returned as typed. */
export function longDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return iso.trim();
  const mo = +m[2], d = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return iso.trim();
  return `${d} ${MONTHS[mo - 1]} ${m[1]}`;
}
export const isOverdue = (due: string, status: Status, today: string) => status !== 'Done' && /^\d{4}-\d{2}-\d{2}$/.test(due) && due < today;

export function stats(m: Minutes) {
  const decisions = m.agenda.filter((a) => a.decision.trim()).length;
  const acts = m.actions.filter((a) => a.task.trim());
  return { items: m.agenda.filter((a) => a.title.trim() || a.notes.trim()).length, decisions, actions: acts.length, done: acts.filter((a) => a.status === 'Done').length, people: lines(m.attendees).length };
}
const when = (m: Minutes) => [longDate(m.date), m.start && (m.end ? `${m.start} to ${m.end}` : m.start)].filter(Boolean).join(', ');

export function facts(m: Minutes): [string, string][] {
  const f: [string, string][] = [['Date and time', when(m)], ['Place', m.location], ['Chair', m.chair], ['Minutes taken by', m.notetaker]];
  return f.filter(([, v]) => v.trim()) as [string, string][];
}

export function toMarkdown(m: Minutes): string {
  const o: string[] = [`# ${m.title.trim() || 'Meeting minutes'}`, ''];
  for (const [k, v] of facts(m)) o.push(`**${k}:** ${v}  `);
  if (facts(m).length) o.push('');
  const at = lines(m.attendees), ap = lines(m.apologies);
  if (at.length) { o.push('## Attendees', '', ...at.map((a) => `- ${a}`), ''); }
  if (ap.length) { o.push('## Apologies', '', ...ap.map((a) => `- ${a}`), ''); }
  const ag = m.agenda.filter((a) => a.title.trim() || a.notes.trim() || a.decision.trim());
  if (ag.length) {
    o.push('## Agenda and discussion', '');
    ag.forEach((a, i) => { o.push(`### ${i + 1}. ${a.title.trim() || 'Item ' + (i + 1)}`, ''); if (a.notes.trim()) o.push(a.notes.trim(), ''); if (a.decision.trim()) o.push(`**Decision:** ${a.decision.trim()}`, ''); });
  }
  const ac = m.actions.filter((a) => a.task.trim());
  if (ac.length) {
    o.push('## Action items', '', '| # | Action | Owner | Due | Status |', '|---|--------|-------|-----|--------|');
    ac.forEach((a, i) => o.push(`| ${i + 1} | ${a.task.trim().replace(/\|/g, '\\|')} | ${a.owner.trim() || '-'} | ${a.due ? longDate(a.due) : '-'} | ${a.status} |`));
    o.push('');
  }
  if (m.next.trim()) o.push('## Next meeting', '', m.next.trim(), '');
  return o.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

export function toText(m: Minutes): string {
  return toMarkdown(m).replace(/^#{1,3} /gm, '').replace(/\*\*/g, '').replace(/  $/gm, '').replace(/^\|[-| ]+\|$/gm, '').replace(/^\| (.*) \|$/gm, (_s, r) => r.split(' | ').join(' / ').replace(/\\\|/g, '|')).replace(/\n{3,}/g, '\n\n');
}

export function toSections(m: Minutes): Section[] {
  const s: Section[] = [];
  const f = facts(m); if (f.length) s.push({ title: 'Meeting details', facts: f });
  const at = lines(m.attendees), ap = lines(m.apologies);
  if (at.length) s.push({ title: 'Attendees', text: [at.join(', ')] });
  if (ap.length) s.push({ title: 'Apologies', text: [ap.join(', ')] });
  const ag = m.agenda.filter((a) => a.title.trim() || a.notes.trim() || a.decision.trim());
  if (ag.length) s.push({ title: 'Agenda and discussion', text: ag.flatMap((a, i) => [`${i + 1}. ${a.title.trim() || 'Item ' + (i + 1)}`, ...(a.notes.trim() ? [a.notes.trim()] : []), ...(a.decision.trim() ? [`Decision: ${a.decision.trim()}`] : [])]) });
  const ac = m.actions.filter((a) => a.task.trim());
  if (ac.length) s.push({ title: 'Action items', table: { head: ['#', 'Action', 'Owner', 'Due', 'Status'], rows: ac.map((a, i) => [String(i + 1), a.task.trim(), a.owner.trim() || '-', a.due ? longDate(a.due) : '-', a.status]) } });
  if (m.next.trim()) s.push({ title: 'Next meeting', text: [m.next.trim()] });
  return s;
}
