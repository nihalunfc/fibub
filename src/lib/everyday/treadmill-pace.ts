// Treadmill speed, pace and incline (ACSM running equation). Plain TypeScript, no DOM.
export const MILE_M = 1609.344;
export const MPH_TO_MMIN = 26.8224; // metres per minute in 1 mph
export type Unit = 'mph' | 'kmh';
export const toMmin = (speed: number, u: Unit) => (u === 'mph' ? speed * MPH_TO_MMIN : (speed * 1000) / 60);
export const fromMmin = (m: number, u: Unit) => (u === 'mph' ? m / MPH_TO_MMIN : (m * 60) / 1000);
/** Seconds per km and per mile from a speed in metres per minute. */
export const paceKm = (m: number) => (1000 / m) * 60;
export const paceMile = (m: number) => (MILE_M / m) * 60;
/** Speed in m/min from a pace in seconds per km or per mile. */
export const speedFromPace = (sec: number, per: 'km' | 'mi') => ((per === 'km' ? 1000 : MILE_M) / sec) * 60;
/** ACSM running equation: ml O2 per kg per min. Grade as a fraction (0.05 = 5%). */
export const vo2 = (mmin: number, grade: number) => 3.5 + 0.2 * mmin + 0.9 * mmin * grade;
/** Flat speed with the same oxygen cost: 0.2 f = 0.2 v + 0.9 v g, so f = v (1 + 4.5 g). */
export const flatEquivalent = (mmin: number, grade: number) => mmin * (1 + 4.5 * grade);
/** kcal per minute: litres of O2 per minute x 5 kcal. Net removes the resting 3.5. */
export const kcalMin = (v: number, kg: number, net = false) => (((net ? v - 3.5 : v) * kg) / 1000) * 5;
export function fmtPace(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '–';
  const r = Math.round(sec), m = Math.floor(r / 60), s = r - m * 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
export function parsePace(s: string): number {
  const t = s.trim();
  if (!/^\d+(:\d{1,2}(\.\d+)?)?$/.test(t)) return NaN;
  const [m, sec] = t.split(':');
  return Number(m) * 60 + (sec ? Number(sec) : 0);
}
export function fmtDur(sec: number): string {
  const r = Math.round(sec), h = Math.floor(r / 3600), m = Math.floor((r % 3600) / 60), s = r % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}
