// Pure maths for the Paddle length calculator (#T2014). No DOM.
// Kayak: low-angle chart attributed to Werner Paddles on REI Expert Advice, "Kayak Paddles: How to Choose" (checked 2026-12-08).
// High-angle: about 10 cm shorter than low-angle (rule of thumb; makers' own charts differ). SUP: height plus a style allowance (rule of thumb, not from an opened chart).
export type Unit = 'metric' | 'imperial';
export type Angle = 'low' | 'high';
export type SupStyle = 'surf' | 'allround' | 'touring';

/** "178", "5'10", "5 ft 10", "70" (inches when imperial) -> cm. 0 when it cannot be read. */
export function parseHeightCm(s: string, unit: Unit): number {
  const t = String(s).trim().toLowerCase().replace(',', '.');
  if (!t) return 0;
  if (unit === 'metric') { const v = parseFloat(t); return Number.isFinite(v) && v > 0 ? v : 0; }
  const m = t.match(/^(\d+(?:\.\d+)?)\s*(?:'|ft|feet|foot|\s)\s*(\d+(?:\.\d+)?)?\s*(?:"|in|inches)?$/);
  if (m && (m[2] !== undefined || /['f]/.test(t))) return (parseFloat(m[1]) * 12 + (m[2] ? parseFloat(m[2]) : 0)) * 2.54;
  const v = parseFloat(t);
  return Number.isFinite(v) && v > 0 ? v * 2.54 : 0;
}
export const parseWidthCm = (s: string, unit: Unit): number => { const v = parseFloat(String(s).replace(',', '.')); return Number.isFinite(v) && v > 0 ? (unit === 'imperial' ? v * 2.54 : v) : 0; };
export const cmToIn = (cm: number) => cm / 2.54;
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Editable: the high-angle paddle is this many cm shorter than the low-angle one. */
export const HIGH_ANGLE_CUT_CM = 10;
/** Paddler height bands (inches): under 5', 5' to 5'6", 5'6" to 6', over 6'. */
export const HEIGHT_EDGES_IN = [60, 66, 72];
/** Boat width bands (inches): under 23, 23 to 28, 28 to 32, over 32. */
export const WIDTH_EDGES_IN = [23, 28, 32];
/** Low-angle paddle length in cm: rows are height bands, columns are boat width bands. */
export const LOW_ANGLE_CM: number[][] = [
  [210, 220, 230, 240],
  [215, 220, 230, 240],
  [220, 220, 230, 250],
  [220, 230, 240, 250],
];
export const HEIGHT_LABELS = ['under 5 ft', '5 ft to 5 ft 6', '5 ft 6 to 6 ft', 'over 6 ft'];
export const WIDTH_LABELS = ['under 23 in', '23 to 28 in', '28 to 32 in', 'over 32 in'];
const band = (v: number, edges: number[]) => { let i = 0; while (i < edges.length && v >= edges[i]) i++; return i; };

export interface KayakResult { ok: boolean; message: string; cm: number; inches: number; lowCm: number; hRow: number; wCol: number; nearEdge: boolean }
export function kayakPaddle(heightCm: number, widthCm: number, angle: Angle, highCut = HIGH_ANGLE_CUT_CM): KayakResult {
  const bad = (message: string): KayakResult => ({ ok: false, message, cm: 0, inches: 0, lowCm: 0, hRow: 0, wCol: 0, nearEdge: false });
  if (!(heightCm > 0)) return bad('Type your height.');
  if (!(widthCm > 0)) return bad('Type the width of your boat (its widest point).');
  if (heightCm < 120 || heightCm > 230) return bad('That height is outside what this tool covers (120 to 230 cm, 3 ft 11 in to 7 ft 7 in).');
  if (widthCm < 40 || widthCm > 130) return bad('That boat width is outside what this tool covers (40 to 130 cm, 16 to 51 in).');
  const hi = cmToIn(heightCm), wi = cmToIn(widthCm);
  const hRow = band(hi, HEIGHT_EDGES_IN), wCol = band(wi, WIDTH_EDGES_IN);
  const lowCm = LOW_ANGLE_CM[hRow][wCol];
  const cm = angle === 'high' ? lowCm - Math.max(0, highCut) : lowCm;
  const nearEdge = HEIGHT_EDGES_IN.some((e) => Math.abs(hi - e) < 1) || WIDTH_EDGES_IN.some((e) => Math.abs(wi - e) < 1);
  return { ok: true, message: '', cm, inches: r1(cmToIn(cm)), lowCm, hRow, wCol, nearEdge };
}

/** Allowance above your head, cm: [low, high] (surf 4-6 in, all-round 6-10 in, touring and race 8-12 in). */
export const SUP_ALLOW: Record<SupStyle, { name: string; cm: [number, number] }> = {
  surf: { name: 'Surf', cm: [10, 15] },
  allround: { name: 'All-round', cm: [15, 25] },
  touring: { name: 'Touring or race', cm: [20, 30] },
};
export interface SupResult { ok: boolean; message: string; minCm: number; maxCm: number; bestCm: number; minIn: number; maxIn: number; bestIn: number }
export function supPaddle(heightCm: number, style: SupStyle): SupResult {
  const bad = (message: string): SupResult => ({ ok: false, message, minCm: 0, maxCm: 0, bestCm: 0, minIn: 0, maxIn: 0, bestIn: 0 });
  if (!(heightCm > 0)) return bad('Type your height.');
  if (heightCm < 100 || heightCm > 230) return bad('That height is outside what this tool covers (100 to 230 cm, 3 ft 3 in to 7 ft 7 in).');
  const [a, b] = SUP_ALLOW[style].cm;
  const minCm = Math.round(heightCm + a), maxCm = Math.round(heightCm + b), bestCm = Math.round(heightCm + (a + b) / 2);
  return { ok: true, message: '', minCm, maxCm, bestCm, minIn: r1(cmToIn(minCm)), maxIn: r1(cmToIn(maxCm)), bestIn: r1(cmToIn(bestCm)) };
}
