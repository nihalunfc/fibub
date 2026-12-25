// Rowing machine split <-> watts (Concept2 pace formula: watts = 2.80 / pace^3, pace in seconds per metre).
export const K = 2.8;
export const wattsFromSplit = (splitSec: number) => K / Math.pow(splitSec / 500, 3);
export const splitFromWatts = (w: number) => Math.cbrt(K / w) * 500;
export const timeForDistance = (splitSec: number, m: number) => (splitSec * m) / 500;
/** Calories from mechanical work: kcal = watts x seconds / 4184 / efficiency. Efficiency is an assumption (default 0.25). */
export const kcal = (w: number, sec: number, eff = 0.25) => (w * sec) / 4184 / eff;
export function parseTime(s: string): number {
  const t = s.trim();
  if (!/^\d+(:\d{1,2}(\.\d+)?)?(:\d{1,2}(\.\d+)?)?$/.test(t)) return NaN;
  return t.split(':').map(Number).reduce((a, v) => a * 60 + v, 0);
}
/** mm:ss.t (tenths) for splits, h:mm:ss for long times. */
export function fmt(sec: number, tenths = false): string {
  if (!Number.isFinite(sec) || sec < 0) return '–';
  const v = tenths ? Math.round(sec * 10) / 10 : Math.round(sec);
  const h = Math.floor(v / 3600), m = Math.floor((v % 3600) / 60), s = v - h * 3600 - m * 60;
  const ss = tenths ? s.toFixed(1).padStart(4, '0') : String(s).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
