// Hiking time (#T1420). Naismith's rule, a simplified fitness factor, Langmuir descent corrections and Tobler's function.
export interface Leg { km: number; up: number; down: number } // distance km, ascent m, descent m
export const FITNESS: Record<string, { label: string; f: number }> = {
  vfit: { label: 'Very fit (regular hill walker)', f: 0.85 },
  fit: { label: 'Fit (the rule as written)', f: 1 },
  avg: { label: 'Average (walks now and then)', f: 1.25 },
  low: { label: 'Not very fit, or carrying a heavy pack', f: 1.5 },
};
export const NAISMITH_KMH = 5, NAISMITH_M_PER_H = 600;
export const naismithH = (l: Leg) => l.km / NAISMITH_KMH + l.up / NAISMITH_M_PER_H;
// Langmuir: on slopes between 5 and 12 degrees take off 10 min per 300 m of descent; steeper than 12 degrees add 10 min per 300 m.
export function slopeDeg(km: number, m: number) { return km > 0 ? (Math.atan(m / (km * 1000)) * 180) / Math.PI : m > 0 ? 90 : 0; }
export function langmuirH(l: Leg): number {
  const s = slopeDeg(l.km, l.down);
  if (s >= 5 && s <= 12) return -(l.down / 300) * (10 / 60);
  if (s > 12) return (l.down / 300) * (10 / 60);
  return 0;
}
// Tobler's hiking function: km/h = 6 exp(-3.5 |slope + 0.05|), slope as rise over run.
export const toblerKmh = (slope: number) => 6 * Math.exp(-3.5 * Math.abs(slope + 0.05));
// A leg with climbing and descending is split into an uphill part and a downhill part, sharing the distance in proportion to the height gained and lost.
export function toblerH(l: Leg): number {
  const t = l.up + l.down;
  if (l.km <= 0) return 0;
  if (t <= 0) return l.km / toblerKmh(0);
  const kmUp = (l.km * l.up) / t, kmDown = l.km - kmUp;
  let h = 0;
  if (kmUp > 0) h += kmUp / toblerKmh(l.up / (kmUp * 1000));
  if (kmDown > 0) h += kmDown / toblerKmh(-l.down / (kmDown * 1000));
  return h;
}
export type Method = 'naismith' | 'tobler';
export interface Row { km: number; up: number; down: number; h: number; langmuir: number }
export function plan(legs: Leg[], method: Method, fitness: string, langmuir: boolean) {
  const f = FITNESS[fitness]?.f ?? 1;
  const rows: Row[] = legs.map((l) => {
    const base = method === 'naismith' ? naismithH(l) : toblerH(l);
    const lm = method === 'naismith' && langmuir ? langmuirH(l) : 0;
    return { ...l, langmuir: lm, h: Math.max(0, (base + lm) * f) };
  });
  const walkH = rows.reduce((s, r) => s + r.h, 0);
  return { rows, walkH, km: legs.reduce((s, l) => s + l.km, 0), up: legs.reduce((s, l) => s + l.up, 0), down: legs.reduce((s, l) => s + l.down, 0) };
}
export const parseClock = (s: string): number => { const m = /^\s*(\d{1,2})[:.h]?(\d{2})\s*$/.exec(s); if (!m) return NaN; const h = +m[1], mi = +m[2]; return h > 23 || mi > 59 ? NaN : h * 60 + mi; };
export const fmtClock = (min: number) => { const m = ((Math.round(min) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
export const fmtDur = (h: number) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
// Latest start so you finish before sunset minus a safety margin. restMin is the total time of stops.
export function latestStart(sunsetMin: number, marginMin: number, walkH: number, restMin: number) {
  const total = walkH * 60 + restMin, start = sunsetMin - marginMin - total;
  return { startMin: start, total, previousDay: start < 0 };
}
