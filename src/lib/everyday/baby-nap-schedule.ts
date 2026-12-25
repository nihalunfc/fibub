// Baby nap schedule maths. Plain TypeScript, no DOM. An estimate from typical wake windows, not medical advice.
// Wake windows are not an official standard: these are fibub's midpoints of the ranges that paediatric sleep
// guides commonly publish. Total sleep per day (hours) follows the National Sleep Foundation 2015 ranges.
export interface Band { from: number; to: number; naps: number; wake: number; nap: number; range: string; sleep: [number, number]; note: string }
export const BANDS: Band[] = [
  { from: 0, to: 2, naps: 5, wake: 60, nap: 60, range: '45 to 75 minutes', sleep: [14, 17], note: 'Newborns sleep in short stretches day and night and feed often. Follow your baby\'s cues; times are only a rough guide.' },
  { from: 2, to: 3, naps: 4, wake: 75, nap: 60, range: '60 to 90 minutes', sleep: [14, 17], note: 'Naps are still short and unpredictable at this age.' },
  { from: 3, to: 4, naps: 4, wake: 90, nap: 60, range: '75 to 120 minutes', sleep: [14, 17], note: 'A day rhythm is starting to appear.' },
  { from: 4, to: 6, naps: 3, wake: 120, nap: 75, range: '90 to 150 minutes', sleep: [12, 15], note: 'Many babies settle into three naps around now.' },
  { from: 6, to: 8, naps: 3, wake: 135, nap: 75, range: '2 to 3 hours', sleep: [12, 15], note: 'The third nap is usually a short catnap that gets dropped soon.' },
  { from: 8, to: 10, naps: 2, wake: 165, nap: 90, range: '2.5 to 3.5 hours', sleep: [12, 15], note: 'Most babies move to two naps between 7 and 9 months.' },
  { from: 10, to: 15, naps: 2, wake: 180, nap: 90, range: '3 to 4 hours', sleep: [12, 15], note: 'Two naps a day is typical until about 15 to 18 months.' },
  { from: 15, to: 18, naps: 1, wake: 270, nap: 120, range: '4 to 5 hours', sleep: [11, 14], note: 'Most toddlers move to one nap between 12 and 18 months; the change can take weeks.' },
  { from: 18, to: 24, naps: 1, wake: 300, nap: 120, range: '4.5 to 6 hours', sleep: [11, 14], note: 'One midday nap.' },
  { from: 24, to: 36.0001, naps: 1, wake: 330, nap: 90, range: '5 to 6.5 hours', sleep: [11, 14], note: 'The nap gets shorter, and some children start to skip it. Many drop it between 3 and 5 years.' },
];
export const bandFor = (months: number): Band | undefined => (Number.isFinite(months) && months >= 0 ? BANDS.find((b) => months >= b.from && months < b.to) : undefined);

export interface Slot { kind: 'wake' | 'nap' | 'bed'; start: number; end: number }
/** Build the day. All times are minutes from midnight (can pass 1440 for next day). */
export function schedule(o: { months: number; wakeAt: number; naps?: number; windowMin?: number; napMin?: number }) {
  const b = bandFor(o.months);
  if (!b) return null;
  const naps = Math.max(0, Math.min(6, Math.round(o.naps ?? b.naps)));
  const w = o.windowMin && o.windowMin > 0 ? o.windowMin : b.wake;
  const nap = o.napMin && o.napMin > 0 ? o.napMin : b.nap;
  const slots: Slot[] = [{ kind: 'wake', start: o.wakeAt, end: o.wakeAt }];
  let t = o.wakeAt;
  for (let i = 0; i <= naps; i++) {
    const first = i === 0, last = i === naps;
    let win = w;
    if (naps >= 2) { if (first) win = w - 15; if (last) win = w + (naps >= 3 ? 15 : 30); }
    else if (naps === 1 && last) win = w + 15;
    t += win;
    if (last) { slots.push({ kind: 'bed', start: t, end: t }); break; }
    const len = naps >= 3 && i === naps - 1 ? Math.min(nap, 45) : nap;
    slots.push({ kind: 'nap', start: t, end: t + len });
    t += len;
  }
  const napTotal = slots.filter((s) => s.kind === 'nap').reduce((a, s) => a + s.end - s.start, 0);
  return { band: b, slots, naps, napTotal, nightHours: [Math.max(0, b.sleep[0] - napTotal / 60), Math.max(0, b.sleep[1] - napTotal / 60)] as [number, number] };
}
/** "7:30 am" style text for minutes from midnight. */
export function clock(min: number, h24 = false) {
  const m = ((Math.round(min) % 1440) + 1440) % 1440, h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
  return h24 ? `${String(h).padStart(2, '0')}:${mm}` : `${h % 12 || 12}:${mm} ${h < 12 ? 'am' : 'pm'}`;
}
export const parseTime = (s: string) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim()); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : NaN; };
export const dur = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ' ' + (min % 60) + ' min' : ''}` : `${min} min`);
