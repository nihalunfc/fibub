// #T1562 Instrument logbook: maintenance and calibration due dates, usage totals per user and month,
// CSV rows and the JSON backup. Dates are calendar days (YYYY-MM-DD), no time zones. Plain TypeScript, no DOM.
import { dayNum, isoDay } from './reagents.ts';
import { toCsv } from '../convert/table.ts';

export type Instrument = { id: string; name: string; location: string; model: string; serial: string; maintDays: number; lastMaint: string; calDays: number; calDate: string; calCert: string; calDue: string; notes: string };
export type Entry = { id: string; inst: string; kind: 'use' | 'maint' | 'cal'; date: string; user: string; hours: number; samples: number; notes: string; issue: string };
export type Book = { instruments: Instrument[]; entries: Entry[] };
export const emptyBook = (): Book => ({ instruments: [], entries: [] });
let n = 0;
export const newId = () => `i${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export type Due = { state: 'none' | 'ok' | 'soon' | 'overdue'; due: string; days: number };
/** When something is next due: last done + interval. A due date typed in beats the sum. Days is negative when overdue. "Due today" is not overdue. */
export function dueFor(last: string, interval: number, today: number, soonDays: number, fixedDue = ''): Due {
  let d = dayNum(fixedDue);
  if (Number.isNaN(d)) { const l = dayNum(last); if (Number.isNaN(l) || !(interval > 0)) return { state: 'none', due: '', days: NaN }; d = l + Math.round(interval); }
  const days = d - today;
  return { state: days < 0 ? 'overdue' : days <= soonDays ? 'soon' : 'ok', due: isoDay(d), days };
}
export const maintDue = (i: Instrument, today: number, soon = 14) => dueFor(i.lastMaint, i.maintDays, today, soon);
export const calDue = (i: Instrument, today: number, soon = 14) => dueFor(i.calDate, i.calDays, today, soon, i.calDue);
export const dueText = (d: Due) => d.state === 'none' ? 'No schedule' : d.days < 0 ? `${-d.days} day${d.days === -1 ? '' : 's'} overdue (due ${d.due})` : d.days === 0 ? `Due today (${d.due})` : `Due in ${d.days} day${d.days === 1 ? '' : 's'} (${d.due})`;

/** Logging a maintenance or calibration entry moves the instrument's "last done" date forward (never back). */
export function applyEntry(inst: Instrument, e: Entry): void {
  if (e.kind === 'maint' && (Number.isNaN(dayNum(inst.lastMaint)) || e.date > inst.lastMaint)) inst.lastMaint = e.date;
  if (e.kind === 'cal' && (Number.isNaN(dayNum(inst.calDate)) || e.date > inst.calDate)) { inst.calDate = e.date; inst.calDue = ''; }
}

export type Usage = { key: string; hours: number; samples: number; n: number };
const roll = (es: Entry[], f: (e: Entry) => string): Usage[] => {
  const m = new Map<string, Usage>();
  for (const e of es) { if (e.kind !== 'use') continue; const k = f(e); const u = m.get(k) ?? { key: k, hours: 0, samples: 0, n: 0 }; u.hours += e.hours || 0; u.samples += e.samples || 0; u.n++; m.set(k, u); }
  return [...m.values()];
};
export const byUser = (es: Entry[]) => roll(es, (e) => e.user.trim() || '(no name)').sort((a, b) => b.hours - a.hours || a.key.localeCompare(b.key));
export const byMonth = (es: Entry[]) => roll(es, (e) => e.date.slice(0, 7)).sort((a, b) => a.key.localeCompare(b.key));
/** The last `count` months ending with the month of `todayIso`, with zero for empty ones (for the chart). */
export function lastMonths(es: Entry[], todayIso: string, count = 12): Usage[] {
  const have = new Map(byMonth(es).map((u) => [u.key, u]));
  let y = +todayIso.slice(0, 4), m = +todayIso.slice(5, 7); const out: Usage[] = [];
  for (let i = 0; i < count; i++) { const k = `${y}-${String(m).padStart(2, '0')}`; out.unshift(have.get(k) ?? { key: k, hours: 0, samples: 0, n: 0 }); if (--m === 0) { m = 12; y--; } }
  return out;
}
export const r2 = (x: number) => Math.round(x * 100) / 100;

export function logCsv(b: Book, instId: string): string {
  const name = (id: string) => b.instruments.find((i) => i.id === id)?.name ?? '';
  const es = b.entries.filter((e) => !instId || e.inst === instId).sort((a, c) => a.date.localeCompare(c.date));
  return toCsv([['Date', 'Instrument', 'Type', 'User', 'Hours', 'Samples', 'Notes', 'Issues'], ...es.map((e) => [e.date, name(e.inst), e.kind === 'use' ? 'Use' : e.kind === 'maint' ? 'Maintenance' : 'Calibration', e.user, e.kind === 'use' ? String(e.hours) : '', e.kind === 'use' && e.samples ? String(e.samples) : '', e.notes, e.issue])]);
}
export const backupJson = (b: Book, saved = new Date().toISOString().slice(0, 10)) => JSON.stringify({ fibub: 'instrument-logbook', version: 1, saved, ...b }, null, 1);
const s = (x: unknown, max = 500) => String(x ?? '').slice(0, max);
const num = (x: unknown) => { const v = Number(x); return Number.isFinite(v) && v >= 0 ? v : 0; };
export function readBackup(text: string): Book | string {
  let j: any; try { j = JSON.parse(text); } catch { return 'This is not a JSON file.'; }
  if (j?.fibub !== 'instrument-logbook' || !Array.isArray(j.instruments) || !Array.isArray(j.entries)) return 'This is not a fibub instrument logbook file.';
  const instruments: Instrument[] = j.instruments.filter((i: any) => i && i.id && i.name).map((i: any) => ({ id: s(i.id, 60), name: s(i.name, 120), location: s(i.location), model: s(i.model), serial: s(i.serial), maintDays: num(i.maintDays), lastMaint: s(i.lastMaint, 10), calDays: num(i.calDays), calDate: s(i.calDate, 10), calCert: s(i.calCert), calDue: s(i.calDue, 10), notes: s(i.notes, 2000) }));
  const ids = new Set(instruments.map((i) => i.id));
  const entries: Entry[] = j.entries.filter((e: any) => e && ids.has(e.inst) && !Number.isNaN(dayNum(String(e.date)))).map((e: any) => ({ id: s(e.id || newId(), 60), inst: s(e.inst, 60), kind: ['use', 'maint', 'cal'].includes(e.kind) ? e.kind : 'use', date: s(e.date, 10), user: s(e.user, 120), hours: num(e.hours), samples: num(e.samples), notes: s(e.notes, 2000), issue: s(e.issue, 2000) }));
  return { instruments, entries };
}
/** Merge a backup into the book: instruments and entries with the same id are replaced, others added. For a lab keeping one file on a shared drive. */
export function mergeBooks(a: Book, b: Book): Book {
  const im = new Map(a.instruments.map((i) => [i.id, i])), em = new Map(a.entries.map((e) => [e.id, e]));
  for (const i of b.instruments) im.set(i.id, i);
  for (const e of b.entries) em.set(e.id, e);
  return { instruments: [...im.values()], entries: [...em.values()] };
}
export function exampleBook(todayIso: string): Book {
  const t = dayNum(todayIso), iso = (d: number) => isoDay(t + d);
  const mk = (id: string, name: string, extra: Partial<Instrument>): Instrument => ({ id, name, location: '', model: '', serial: '', maintDays: 0, lastMaint: '', calDays: 0, calDate: '', calCert: '', calDue: '', notes: '', ...extra });
  const instruments = [
    mk('ex-ultra', 'Ultracentrifuge', { location: 'Room 2.14', model: 'Made-up model U-100', maintDays: 180, lastMaint: iso(-200), calDays: 365, calDate: iso(-100), calCert: 'CAL-0001' }),
    mk('ex-nmr', 'Spectrometer', { location: 'Room 1.02', model: 'Made-up S-300', maintDays: 90, lastMaint: iso(-80), calDays: 365, calDate: iso(-350), calCert: 'CAL-0002' }),
    mk('ex-scale', 'Analytical balance', { location: 'Room 1.05', maintDays: 365, lastMaint: iso(-30), calDays: 180, calDate: iso(-20), calCert: 'CAL-0003' }),
  ];
  const use = (id: string, d: number, user: string, hours: number, samples: number, issue = ''): Entry => ({ id: `${id}-${d}-${user}`, inst: id, kind: 'use', date: iso(d), user, hours, samples, notes: '', issue });
  return { instruments, entries: [use('ex-ultra', -3, 'Ana', 2.5, 6), use('ex-ultra', -10, 'Ben', 4, 12), use('ex-ultra', -12, 'Ana', 3, 8, 'Rotor warm at end'), use('ex-nmr', -5, 'Ben', 1.5, 3), use('ex-nmr', -40, 'Chen', 6, 10), use('ex-scale', -2, 'Ana', 0.5, 20)] };
}
