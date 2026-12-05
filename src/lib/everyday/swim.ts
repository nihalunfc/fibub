// Swim pace, critical swim speed (CSS), SWOLF and intervals. Times in seconds, distances in metres or yards.
export const YD = 0.9144; // metres in a yard
export const paceP100 = (dist: number, sec: number) => (sec / dist) * 100;

/** Critical swim speed from a 400 and a 200 time (Wakayoshi 1992): CSS = (D400 - D200) / (T400 - T200). Returns metres per second, or NaN. */
export function css(t400: number, t200: number, d400 = 400, d200 = 200): number {
  if (!(t400 > t200) || !(t200 > 0)) return NaN;
  return (d400 - d200) / (t400 - t200);
}

export const swolf = (strokes: number, sec: number) => strokes + sec;

export function parseTime(s: string): number {
  const t = s.trim();
  if (!t) return NaN;
  const p = t.split(':');
  if (p.length > 3 || p.some((x) => !/^\d+(\.\d+)?$/.test(x.trim()))) return NaN;
  return p.map(Number).reduce((a, v) => a * 60 + v, 0);
}

export function fmt(sec: number, tenths = false): string {
  if (!Number.isFinite(sec) || sec < 0) return '–';
  const v = tenths ? Math.round(sec * 10) / 10 : Math.round(sec);
  const h = Math.floor(v / 3600), m = Math.floor((v % 3600) / 60), s = v - h * 3600 - m * 60;
  const ss = tenths ? s.toFixed(1).padStart(4, '0') : String(s).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
