// Pure date maths and task list for the moving checklist (#T2245). No DOM.
// Dates are plain 'YYYY-MM-DD' strings handled in UTC so time zones never shift a day.

export type Opts = { renting: boolean; movers: boolean; kids: boolean; pets: boolean; longDistance: boolean };
export type Task = { id: string; text: string; when?: (o: Opts) => boolean };
export type Phase = { id: string; offset: number; name: string; tasks: Task[] };

export const PHASES: Phase[] = [
  { id: 'w8', offset: -56, name: '8 weeks before', tasks: [
    { id: 'budget', text: 'Set a moving budget (movers or van, boxes, deposits, overlap rent)' },
    { id: 'notice', text: 'Give notice to your landlord in writing (check your lease and local rules for how much)', when: (o) => o.renting },
    { id: 'sale', text: 'Agree completion or closing date with your lawyer, notary or agent', when: (o) => !o.renting },
    { id: 'quotes', text: 'Get 2 or 3 quotes from movers and check reviews and insurance', when: (o) => o.movers },
    { id: 'van', text: 'Reserve a van or truck and helpers', when: (o) => !o.movers },
    { id: 'declutter', text: 'Go room by room: keep, sell, give away or recycle' },
    { id: 'school', text: 'Contact the new school and ask what records they need', when: (o) => o.kids },
  ] },
  { id: 'w6', offset: -42, name: '6 weeks before', tasks: [
    { id: 'book', text: 'Book the movers and get the date and price in writing', when: (o) => o.movers },
    { id: 'boxes', text: 'Get boxes, tape and markers' },
    { id: 'records', text: 'Ask doctors and dentists to transfer records, or find new ones', when: (o) => o.longDistance },
    { id: 'vet', text: 'Get vet records and check pet travel or licence rules', when: (o) => o.pets },
    { id: 'inventory', text: 'List valuable items and photograph them' },
  ] },
  { id: 'w4', offset: -28, name: '4 weeks before', tasks: [
    { id: 'pack-rare', text: 'Start packing things you rarely use (books, out-of-season clothes)' },
    { id: 'post', text: 'Set up mail forwarding with the post office' },
    { id: 'address', text: 'Start the change-of-address list below' },
    { id: 'insurance', text: 'Arrange contents (and home) insurance at the new address from moving day' },
    { id: 'parking', text: 'Check parking or lift booking for the van at both addresses' },
  ] },
  { id: 'w2', offset: -14, name: '2 weeks before', tasks: [
    { id: 'utilities', text: 'Book utilities to stop at the old home and start at the new one (list below)' },
    { id: 'internet', text: 'Book internet installation at the new home (it can take weeks)' },
    { id: 'confirm', text: 'Confirm the moving date and times with movers or helpers' },
    { id: 'meds', text: 'Refill prescriptions so you have enough for the move' },
    { id: 'food', text: 'Plan meals to use up the freezer and pantry' },
  ] },
  { id: 'w1', offset: -7, name: '1 week before', tasks: [
    { id: 'pack-most', text: 'Pack most rooms; label each box with room and contents' },
    { id: 'essentials', text: 'Pack an essentials box: kettle, mugs, toilet paper, chargers, tools, bedding, medicines' },
    { id: 'clean', text: 'Book or plan cleaning of the old home', when: (o) => o.renting },
    { id: 'keys', text: 'Arrange key handover times for both homes' },
    { id: 'kids-pets', text: 'Arrange care for children or pets on moving day', when: (o) => o.kids || o.pets },
  ] },
  { id: 'd1', offset: -1, name: 'Day before', tasks: [
    { id: 'fridge', text: 'Empty, defrost and dry the fridge and freezer' },
    { id: 'bag', text: 'Pack an overnight bag for each person' },
    { id: 'cash', text: 'Have cash or a card ready for tips, parking and food' },
    { id: 'charge', text: 'Charge phones and power banks' },
  ] },
  { id: 'd0', offset: 0, name: 'Moving day', tasks: [
    { id: 'meters', text: 'Photograph meter readings at both homes' },
    { id: 'walk', text: 'Walk through every room, cupboard and the loft or garage before leaving' },
    { id: 'photos', text: 'Photograph the empty old home (helps with a deposit)', when: (o) => o.renting },
    { id: 'lock', text: 'Lock windows and doors and hand over keys' },
    { id: 'check', text: 'Check boxes and furniture against your list as they arrive', when: (o) => o.movers },
  ] },
  { id: 'a1', offset: 7, name: 'First week after', tasks: [
    { id: 'unpack', text: 'Unpack kitchen, bedrooms and bathroom first' },
    { id: 'safety', text: 'Test smoke and carbon monoxide alarms; find the main water tap and fuse box' },
    { id: 'locks', text: 'Change or rekey the locks', when: (o) => !o.renting },
    { id: 'deposit', text: 'Ask for your deposit back and keep the move-out photos', when: (o) => o.renting },
    { id: 'register', text: 'Update your address for voting, licence and vehicle (deadlines vary: check the official source)' },
    { id: 'doctor', text: 'Register with a new doctor and dentist', when: (o) => o.longDistance },
  ] },
];

