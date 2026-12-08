// Guest list: headcounts by RSVP, meal and dietary need, and CSV in and out. No DOM.
export type Rsvp = 'yes' | 'no' | 'maybe' | 'pending';
export interface Guest { id: number; household: string; name: string; rsvp: Rsvp; plus: number; meal: string; diet: string; note: string }
export const RSVPS: Rsvp[] = ['pending', 'yes', 'maybe', 'no'];
export const RSVP_LABEL: Record<Rsvp, string> = { pending: 'Not replied', yes: 'Coming', maybe: 'Maybe', no: 'Not coming' };
export const HEADERS = ['Household', 'Name', 'RSVP', 'Plus-ones', 'Meal', 'Dietary needs', 'Notes'];

export const cleanPlus = (v: unknown) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? Math.min(n, 20) : 0; };
export function blank(id: number): Guest { return { id, household: '', name: '', rsvp: 'pending', plus: 0, meal: '', diet: '', note: '' }; }

export interface Summary { rows: number; households: number; invited: number; yes: number; maybe: number; no: number; pending: number; headcount: number; possible: number; meals: [string, number][]; diets: [string, number][]; noMeal: number }
const bump = (m: Map<string, number>, k: string, n: number) => m.set(k, (m.get(k) || 0) + n);
const canon = (s: string) => s.trim().replace(/\s+/g, ' ');
/** People counted: each row is one guest plus their plus-ones. Meals and dietary needs count coming guests (and their plus-ones) only. */
export function summarize(list: Guest[]): Summary {
  const s: Summary = { rows: list.length, households: 0, invited: 0, yes: 0, maybe: 0, no: 0, pending: 0, headcount: 0, possible: 0, meals: [], diets: [], noMeal: 0 };
  const hh = new Set<string>(), meals = new Map<string, string[]>(), diets = new Map<string, number>(); const mealN = new Map<string, number>();
  for (const g of list) {
    const n = 1 + cleanPlus(g.plus);
    s.invited += n; s[g.rsvp] += n;
    const h = canon(g.household).toLowerCase(); if (h) hh.add(h);
    if (g.rsvp === 'yes') {
      s.headcount += n;
      const m = canon(g.meal); if (m) { const k = m.toLowerCase(); bump(mealN, k, n); if (!meals.has(k)) meals.set(k, [m]); } else s.noMeal += n;
      for (const d of g.diet.split(/[,;]/).map(canon).filter(Boolean)) bump(diets, d.toLowerCase(), n);
    }
    if (g.rsvp === 'yes' || g.rsvp === 'maybe') s.possible += n;
  }
  s.households = hh.size;
  s.meals = [...mealN].map(([k, n]) => [meals.get(k)![0], n] as [string, number]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  s.diets = [...diets].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return s;
}
const safeCell = (v: string) => (/^[=+\-@\t\r]/.test(v) ? "'" + v : v);
const q = (v: string) => (/[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);
export function toCsv(list: Guest[]): string {
  const rows = list.map((g) => [g.household, g.name, RSVP_LABEL[g.rsvp], String(cleanPlus(g.plus)), g.meal, g.diet, g.note].map(safeCell).map(q).join(','));
  return [HEADERS.join(','), ...rows].join('\r\n') + '\r\n';
}
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = '', inQ = false; const t = text.replace(/^﻿/, '');
  const delim = (t.split('\n')[0].match(/\t/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? '\t' : (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (inQ) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else inQ = false; } else cell += c; }
    else if (c === '"') inQ = true;
    else if (c === delim) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some((x) => x.trim())) rows.push(row); row = []; }
    else cell += c;
  }
  row.push(cell); if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}
export function parseRsvp(v: string): Rsvp {
  const s = v.trim().toLowerCase();
  if (/repl|pend|wait|unknown|tbd|invited/.test(s) && !/^(y|yes)/.test(s)) return 'pending';
  if (/^(y|yes|coming|attending|accepted?|confirmed|going)/.test(s)) return 'yes';
  if (/^(n|no|not|declin|cannot|can't|regret)/.test(s)) return 'no';
  if (/^(m|maybe|unsure|tentative|possibly)/.test(s)) return 'maybe';
  return 'pending';
}
/** Read a CSV. A header row is used to find columns by name; without one the columns are in the order of HEADERS. */
export function fromCsv(text: string, startId = 1): { guests: Guest[]; skipped: number } {
  const rows = parseCsv(text); if (!rows.length) return { guests: [], skipped: 0 };
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
  const aliases: Record<string, string[]> = { household: ['household', 'family', 'group', 'party'], name: ['name', 'guest', 'guestname', 'fullname'], rsvp: ['rsvp', 'status', 'reply', 'response'], plus: ['plusones', 'plusone', 'plus', 'extra', 'extras', 'guests'], meal: ['meal', 'mealchoice', 'menu', 'entree'], diet: ['dietaryneeds', 'dietary', 'diet', 'allergies'], note: ['notes', 'note', 'comments'] };
  const head = rows[0].map(norm); const idx: Record<string, number> = {};
  for (const k of Object.keys(aliases)) idx[k] = head.findIndex((h) => aliases[k].includes(h));
  const hasHeader = idx.name >= 0 || idx.rsvp >= 0 || idx.household >= 0;
  if (!hasHeader) ['household', 'name', 'rsvp', 'plus', 'meal', 'diet', 'note'].forEach((k, i) => (idx[k] = i));
  const guests: Guest[] = []; let skipped = 0, id = startId;
  for (const r of (hasHeader ? rows.slice(1) : rows)) {
    const get = (k: string) => (idx[k] >= 0 ? (r[idx[k]] || '').trim().replace(/^'(?=[=+\-@])/, '') : '');
    const g: Guest = { id: id, household: get('household'), name: get('name'), rsvp: parseRsvp(get('rsvp')), plus: cleanPlus(get('plus')), meal: get('meal'), diet: get('diet'), note: get('note') };
    if (!g.name && !g.household) { skipped++; continue; }
    guests.push(g); id++;
  }
  return { guests: guests.slice(0, 1000), skipped };
}
export function sortByHousehold(list: Guest[]): Guest[] {
  return [...list].sort((a, b) => (a.household || '￿').toLowerCase().localeCompare((b.household || '￿').toLowerCase()) || a.name.localeCompare(b.name));
}
export function summaryText(s: Summary): string {
  const L = [`Coming: ${s.headcount} people`, `Maybe: ${s.maybe}`, `Not replied: ${s.pending}`, `Not coming: ${s.no}`, `Invited in all: ${s.invited} in ${s.households} household${s.households === 1 ? '' : 's'}`];
  if (s.meals.length) L.push('Meals (coming): ' + s.meals.map(([m, n]) => `${m} ${n}`).join(', ') + (s.noMeal ? `, no choice yet ${s.noMeal}` : ''));
  if (s.diets.length) L.push('Dietary needs (coming): ' + s.diets.map(([d, n]) => `${d} ${n}`).join(', '));
  return L.join('\n');
}
