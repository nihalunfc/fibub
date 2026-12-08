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
  if (idx < 0 || idx > 25.5) return null;
  const whole = Math.floor(idx);
  return UK_LETTERS[whole] + (idx - whole ? ' 1/2' : '');
}
export const isoFromCirc = (c: number) => Math.round(c);
export const jpFromCirc = (c: number) => Math.round(c - 40);
export const inFromCirc = (c: number) => ({ mm: c });
export function all(c: number) {
  return { circ: c, dia: diameterFromCirc(c), us: roundTo(usFromCirc(c), 0.25), uk: ukFromCirc(c), eu: isoFromCirc(c), india: jpFromCirc(c), jp: jpFromCirc(c) };
}
export const MIN_C = 36, MAX_C = 80;
// Chart rows: US 3 to 13 in half steps
export function chartRows() {
  const rows = [];
  for (let s = 3; s <= 13; s += 0.5) { const c = circFromUS(s); rows.push({ us: s, ...all(c) }); }
  return rows;
}