export const ADDRESS_LIST = ['Bank, credit cards and loans', 'Employer or payroll', 'Tax office', 'Driving licence and vehicle registration', 'Voter registration', 'Insurance (car, home, health, life)', 'Doctor, dentist, optician and pharmacy', 'Pension, benefits and student loans', 'Phone and mobile provider', 'Subscriptions, online shops and delivery apps', 'Charities and memberships', 'Friends and family'];
export const ADDRESS_KIDS = ['School or nursery'];
export const ADDRESS_PETS = ['Vet and pet microchip register'];
export const UTILITIES = ['Electricity', 'Gas or heating oil', 'Water and sewer', 'Internet', 'Landline or TV', 'Rubbish and recycling (council or city)', 'Local property tax or council tax'];

const MS = 86400000;
export function parseDay(s: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t : null;
}
export function fmtDay(t: number): string { return new Date(t).toISOString().slice(0, 10); }
export function addDays(s: string, n: number): string | null { const t = parseDay(s); return t == null ? null : fmtDay(t + n * MS); }
export function daysBetween(a: string, b: string): number | null { const x = parseDay(a), y = parseDay(b); return x == null || y == null ? null : Math.round((y - x) / MS); }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function niceDay(s: string): string { const t = parseDay(s); if (t == null) return s; const d = new Date(t); return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; }

export type PlanPhase = { id: string; name: string; date: string; state: 'done-time' | 'now' | 'later'; tasks: Task[] };
/** Phases with their dates from the move date. A phase is 'now' from its date until the next phase starts;
 *  earlier phases are 'done-time' (their time has passed: catch up on anything not ticked). */
export function plan(move: string, today: string, o: Opts): PlanPhase[] | null {
  if (parseDay(move) == null || parseDay(today) == null) return null;
  const list = PHASES.map((p) => ({ id: p.id, name: p.name, date: addDays(move, p.offset)!, tasks: p.tasks.filter((t) => !t.when || t.when(o)) }));
  return list.map((p, i) => {
    const start = daysBetween(today, p.date)!, next = i + 1 < list.length ? daysBetween(today, list[i + 1].date)! : Infinity;
    const state = start > 0 ? 'later' : next > 0 ? 'now' : 'done-time';
    return { ...p, state };
  });
}

/** Plain-text list to copy. */
export function listText(move: string, phases: PlanPhase[], extra: { address: string[]; utilities: string[] }): string {
  const out = [`Moving checklist: move on ${niceDay(move)}`, ''];
  for (const p of phases) { out.push(`${p.name} (${niceDay(p.date)}):`); for (const t of p.tasks) out.push(`  [ ] ${t.text}`); }
  out.push('', 'Change of address:'); for (const a of extra.address) out.push(`  [ ] ${a}`);
  out.push('', 'Utilities (stop old, start new):'); for (const u of extra.utilities) out.push(`  [ ] ${u}`);
  return out.join('\n');
}

/** A calendar file with one all-day event per phase. No times, so it lands on the right day in any zone. */
export function icsText(phases: PlanPhase[]): string {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub//moving-checklist//EN', 'CALSCALE:GREGORIAN'];
  for (const p of phases) {
    const d = p.date.replace(/-/g, ''), e = addDays(p.date, 1)!.replace(/-/g, '');
    L.push('BEGIN:VEVENT', `UID:move-${p.id}-${d}@fibub.com`, `DTSTAMP:${d}T000000Z`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${e}`, `SUMMARY:${esc('Move: ' + p.name)}`, `DESCRIPTION:${esc(p.tasks.map((t) => '- ' + t.text).join('\n'))}`, 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.join('\r\n');
}
