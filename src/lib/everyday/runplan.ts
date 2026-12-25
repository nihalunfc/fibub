// Running plan maker: fibub's own plan structure (no copied plan text). Dates are local calendar dates; no DOM.
export type Goal = '5k' | '10k' | 'half';
export type Session = { date: Date; day: number; kind: 'easy' | 'quality' | 'long' | 'recovery' | 'race' | 'walkrun'; title: string; detail: string; km: number | null; min: number | null };
export type Week = { n: number; monday: Date; sessions: Session[]; km: number | null; min: number | null; note: string };
export type Plan = { goal: Goal; weeks: Week[]; raceDate: Date; warnings: string[]; raceKm: number };
export type Opts = { goal: Goal; mode: 'start' | 'race'; date: string; weeks: number; runs: number; longDay: number; currentKm: number };

export const KM_PER_MILE = 1.609344;
export const RACE_KM: Record<Goal, number> = { '5k': 5, '10k': 10, half: 21.0975 };
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const LIMITS: Record<Goal, { min: number; def: number; max: number }> = { '5k': { min: 9, def: 9, max: 9 }, '10k': { min: 6, def: 10, max: 20 }, half: { min: 10, def: 12, max: 24 } };

export const parseDate = (s: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim()); if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3], 12); return d.getMonth() === +m[2] - 1 ? d : null;
};
export const addDays = (d: Date, n: number) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
export const dow = (d: Date) => (d.getDay() + 6) % 7; // Monday = 0
export const mondayOf = (d: Date) => addDays(d, -dow(d));
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Beginner walk-jog programme: one row per week, three sessions each (a, b, long day).
const BEGIN: { a: string; b: string; c: string; min: number }[] = [
  { a: '7 rounds of: jog 1 min, walk 2 min', b: '7 rounds of: jog 1 min, walk 2 min', c: '8 rounds of: jog 1 min, walk 2 min', min: 34 },
  { a: '5 rounds of: jog 2 min, walk 2 min', b: '5 rounds of: jog 2 min, walk 2 min', c: '6 rounds of: jog 2 min, walk 2 min', min: 34 },
  { a: '4 rounds of: jog 3 min, walk 2 min', b: '4 rounds of: jog 3 min, walk 2 min', c: '5 rounds of: jog 3 min, walk 2 min', min: 35 },
  { a: '3 rounds of: jog 5 min, walk 2 min', b: '3 rounds of: jog 5 min, walk 2 min', c: '4 rounds of: jog 5 min, walk 2 min', min: 38 },
  { a: '2 rounds of: jog 8 min, walk 2 min', b: '2 rounds of: jog 8 min, walk 2 min', c: 'jog 8 min, walk 2 min, jog 12 min', min: 36 },
  { a: '2 rounds of: jog 10 min, walk 1 min', b: '2 rounds of: jog 10 min, walk 1 min', c: 'jog 15 min, walk 1 min, jog 10 min', min: 38 },
  { a: 'jog 12 min, walk 1 min, jog 12 min', b: 'jog 12 min, walk 1 min, jog 12 min', c: 'jog 20 min, walk 1 min, jog 8 min', min: 40 },
  { a: 'jog 22 min without stopping', b: 'jog 22 min without stopping', c: 'jog 25 min without stopping', min: 40 },
  { a: 'jog 20 min easy', b: 'jog 15 min easy, then 4 relaxed 20-second pick-ups', c: 'Race day: 5 km at your own pace', min: 30 },
];

const round = (v: number, step = 0.5) => Math.max(step, Math.round(v / step) * step);
const kmText = (k: number) => `${Number.isInteger(k) ? k : k.toFixed(1)} km`;

