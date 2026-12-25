// Egg incubation calendar maths. Plain TypeScript, no DOM. #T2191
// Day 0 is the day the eggs go in. The hatch date is day 0 plus the incubation days.
// The species numbers are common poultry-keeper rules of thumb, editable on the page.
export type Species = { id: string; name: string; days: number; lockdown: number; candle: number[]; humEarly: string; humLock: string; note: string };
export const TEMP_C = 37.5, TEMP_F = 99.5; // forced-air incubator, measured at the top of the eggs
export const STILL_C = 38.3, STILL_F = 101; // still-air incubator, measured at the top of the eggs
export const SPECIES: Species[] = [
  { id: 'chicken', name: 'Chicken', days: 21, lockdown: 18, candle: [7, 14], humEarly: '45 to 55%', humLock: '65 to 70%', note: 'Most breeds hatch on day 21; bantams can be a day early.' },
  { id: 'duck', name: 'Duck (Pekin and most breeds)', days: 28, lockdown: 25, candle: [7, 14, 21], humEarly: '55 to 60%', humLock: '70 to 75%', note: 'Duck eggs are often misted or cooled for a few minutes a day in some guides; follow your incubator manual.' },
  { id: 'muscovy', name: 'Muscovy duck', days: 35, lockdown: 32, candle: [7, 14, 21, 28], humEarly: '55 to 60%', humLock: '70 to 75%', note: 'Muscovy takes about 35 days, a week longer than other ducks.' },
  { id: 'quail', name: 'Quail (Japanese or Coturnix)', days: 17, lockdown: 14, candle: [6, 12], humEarly: '45 to 50%', humLock: '65 to 70%', note: 'Quail eggs are small and often hatch on day 17 or 18.' },
  { id: 'goose', name: 'Goose', days: 30, lockdown: 27, candle: [7, 14, 21], humEarly: '50 to 55%', humLock: '70 to 75%', note: 'Goose eggs take 28 to 35 days depending on breed.' },
  { id: 'turkey', name: 'Turkey', days: 28, lockdown: 25, candle: [7, 14, 21], humEarly: '55 to 60%', humLock: '65 to 70%', note: 'Turkey eggs take about 28 days.' },
];
export type Ymd = { y: number; m: number; d: number };
export const parseYmd = (s: string): Ymd | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3], t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? { y, m: mo, d } : null;
};
export const addDays = (s: Ymd, n: number): Ymd => { const t = new Date(Date.UTC(s.y, s.m - 1, s.d + n)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
export const isoOf = (s: Ymd) => `${s.y}-${String(s.m).padStart(2, '0')}-${String(s.d).padStart(2, '0')}`;
export const dayName = (s: Ymd) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(Date.UTC(s.y, s.m - 1, s.d)).getUTCDay()];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const niceDate = (s: Ymd) => `${dayName(s).slice(0, 3)} ${s.d} ${MONTHS[s.m - 1]} ${s.y}`;
/** "7, 14, 18" to [7, 14, 18]; returns null when something is not a whole number. */
export const parseDays = (s: string): number[] | null => {
  const t = s.trim();
  if (t === '') return [];
  const out = t.split(/[,\s]+/).filter(Boolean).map(Number);
  return out.every((n) => Number.isInteger(n) && n >= 1) ? [...new Set(out)].sort((a, b) => a - b) : null;
};
export type Step = { day: number; date: Ymd; kind: 'set' | 'turn' | 'candle' | 'lockdown' | 'hatch'; label: string };
/** The calendar from the set date, total days, lockdown day and candling days. */
export function schedule(set: Ymd, days: number, lockdown: number, candle: number[]): Step[] {
  const at = (n: number) => addDays(set, n);
  const steps: Step[] = [
    { day: 0, date: at(0), kind: 'set', label: 'Eggs go in. Warm the incubator for a day or so first.' },
    { day: 1, date: at(1), kind: 'turn', label: 'Start turning: at least 3 times a day, or on an automatic turner.' },
  ];
  for (const c of candle) if (c < lockdown) steps.push({ day: c, date: at(c), kind: 'candle', label: `Candle: remove clear eggs and any with a blood ring.` });
  steps.push({ day: lockdown, date: at(lockdown), kind: 'lockdown', label: 'Stop turning (lockdown). Raise the humidity and do not open the lid.' });
  for (const c of candle) if (c >= lockdown && c < days) steps.push({ day: c, date: at(c), kind: 'candle', label: 'Candle only if you must; opening now costs humidity.' });
  steps.push({ day: days, date: at(days), kind: 'hatch', label: 'Expected hatch day. Hatching can start a day early and run a day or two late.' });
  return steps.sort((a, b) => a.day - b.day || (a.kind === 'set' ? -1 : 1));
}
export const checkInputs = (days: number, lockdown: number): string => {
  if (!Number.isInteger(days) || days < 10 || days > 45) return 'Type the days to incubate as a whole number from 10 to 45.';
  if (!Number.isInteger(lockdown) || lockdown < 2 || lockdown >= days) return 'The stop-turning day must be a whole number after day 1 and before the hatch day.';
  return '';
};
