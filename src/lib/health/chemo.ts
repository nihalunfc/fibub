// Treatment cycle dates, blood-count maths and side-effect records for the chemotherapy tools. Plain code, no DOM.

const addDays = (iso: string, n: number) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
export { addDays };
export const validDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));

export type Plan = { name: string; start: string; length: number; cycles: number; days: number[]; bloodBefore: number; low: [number, number] | null; extras: { day: number; label: string }[]; delays: Record<number, number> };
export type Ev = { date: string; kind: 'treat' | 'blood' | 'low' | 'extra'; cycle: number; day: number; label: string };
export type Cycle = { n: number; start: string; treat: string[]; blood: string | null; low: [string, string] | null; delay: number };

/** "1, 8, 15" -> [1, 8, 15] (days of the cycle, day 1 = cycle start). */
export function parseDays(s: string): number[] { return [...new Set(s.split(/[,;\s]+/).map((x) => Number(x)).filter((x) => Number.isInteger(x) && x >= 1))].sort((a, b) => a - b); }
/** Lines like "2: growth factor injection" or "Day 2 - injection". */
export function parseExtras(s: string) { return s.split('\n').map((l) => l.match(/^\s*(?:day\s*)?(\d+)\s*[:\-–]\s*(.+)$/i)).filter(Boolean).map((m) => ({ day: Number(m![1]), label: m![2].trim().slice(0, 60) })); }
/** Lines like "3: 7" or "cycle 3 delayed 7" -> {3: 7} (days the cycle, and every later one, moved). */
export function parseDelays(s: string): Record<number, number> {
  const out: Record<number, number> = {};
  for (const l of s.split('\n')) { const m = l.match(/(\d+)\D+(\d+)/); if (m) out[Number(m[1])] = (out[Number(m[1])] ?? 0) + Number(m[2]); }
  return out;
}
export function schedule(p: Plan): { cycles: Cycle[]; events: Ev[]; end: string } {
  const cycles: Cycle[] = [], events: Ev[] = [];
  let shift = 0;
  for (let c = 1; c <= p.cycles; c++) {
    const d = p.delays[c] ?? 0; shift += d;
    const start = addDays(p.start, (c - 1) * p.length + shift);
    const treat = p.days.map((x) => addDays(start, x - 1));
    treat.forEach((t, i) => events.push({ date: t, kind: 'treat', cycle: c, day: p.days[i], label: `${p.name || 'Treatment'}: cycle ${c}, day ${p.days[i]}` }));
    const blood = p.bloodBefore > 0 ? addDays(start, -p.bloodBefore) : null;
    if (blood) events.push({ date: blood, kind: 'blood', cycle: c, day: 1 - p.bloodBefore, label: `Blood test before cycle ${c}` });
    const low: [string, string] | null = p.low ? [addDays(start, p.low[0] - 1), addDays(start, p.low[1] - 1)] : null;
    if (low) events.push({ date: low[0], kind: 'low', cycle: c, day: p.low![0], label: `Cycle ${c}: blood counts usually lowest until ${low[1]}. Check your temperature if unwell.` });
    for (const x of p.extras) events.push({ date: addDays(start, x.day - 1), kind: 'extra', cycle: c, day: x.day, label: `Cycle ${c}, day ${x.day}: ${x.label}` });
    cycles.push({ n: c, start, treat, blood, low, delay: d });
  }
  events.sort((a, b) => a.date.localeCompare(b.date));
  const lastC = cycles[cycles.length - 1];
  return { cycles, events, end: lastC ? addDays(lastC.start, p.length - 1) : p.start };
}
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = (line: string) => { const out: string[] = []; let s = line; while (s.length > 74) { out.push(s.slice(0, 74)); s = ' ' + s.slice(74); } out.push(s); return out.join('\r\n'); };
/** All-day calendar events (.ics) for the plan. */
export function planIcs(events: Ev[], stamp = '20260101T000000Z'): string {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub//chemo calendar//EN', 'CALSCALE:GREGORIAN'];
  events.forEach((e, i) => {
    L.push('BEGIN:VEVENT', `UID:chemo-${i}-${e.date}@fibub.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${e.date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${addDays(e.date, 1).replace(/-/g, '')}`, fold(`SUMMARY:${esc(e.label)}`));
    if (e.kind === 'treat' || e.kind === 'blood') L.push('BEGIN:VALARM', 'ACTION:DISPLAY', fold(`DESCRIPTION:${esc(e.label)} tomorrow`), 'TRIGGER:-P1D', 'END:VALARM');
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}

// ---------- Blood counts ----------
/** Absolute neutrophil count from white cells (x10^9/L) and the % of neutrophils plus bands. */
export const anc = (wbc: number, neutPct: number, bandPct = 0) => (wbc * (neutPct + bandPct)) / 100;
/** CTCAE v5.0 grades, counts in 10^9/L (= 10^3/µL) and haemoglobin in g/dL. lln = the lab's lower limit of normal. */
export function gradeAnc(x: number, lln = 2.0) { return x < 0.5 ? 4 : x < 1.0 ? 3 : x < 1.5 ? 2 : x < lln ? 1 : 0; }
export function gradePlt(x: number, lln = 150) { return x < 25 ? 4 : x < 50 ? 3 : x < 75 ? 2 : x < lln ? 1 : 0; }
export function gradeHb(x: number, lln = 12) { return x < 8 ? 3 : x < 10 ? 2 : x < lln ? 1 : 0; }
export function gradeWbc(x: number, lln = 4.0) { return x < 1.0 ? 4 : x < 2.0 ? 3 : x < 3.0 ? 2 : x < lln ? 1 : 0; }

// ---------- Side effects ----------
export const SYMPTOMS = ['Tiredness', 'Nausea', 'Vomiting', 'Diarrhoea', 'Constipation', 'Mouth sores', 'Tingling or numbness', 'Pain', 'Poor appetite', 'Hot flushes', 'Joint aches', 'Low mood', 'Poor sleep', 'Skin or nail changes'] as const;
export type DiaryEntry = { date: string; temp: number | null; scores: Record<string, number>; note: string };
/** Fever threshold most cancer centres give for people on chemotherapy: 38.0 °C (100.4 °F). */
export const FEVER_C = 38.0;
export const toC = (t: number) => (t > 50 ? ((t - 32) * 5) / 9 : t);
export function flags(e: DiaryEntry): string[] {
  const f: string[] = [];
  if (e.temp !== null && toC(e.temp) >= FEVER_C) f.push(`Temperature ${e.temp}${e.temp > 50 ? ' °F' : ' °C'}: at or above 38.0 °C (100.4 °F). During chemotherapy this needs an urgent call to your treatment helpline.`);
  const sev = Object.entries(e.scores).filter(([, v]) => v >= 3).map(([k]) => k);
  if (sev.length) f.push(`Severe (3 or 4): ${sev.join(', ')}. Tell your care team today.`);
  return f;
}
export function diaryCsv(entries: DiaryEntry[]): string[][] {
  return [['date', 'temperature', ...SYMPTOMS, 'note'], ...entries.map((e) => [e.date, e.temp === null ? '' : String(e.temp), ...SYMPTOMS.map((s) => String(e.scores[s] ?? '')), e.note])];
}
