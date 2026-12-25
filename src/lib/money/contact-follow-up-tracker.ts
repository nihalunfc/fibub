// Contact follow-up tracker: contacts, due dates, CSV in and out. Dates are plain YYYY-MM-DD strings.
export const STAGES = ['Lead', 'Contacted', 'Meeting', 'Proposal', 'Won', 'Lost'] as const;
export type Contact = { name: string; company: string; stage: string; last: string; next: string; notes: string };
export const HEAD = ['Name', 'Company', 'Stage', 'Last contact', 'Next follow-up', 'Notes'];
export const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
export const dayNum = (s: string) => Math.round(Date.parse(s + 'T00:00:00Z') / 86400000);
export const closed = (c: Contact) => c.stage === 'Won' || c.stage === 'Lost';
/** Days until the follow-up: negative = overdue, 0 = today, null = none or bad date or closed. */
export function daysUntil(c: Contact, today: string): number | null {
  if (closed(c) || !isDate(c.next) || !isDate(today)) return null;
  return dayNum(c.next) - dayNum(today);
}
export function due(list: Contact[], today: string) {
  return list.map((c) => ({ c, d: daysUntil(c, today) })).filter((x) => x.d !== null && x.d <= 0).sort((a, b) => a.d! - b.d!);
}
export function say(d: number | null) {
  if (d === null) return '';
  if (d === 0) return 'due today';
  if (d < 0) return `${-d} day${d === -1 ? '' : 's'} overdue`;
  return `in ${d} day${d === 1 ? '' : 's'}`;
}
export const addDays = (s: string, n: number) => new Date((dayNum(s) + n) * 86400000).toISOString().slice(0, 10);
const esc = (s: string) => (/[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
export const toCsv = (l: Contact[]) => [HEAD, ...l.map((c) => [c.name, c.company, c.stage, c.last, c.next, c.notes])].map((r) => r.map(esc).join(',')).join('\r\n') + '\r\n';
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], f = '', q = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(f); f = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; row.push(f); f = ''; if (row.some((x) => x.trim())) rows.push(row); row = []; }
    else f += ch;
  }
  row.push(f); if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}
/** Read contacts from CSV text. Columns are found by header name; unknown stages become Lead; bad dates are dropped and counted. */
export function importCsv(text: string): { list: Contact[]; skipped: number; badDates: number } {
  const rows = parseCsv(text); if (!rows.length) return { list: [], skipped: 0, badDates: 0 };
  const h = rows[0].map((x) => x.trim().toLowerCase());
  const col = (...n: string[]) => h.findIndex((x) => n.includes(x));
  const ix = { name: col('name', 'contact'), company: col('company', 'organisation', 'organization'), stage: col('stage', 'status'), last: col('last contact', 'last', 'last contacted'), next: col('next follow-up', 'next follow up', 'next', 'follow-up'), notes: col('notes', 'note') };
  const list: Contact[] = []; let skipped = 0, badDates = 0;
  for (const r of rows.slice(1)) {
    const g = (i: number) => (i >= 0 ? (r[i] || '').trim() : '');
    const c: Contact = { name: g(ix.name), company: g(ix.company), stage: g(ix.stage), last: g(ix.last), next: g(ix.next), notes: g(ix.notes) };
    if (!c.name && !c.company) { skipped++; continue; }
    const st = STAGES.find((s) => s.toLowerCase() === c.stage.toLowerCase()); c.stage = st || 'Lead';
    if (c.last && !isDate(c.last)) { c.last = ''; badDates++; }
    if (c.next && !isDate(c.next)) { c.next = ''; badDates++; }
    list.push(c);
  }
  return { list, skipped, badDates };
}
