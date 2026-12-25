// Rent increase calculator: new rent from a percentage, and the earliest date it can start. No DOM.
// Rules shown to the visitor are summaries; each preset names its official source and date checked in the page.
export interface Preset { id: string; name: string; pct: number | null; noticeAmount: number; noticeUnit: 'days' | 'months'; noticeText: string; rule: string; source: string; url: string; checked: string }
export const PRESETS: Preset[] = [
  { id: 'on', name: 'Ontario (2026 guideline)', pct: 2.1, noticeAmount: 90, noticeUnit: 'days', noticeText: '90 days',
    rule: 'In most Ontario rentals the landlord must give written notice (Form N1) at least 90 days before the increase starts, and at least 12 months must have passed since the tenancy began or the last increase. Buildings first occupied for residential use after 15 November 2018 and some other units are not covered by the guideline.',
    source: 'Ontario government: Residential rent increases (ontario.ca/page/residential-rent-increases); guideline for 2026 is 2.1%', url: 'https://www.ontario.ca/page/residential-rent-increases', checked: '2026-12-08' },
  { id: 'bc', name: 'British Columbia (2026 maximum)', pct: 2.3, noticeAmount: 3, noticeUnit: 'months', noticeText: '3 full months',
    rule: 'In British Columbia the landlord must give written notice (Form RTB-7) at least 3 full months before the increase starts, and at least 12 months must have passed since the tenancy began or the last increase. The increase may not be more than the yearly maximum unless the Residential Tenancy Branch approves more.',
    source: 'Government of British Columbia: Rent increases (gov.bc.ca, housing and tenancy); maximum for 2026 is 2.3%', url: 'https://www2.gov.bc.ca/gov/content/housing-tenancy/residential-tenancies/during-a-tenancy/rent-increases', checked: '2026-12-08' },
  { id: 'other', name: 'Other: type your own', pct: null, noticeAmount: 90, noticeUnit: 'days', noticeText: 'your own notice period',
    rule: 'Type the percentage and the notice period from your own lease or local law. This tool then does the same sums.', source: 'Your own lease or local tenancy law', url: '', checked: '' },
];
export interface Input { rent: number; pct: number; lastIncrease: string; noticeDate: string; dueDay: number; noticeAmount: number; noticeUnit: 'days' | 'months'; minMonths: number; strictMonths: boolean }
export interface Result { ok: boolean; msg: string; newRent: number; increase: number; yearly: number; pct: number; eligible: string; noticeFloor: string; effective: string; limiter: 'twelve' | 'notice'; }
const D = (iso: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); if (!m) return null; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCMonth() === +m[2] - 1 ? d : null; };
export const iso = (d: Date) => d.toISOString().slice(0, 10);
const dim = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
export function addMonths(d: Date, n: number): Date { const y = d.getUTCFullYear(), m = d.getUTCMonth() + n; const yy = y + Math.floor(m / 12), mm = ((m % 12) + 12) % 12; return new Date(Date.UTC(yy, mm, Math.min(d.getUTCDate(), dim(yy, mm)))); }
export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);
/** First rent due date on or after d. */
export function nextDue(d: Date, dueDay: number): Date {
  for (let k = 0; k < 3; k++) { const base = addMonths(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)), k); const c = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), Math.min(dueDay, dim(base.getUTCFullYear(), base.getUTCMonth())))); if (c >= d) return c; }
  return d;
}
export const money = (n: number) => n.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const bad = (msg: string): Result => ({ ok: false, msg, newRent: 0, increase: 0, yearly: 0, pct: 0, eligible: '', noticeFloor: '', effective: '', limiter: 'twelve' });
export function calc(i: Input): Result {
  if (!Number.isFinite(i.rent) || i.rent <= 0) return bad('Type your current monthly rent (a number more than 0).');
  if (i.rent > 1e7) return bad('That rent looks too large. Check the number.');
  if (!Number.isFinite(i.pct) || i.pct < 0) return bad('Type the increase as a percentage of 0 or more.');
  if (i.pct > 100) return bad('An increase of more than 100% looks like a typing slip. Check the percentage.');
  const last = D(i.lastIncrease), nd = D(i.noticeDate);
  if (!last) return bad('Pick the date the tenancy started or the rent last went up.');
  if (!nd) return bad('Pick the date you will give the notice.');
  if (!Number.isInteger(i.dueDay) || i.dueDay < 1 || i.dueDay > 31) return bad('Rent due day must be a whole number from 1 to 31.');
  if (!Number.isFinite(i.noticeAmount) || i.noticeAmount < 0 || i.noticeAmount > 1000) return bad('Type the notice period as a number of days or months.');
  const newRent = Math.round(i.rent * (1 + i.pct / 100) * 100) / 100;
  const increase = Math.round((newRent - i.rent) * 100) / 100;
  const eligible = addMonths(last, i.minMonths);
  const nf = i.noticeUnit === 'days' ? addDays(nd, i.noticeAmount) : addDays(addMonths(nd, i.noticeAmount), i.strictMonths ? 1 : 0);
  const base = eligible > nf ? eligible : nf;
  const eff = nextDue(base, i.dueDay);
  return { ok: true, msg: '', newRent, increase, yearly: Math.round(increase * 12 * 100) / 100, pct: i.pct, eligible: iso(eligible), noticeFloor: iso(nf), effective: iso(eff), limiter: eligible > nf ? 'twelve' : 'notice' };
}
export const longDate = (s: string) => D(s)!.toLocaleDateString('en-CA', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
