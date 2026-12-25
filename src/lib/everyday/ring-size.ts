// Ring sizes from inside circumference (mm). Sources are listed in the guide.
export const PI = Math.PI;
export const UK_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const US_ID_BASE = 11.63; // mm, US size 0
export const US_STEP = 0.8128; // mm of inside diameter per whole US size
export const UK_C = 40; // UK size C = 40 mm circumference
export const UK_STEP = 1.25; // mm of circumference per UK size
export const circFromDiameter = (d: number) => d * PI;
export const diameterFromCirc = (c: number) => c / PI;
export const circFromUS = (s: number) => circFromDiameter(US_ID_BASE + US_STEP * s);
export const usFromCirc = (c: number) => (diameterFromCirc(c) - US_ID_BASE) / US_STEP;
export const roundTo = (x: number, step: number) => Math.round(x / step) * step;
export const fmtUS = (s: number) => { const q = roundTo(s, 0.25); return Number.isInteger(q) ? String(q) : String(q); };
// UK: letter index 0 = A. Half sizes are allowed (A, A 1/2, B ...).
export function ukFromCirc(c: number) {
  const idx = roundTo((c - UK_C) / UK_STEP + 2, 0.5); // index of A = 0, C = 2
  if (idx < 0 || idx > 29) return null;
  const whole = Math.floor(idx), half = idx - whole ? ' 1/2' : '';
  if (whole > 25) return 'Z+' + (whole - 25) + half; // past Z: Z+1, Z+1 1/2 ... (UK charts continue this way)
  return UK_LETTERS[whole] + half;
}
export const isoFromCirc = (c: number) => Math.round(c);
// India: circumference in mm minus 40 matches the India column of Wikipedia's Ring size table (checked 2026-12-08).
export const inFromCircSize = (c: number) => Math.round(c - 40);
// Japan (JIS, also China and Korea): not linear, so the nearest row of Wikipedia's Ring size table (inside circumference in mm for sizes 1 to 27).
export const JP_CIRC = [39.1, 41.7, 42.9, 44.2, 44.8, 46.1, 46.8, 48.0, 49.3, 50.6, 51.9, 52.5, 53.1, 54.4, 55.7, 57.0, 58.3, 59.5, 60.8, 62.1, 62.7, 63.4, 64.6, 65.9, 67.2, 68.5, 69.7];
export const jpFromCirc = (c: number) => {
  const last = JP_CIRC[JP_CIRC.length - 1];
  if (c > last) return JP_CIRC.length + Math.round((c - last) / 1.27); // past the table: about 1.27 mm a size
  if (c < JP_CIRC[0]) return Math.max(1, 1 + Math.round((c - JP_CIRC[0]) / 1.3));
  let best = 0;
  JP_CIRC.forEach((v, i) => { if (Math.abs(v - c) < Math.abs(JP_CIRC[best] - c)) best = i; });
  return best + 1;
};
export const inFromCirc = (c: number) => ({ mm: c });
export function all(c: number) {
  return { circ: c, dia: diameterFromCirc(c), us: roundTo(usFromCirc(c), 0.25), uk: ukFromCirc(c), eu: isoFromCirc(c), india: inFromCircSize(c), jp: jpFromCirc(c) };
}
export const MIN_C = 36, MAX_C = 80;
// Chart rows: US 3 to 13 in half steps
export function chartRows() {
  const rows = [];
  for (let s = 3; s <= 13; s += 0.5) { const c = circFromUS(s); rows.push({ us: s, ...all(c) }); }
  return rows;
}
