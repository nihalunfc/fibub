// Meeting agenda: items with owners and minutes, a running clock from the start time, total against the meeting length.
import type { Section } from '../report';

export type AgendaItem = { topic: string; owner: string; mins: string };
export type Agenda = { title: string; date: string; start: string; length: string; place: string; chair: string; goal: string; items: AgendaItem[] };
export const emptyAgenda = (): Agenda => {
  const d = new Date();
  return { title: 'Team meeting', date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, start: '10:00', length: '60', place: '', chair: '', goal: '',
    items: [{ topic: 'Welcome and goals', owner: '', mins: '5' }, { topic: '', owner: '', mins: '15' }] };
};
const num = (s: string) => { const v = parseFloat(String(s).replace(/,/g, '')); return Number.isFinite(v) ? v : 0; };

/** "HH:MM" to minutes after midnight, or -1 for a bad time. */
export function toMins(t: string): number { const m = /^(\d{1,2}):(\d{2})$/.exec(t.trim()); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : -1; }
/** Minutes after midnight (wraps past 24 h) to "HH:MM". */
export function clock(m: number): string { const x = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; }

export type Row = { topic: string; owner: string; mins: number; from: string; to: string };
/** Rows with their start and end times, the total minutes and how that compares with the meeting length. */
export function plan(a: Agenda) {
  const s = toMins(a.start), len = Math.max(0, Math.round(num(a.length)));
  let at = s;
  const rows: Row[] = a.items.filter((i) => i.topic.trim() || num(i.mins) > 0).map((i) => {
    const mins = Math.max(0, Math.round(num(i.mins)));
    const r = { topic: i.topic.trim(), owner: i.owner.trim(), mins, from: s < 0 ? '' : clock(at), to: s < 0 ? '' : clock(at + mins) };
    at += mins;
    return r;
  });
  const total = rows.reduce((x, r) => x + r.mins, 0);
  const diff = len - total;
  const hm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
  const verdict = len <= 0 ? 'Enter the meeting length to compare.' : diff === 0 ? `The items fill the ${hm(len)} exactly.` : diff > 0 ? `${hm(diff)} spare in a ${hm(len)} meeting. Room for questions.` : `${hm(-diff)} over a ${hm(len)} meeting. Cut or shorten an item.`;
  return { rows, total, len, diff, verdict, ends: s < 0 ? '' : clock(s + total), hm };
}

export function agendaSections(a: Agenda): { sections: Section[]; subtitle: string } {
  const p = plan(a);
  const facts: [string, string][] = [['Date', a.date || '-'], ['Time', a.start ? `${a.start}${p.ends ? ` to ${p.ends}` : ''}` : '-']];
  if (a.place.trim()) facts.push(['Where', a.place.trim()]);
  if (a.chair.trim()) facts.push(['Chair', a.chair.trim()]);
  const sections: Section[] = [{ title: 'Meeting', facts }];
  if (a.goal.trim()) sections.push({ title: 'Goal', text: [a.goal.trim()] });
  sections.push({ title: 'Agenda', table: { head: ['Time', 'Topic', 'Owner', 'Minutes'], align: ['l', 'l', 'l', 'r'], rows: p.rows.map((r) => [r.from ? `${r.from}-${r.to}` : '-', r.topic || '-', r.owner || '-', String(r.mins)]) }, note: `Total ${p.hm(p.total)}. ${p.verdict}` });
  return { sections, subtitle: a.date };
}