export function generate(o: Opts): { plan?: Plan; error?: string } {
  const start = parseDate(o.date);
  if (!start) return { error: 'Type or pick a date.' };
  const L = LIMITS[o.goal];
  const W = o.goal === '5k' ? 9 : Math.round(o.weeks);
  if (!(W >= L.min && W <= L.max)) return { error: `A ${o.goal === '5k' ? '5K' : o.goal === '10k' ? '10K' : 'half marathon'} plan here runs ${L.min} to ${L.max} weeks.` };
  const runs = o.goal === '5k' ? 3 : Math.round(o.runs);
  if (!(runs >= 3 && runs <= 5)) return { error: 'Choose 3, 4 or 5 runs a week.' };
  const raceKm = RACE_KM[o.goal];
  const warnings: string[] = [];
  // The long-run day: the race weekday when a race date is given.
  const lg = o.mode === 'race' ? dow(start) : o.longDay;
  const raceMon = o.mode === 'race' ? mondayOf(start) : addDays(mondayOf(start), 7 * (W - 1));
  const mon1 = addDays(raceMon, -7 * (W - 1));
  const raceDate = addDays(raceMon, lg);
  const back = runs === 3 ? [0, 2, 4] : runs === 4 ? [0, 2, 4, 6] : [0, 2, 3, 5, 6];
  const runDays = back.map((b) => (lg - b + 7) % 7);
  const others = runDays.filter((d) => d !== lg).sort((a, b) => a - b);
  const now = new Date(); now.setHours(12, 0, 0, 0);
  if (o.mode === 'race' && mon1 < mondayOf(now)) warnings.push(`Week 1 would start ${mon1.toDateString()}, which is in the past. Choose a shorter plan or a later race.`);
  const weeks: Week[] = [];
  const peak = o.goal === '10k' ? 11 : 19;
  let startLong = Math.max(3, Math.min(o.currentKm, peak * 0.8));
  if (o.goal !== '5k') {
    if (!(o.currentKm >= 1 && o.currentKm <= 60)) return { error: 'Type the longest run you can do now (1 to 60 km).' };
    const taper = o.goal === 'half' ? 2 : 1, rampWeeks = Math.max(1, W - 1 - taper);
    const growth = Math.pow(peak / startLong, 1 / rampWeeks) - 1;
    if (growth > 0.15) warnings.push(`This is a big jump: your long run grows about ${Math.round(growth * 100)}% a week. A longer plan, or a start from a longer run, is kinder to your legs.`);
    if (o.currentKm < raceKm * 0.4) warnings.push(`Build up to ${raceKm >= 21 ? 'a 10 km run' : 'a 5 km run'} first if you can; this plan assumes a base of regular running.`);
  }
  for (let w = 1; w <= W; w++) {
    const monday = addDays(mon1, 7 * (w - 1));
    const list: Session[] = [];
    const mk = (day: number, kind: Session['kind'], title: string, detail: string, km: number | null, min: number | null) => list.push({ date: addDays(monday, day), day, kind, title, detail, km, min });
    let note = '';
    if (o.goal === '5k') {
      const b = BEGIN[w - 1];
      const wk = 'Walk briskly 5 min first and 5 min after. ';
      if (w === W) { mk(others[0], 'easy', 'Easy jog', wk + b.a, null, 30); mk(others[1], 'easy', 'Easy jog and pick-ups', wk + b.b, null, 30); mk(lg, 'race', 'Race day: 5 km', 'Warm up with a 10 minute walk, then run or jog the 5 km at a pace you can keep. Walk breaks are fine.', 5, null); note = 'Race week: keep it short and calm.'; }
      else { mk(others[0], 'walkrun', 'Jog and walk', wk + b.a, null, b.min); mk(others[1], 'walkrun', 'Jog and walk', wk + b.b, null, b.min); mk(lg, 'walkrun', 'Longer jog and walk', wk + b.c, null, b.min + 4); note = w % 3 === 0 ? 'If a week felt too hard, repeat it before moving on.' : ''; }
    } else {
      const taper = o.goal === 'half' ? 2 : 1, rampEnd = W - taper;
      const raceWeek = w === W;
      const step = (w - 1) / Math.max(1, rampEnd - 1);
      let long = Math.min(peak, startLong + (peak - startLong) * Math.min(1, step));
      if (w !== W && w % 4 === 0 && w < rampEnd) { long *= 0.75; note = 'Easier week: let your body absorb the work.'; }
      if (o.goal === 'half' && w === W - 1) { long = peak * 0.6; note = 'Taper: less running, same pace.'; }
      long = round(long);
      const easyKm = round(Math.max(3, long * 0.6)), recKm = round(Math.max(3, long * 0.4));
      const q = w % 2 === 1;
      const nInt = Math.min(6, 3 + Math.floor(w / 3)), tempo = Math.min(o.goal === 'half' ? 35 : 25, 10 + 2 * w);
      const quality = q
        ? { title: 'Intervals', detail: `Jog 10 min, then ${nInt} rounds of 3 min brisk (hard but controlled) + 2 min easy jog, then jog 5 min.`, km: round((15 + nInt * 5) / 6.5) }
        : { title: 'Tempo run', detail: `Jog 10 min, then ${tempo} min steady and comfortably hard (you could say a few words), then jog 5 min.`, km: round((15 + tempo) / 6.5) };
      if (raceWeek) {
        mk(others[0], 'easy', 'Shake-out run', `Easy ${kmText(3)}, relaxed, with 3 short pick-ups.`, 3, null);
        if (others[1] !== undefined && runs > 3) mk(others[1], 'easy', 'Easy run', `Easy ${kmText(3)}.`, 3, null);
        mk(lg, 'race', o.goal === '10k' ? 'Race day: 10 km' : 'Race day: half marathon', `Start easier than you feel; ${o.goal === '10k' ? '10 km' : '21.1 km'} at a pace you can keep.`, raceKm, null);
        note = 'Race week: sleep, drink, eat as usual.';
      } else {
        const taperQ = o.goal === 'half' && w === W - 1;
        // Types for the non-long days in time order: easy and quality, extras as easy or recovery.
        const types: ('quality' | 'easy' | 'recovery')[] = runs === 3 ? ['quality', 'easy'] : runs === 4 ? ['easy', 'quality', 'easy'] : ['recovery', 'easy', 'quality', 'easy'];
        others.forEach((d, i) => {
          const t = types[i];
          if (t === 'quality') mk(d, 'quality', quality.title, taperQ ? 'Short and sharp: ' + quality.detail.replace(/\d+ rounds/, '2 rounds').replace(/\d+ min steady/, '10 min steady') : quality.detail, taperQ ? 6 : quality.km, null);
          else if (t === 'easy') mk(d, 'easy', 'Easy run', `Easy pace: you can chat. ${kmText(easyKm)}.`, easyKm, null);
          else mk(d, 'recovery', 'Recovery jog', `Very easy and short. ${kmText(recKm)}.`, recKm, null);
        });
        mk(lg, 'long', 'Long run', `Slow and steady, ${kmText(long)}. Walk a minute at any point if you need it.`, long, null);
      }
    }
    // Start-date mode: drop sessions before the start date.
    const kept = list.filter((s) => o.mode === 'race' || s.date >= start).sort((a, b) => a.day - b.day);
    const km = o.goal === '5k' ? null : Math.round(kept.reduce((a, s) => a + (s.km || 0), 0) * 10) / 10;
    const min = o.goal === '5k' ? kept.reduce((a, s) => a + (s.min || 0), 0) || null : null;
    weeks.push({ n: w, monday, sessions: kept, km, min, note });
  }
  return { plan: { goal: o.goal, weeks, raceDate, warnings, raceKm } };
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const ymd = (d: Date) => iso(d).replace(/-/g, '');

/** An .ics calendar: one all-day event per session. */
export function toIcs(plan: Plan, stamp = new Date()): string {
  const z = `${stamp.getUTCFullYear()}${String(stamp.getUTCMonth() + 1).padStart(2, '0')}${String(stamp.getUTCDate()).padStart(2, '0')}T${String(stamp.getUTCHours()).padStart(2, '0')}${String(stamp.getUTCMinutes()).padStart(2, '0')}00Z`;
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub//running plan//EN', 'CALSCALE:GREGORIAN'];
  for (const w of plan.weeks) for (const s of w.sessions) {
    out.push('BEGIN:VEVENT', `UID:${ymd(s.date)}-${w.n}-${s.day}@fibub.com`, `DTSTAMP:${z}`, `DTSTART;VALUE=DATE:${ymd(s.date)}`, `DTEND;VALUE=DATE:${ymd(addDays(s.date, 1))}`,
      `SUMMARY:${esc('Run: ' + s.title + (s.km && s.kind !== 'race' ? ` (${kmText(s.km)})` : ''))}`, `DESCRIPTION:${esc(s.detail + ' Week ' + w.n + '. Estimates, not medical advice.')}`, 'END:VEVENT');
  }
  out.push('END:VCALENDAR');
  return out.join('\r\n') + '\r\n';
}

export function toCsv(plan: Plan): string {
  const rows = ['Week,Date,Day,Session,Details,Km'];
  for (const w of plan.weeks) for (const s of w.sessions) rows.push([w.n, iso(s.date), DAYS[s.day], s.title, `"${s.detail.replace(/"/g, '""')}"`, s.km ?? ''].join(','));
  return rows.join('\n');
}
