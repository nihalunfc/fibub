// Screen size maths (#T1419). Pure functions, inches unless named otherwise.
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export interface Dims { w: number; h: number; area: number; diag: number }
export function dimsFromRatio(diag: number, aw: number, ah: number): Dims {
  const d = Math.hypot(aw, ah), w = (diag * aw) / d, h = (diag * ah) / d;
  return { w, h, area: w * h, diag };
}
export const ppi = (px: number, py: number, diag: number) => Math.hypot(px, py) / diag;
export const diagFromResolutionPpi = (px: number, py: number, p: number) => Math.hypot(px, py) / p;
const COMMON: [number, number][] = [[1, 1], [5, 4], [4, 3], [3, 2], [16, 10], [16, 9], [21, 9], [32, 9], [2, 1], [18, 9], [19.5, 9], [9, 16]];
export function simplifyRatio(px: number, py: number) {
  const g = gcd(px, py), sw = px / g, sh = py / g;
  const r = px / py;
  let best = COMMON[0], err = Infinity;
  for (const c of COMMON) { const e = Math.abs(c[0] / c[1] - r) / r; if (e < err) { err = e; best = c; } }
  const exact = sw <= 40 && sh <= 40;
  return { exact: `${sw}:${sh}`, decimal: r, nearest: `${best[0]}:${best[1]}`, nearestErrPct: err * 100, isNearestExact: err < 1e-9, small: exact };
}
// Viewing distance so the screen's width fills the given angle (SMPTE 30 degrees, THX 40 degrees).
export const viewDistance = (width: number, angleDeg: number) => width / (2 * Math.tan((angleDeg * Math.PI) / 360));
export const SMPTE = 30, THX = 40;
// Distance at which a person with 20/20 sight can no longer see single pixels (1 arcminute).
export const retinaDistance = (ppiValue: number) => 1 / (ppiValue * Math.tan(Math.PI / 10800));
export function compare(a: Dims, b: Dims) {
  return { areaRatio: b.area / a.area, widthDiff: b.w - a.w, heightDiff: b.h - a.h, areaDiffPct: (b.area / a.area - 1) * 100 };
}
export const IN_CM = 2.54;
