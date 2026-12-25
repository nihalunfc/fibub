// Pure maths for the fasting timer (#T1543). No DOM.
export interface Plan { id: string; name: string; fast: number }
export const PLANS: Plan[] = [
  { id: '16', name: '16:8', fast: 16 },
  { id: '18', name: '18:6', fast: 18 },
  { id: '20', name: '20:4', fast: 20 },
  { id: '23', name: 'OMAD (one meal a day)', fast: 23 },
];
export interface Fast { start: number; goalH: number }
export interface Done { start: number; end: number; goalH: number }

/** Hours of fasting and hours of eating for a plan such as 16:8. */
export const window24 = (fastH: number) => ({ fast: fastH, eat: Math.max(0, 24 - fastH) });

export const elapsedMs = (f: Fast, now: number) => Math.max(0, now - f.start);
export const remainingMs = (f: Fast, now: number) => Math.max(0, f.goalH * 3600000 - elapsedMs(f, now));
export const percent = (f: Fast, now: number) => Math.min(100, (elapsedMs(f, now) / (f.goalH * 3600000)) * 100);
export const endsAt = (f: Fast) => f.start + f.goalH * 3600000;

/** h:mm:ss, hours not capped at 24. */
export const fmtDur = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};
/** Valid custom fasting length: more than 0 and at most 72 hours. */
export const validHours = (h: number) => Number.isFinite(h) && h > 0 && h <= 72;
export const finish = (f: Fast, end: number): Done => ({ start: f.start, end: Math.max(end, f.start), goalH: f.goalH });
export const reached = (d: Done) => d.end - d.start >= d.goalH * 3600000 - 1000;
export const summary = (h: Done[]) => {
  const n = h.length, ok = h.filter(reached).length;
  const total = h.reduce((a, d) => a + (d.end - d.start), 0);
  return { n, ok, avgMs: n ? total / n : 0, longestMs: h.reduce((a, d) => Math.max(a, d.end - d.start), 0) };
};
