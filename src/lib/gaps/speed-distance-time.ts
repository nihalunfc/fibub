// Speed, distance, time (#T1421). Internal units: metres and seconds.
export const SPEED: Record<string, { label: string; ms: number }> = {
  kmh: { label: 'km/h', ms: 1000 / 3600 }, mph: { label: 'mph', ms: 1609.344 / 3600 },
  ms: { label: 'm/s', ms: 1 }, kn: { label: 'knots', ms: 1852 / 3600 },
};
export const DIST: Record<string, { label: string; m: number }> = {
  km: { label: 'km', m: 1000 }, mi: { label: 'miles', m: 1609.344 }, m: { label: 'metres', m: 1 }, nmi: { label: 'nautical miles', m: 1852 },
};
export const toMs = (v: number, u: string) => v * SPEED[u].ms;
export const fromMs = (v: number, u: string) => v / SPEED[u].ms;
export const toM = (v: number, u: string) => v * DIST[u].m;
export const fromM = (v: number, u: string) => v / DIST[u].m;
export const hmsToSec = (h: number, m: number, s: number) => h * 3600 + m * 60 + s;
export function secToHms(sec: number) {
  let t = Math.round(sec * 100) / 100; const h = Math.floor(t / 3600); t -= h * 3600; const m = Math.floor(t / 60); t -= m * 60;
  return { h, m, s: Math.round(t * 100) / 100 };
}
export const fmtHms = (sec: number) => { const r = secToHms(sec); const s = Number.isInteger(r.s) ? String(r.s).padStart(2, '0') : r.s.toFixed(2).padStart(5, '0'); return `${r.h}:${String(r.m).padStart(2, '0')}:${s}`; };
export type Solve = 'speed' | 'distance' | 'time';
// Inputs in base units (m/s, m, s); returns the missing one in base units, or an error.
export function solve(what: Solve, speed: number, dist: number, time: number): { v?: number; err?: string } {
  if (what === 'speed') return time > 0 ? { v: dist / time } : { err: 'Time must be more than 0.' };
  if (what === 'distance') return { v: speed * time };
  return speed > 0 ? { v: dist / speed } : { err: 'Speed must be more than 0.' };
}
// Average speed over legs given as distance and speed: total distance divided by total time. With equal distances this is the harmonic mean.
export function average(legs: { dist: number; speed: number }[]) {
  let d = 0, t = 0;
  for (const l of legs) { if (!(l.speed > 0) || !(l.dist >= 0)) return { err: 'Each leg needs a distance and a speed above 0.' }; d += l.dist; t += l.dist / l.speed; }
  if (t <= 0) return { err: 'Add a leg with a distance.' };
  const arith = legs.reduce((s, l) => s + l.speed, 0) / legs.length;
  return { dist: d, time: t, avg: d / t, arith };
}
// Pace as seconds per km or per mile from a speed in m/s.
export const paceSec = (ms: number, per: 'km' | 'mi') => (ms > 0 ? DIST[per].m / ms : NaN);
export const fmtPace = (sec: number) => { if (!Number.isFinite(sec)) return '-'; let m = Math.floor(sec / 60), s = Math.round(sec - m * 60); if (s === 60) { m++; s = 0; } return `${m}:${String(s).padStart(2, '0')}`; };
export const RACES: [string, number][] = [['5 km', 5000], ['10 km', 10000], ['Half marathon', 21097.5], ['Marathon', 42195]];
