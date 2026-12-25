// Workout log maths: volume, best set and estimated one-rep max. Plain functions, no DOM.
// The 1RM formulas are the ones the One-rep max tool uses (src/lib/everyday/body.ts).
import { FORMULAS } from './body.ts';

export type Entry = { id: number; date: string; ex: string; w: number; reps: number; sets: number };
export const FORMULA_NAMES = FORMULAS.map((f) => f[0]);

export const est1rm = (w: number, reps: number, formula = 'Epley') => {
  const f = FORMULAS.find((x) => x[0] === formula)?.[1] ?? FORMULAS[0][1];
  const v = f(w, reps);
  return Number.isFinite(v) ? v : NaN;
};
export const volume = (e: Pick<Entry, 'w' | 'reps' | 'sets'>) => e.w * e.reps * e.sets;

/** Returns an error sentence, or '' when the numbers can be logged. */
export const checkEntry = (ex: string, w: number, reps: number, sets: number) => {
  if (!ex.trim()) return 'Type the exercise name, for example Squat.';
  if (!Number.isFinite(w) || w < 0) return 'Weight must be 0 or more (use 0 for body weight).';
  if (w > 2000) return 'That weight looks too large. Check the number and the unit.';
  if (!Number.isInteger(reps) || reps < 1) return 'Reps must be a whole number of 1 or more.';
  if (reps > 100) return 'Reps above 100 look like a typing slip.';
  if (!Number.isInteger(sets) || sets < 1) return 'Sets must be a whole number of 1 or more.';
  if (sets > 50) return 'Sets above 50 look like a typing slip.';
  return '';
};

export type ExSummary = { ex: string; sets: number; volume: number; bestW: number; bestReps: number; best1rm: number };
export const summarise = (entries: Entry[], formula = 'Epley') => {
  const by = new Map<string, ExSummary>();
  let sets = 0, vol = 0;
  for (const e of entries) {
    const key = e.ex.trim().toLowerCase();
    let s = by.get(key);
    if (!s) { s = { ex: e.ex.trim(), sets: 0, volume: 0, bestW: 0, bestReps: 0, best1rm: 0 }; by.set(key, s); }
    s.sets += e.sets; s.volume += volume(e); sets += e.sets; vol += volume(e);
    const r = est1rm(e.w, e.reps, formula);
    if (Number.isFinite(r) && r > s.best1rm) { s.best1rm = r; s.bestW = e.w; s.bestReps = e.reps; }
  }
  return { sets, volume: vol, perEx: [...by.values()].sort((a, b) => b.volume - a.volume) };
};

const csvCell = (v: string | number) => {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stop spreadsheets running typed text as a formula
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCsv = (entries: Entry[], unit: string, formula = 'Epley') => {
  const head = ['Date', 'Exercise', `Weight (${unit})`, 'Reps', 'Sets', `Volume (${unit})`, `Est. 1RM (${unit}, ${formula})`];
  const rows = entries.map((e) => {
    const r = est1rm(e.w, e.reps, formula);
    return [e.date, e.ex, e.w, e.reps, e.sets, round(volume(e)), Number.isFinite(r) ? round(r) : ''];
  });
  return [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
};
export const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

/** Reads back what was kept in the browser; anything odd is dropped. */
export const parseKept = (raw: string | null): Entry[] => {
  try {
    const a = JSON.parse(raw || '[]');
    if (!Array.isArray(a)) return [];
    return a.filter((e) => e && typeof e.ex === 'string' && Number.isFinite(e.w) && Number.isInteger(e.reps) && Number.isInteger(e.sets) && typeof e.date === 'string' && Number.isFinite(e.id)).map((e) => ({ id: e.id, date: e.date, ex: e.ex.slice(0, 60), w: e.w, reps: e.reps, sets: e.sets }));
  } catch { return []; }
};
