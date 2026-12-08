// Pure maths for the Bike size calculator (#T1734) and shared height/weight parsing for the ski and snowboard tools. No DOM.
// Rules of thumb only: bike makers' own charts differ by a size (see the tool's sources).
export type Unit = 'metric' | 'imperial';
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
export const parseWeightKg = (s: string, unit: Unit): number => { const v = parseFloat(String(s).replace(',', '.')); return Number.isFinite(v) && v > 0 ? (unit === 'imperial' ? v * 0.45359237 : v) : 0; };
export const cmToIn = (cm: number) => cm / 2.54;

export type Kind = 'road' | 'mountain' | 'hybrid';
export const KINDS: { id: Kind; name: string }[] = [{ id: 'road', name: 'Road or gravel' }, { id: 'mountain', name: 'Mountain' }, { id: 'hybrid', name: 'Hybrid or city' }];
/** Typical rider-height bands for letter sizes (cm). A common retailer-style table; makers differ by a size. */
export const LETTERS: { size: string; min: number; max: number }[] = [
  { size: 'XS', min: 0, max: 155 }, { size: 'S', min: 155, max: 165 }, { size: 'M', min: 165, max: 175 },
  { size: 'L', min: 175, max: 185 }, { size: 'XL', min: 185, max: 195 }, { size: 'XXL', min: 195, max: 999 },
];
export const letterFor = (heightCm: number) => LETTERS.find((l) => heightCm < l.max)!.size;
/** Inseam guessed from height when you have not measured it (about 45% of height). */
export const guessInseamCm = (heightCm: number) => Math.round(heightCm * 0.45 * 10) / 10;
/** Kids' wheel size by height (cm): typical retailer chart. */
export const KIDS: { wheel: string; min: number; max: number }[] = [
  { wheel: '12 inch', min: 85, max: 98 }, { wheel: '14 inch', min: 98, max: 108 }, { wheel: '16 inch', min: 108, max: 120 },
  { wheel: '20 inch', min: 120, max: 135 }, { wheel: '24 inch', min: 135, max: 150 },
];
export type BikeResult = { ok: boolean; message: string; kids?: string; frameCm: number; frameIn: number; letter: string; inseamCm: number; guessed: boolean };
/** Frame size from inseam: road 0.65 x inseam (cm); mountain 0.225 x inseam in inches; hybrid 0.60 x inseam (cm). */
export function bikeSize(heightCm: number, inseamCm: number, kind: Kind): BikeResult {
  const bad = (message: string): BikeResult => ({ ok: false, message, frameCm: 0, frameIn: 0, letter: '', inseamCm: 0, guessed: false });
  if (!(heightCm > 0)) return bad('Type your height.');
  if (heightCm < 85 || heightCm > 230) return bad('That height is outside what this tool covers (85 to 230 cm, 2 ft 10 in to 7 ft 7 in).');
  const kid = KIDS.find((k) => heightCm >= k.min && heightCm < k.max);
  if (kid) return { ok: true, message: '', kids: kid.wheel, frameCm: 0, frameIn: 0, letter: '', inseamCm: 0, guessed: false };
  const guessed = !(inseamCm > 0);
  const ins = guessed ? guessInseamCm(heightCm) : inseamCm;
  if (ins < 55 || ins > 115) return bad('That inseam looks off. Measure from the floor to your crotch, standing, in cm (55 to 115) or inches (22 to 45).');
  const frameCm = kind === 'mountain' ? (ins * 0.225 * 2.54) : kind === 'hybrid' ? ins * 0.60 : ins * 0.65;
  const r = Math.round(frameCm * 2) / 2;
  return { ok: true, message: '', frameCm: r, frameIn: Math.round((r / 2.54) * 2) / 2, letter: letterFor(heightCm), inseamCm: ins, guessed };
}
/** REI standover guidance: about 2.5 cm (1 in) for a straight-top-tube road bike, 5 cm (2 in) or more for sloping road and mountain. */
export const STANDOVER_MIN_CM: Record<Kind, number> = { road: 2.5, hybrid: 2.5, mountain: 5 };
export function standover(inseamCm: number, bikeStandoverCm: number, kind: Kind) {
  if (!(inseamCm > 0) || !(bikeStandoverCm > 0)) return { ok: false, clearanceCm: 0, enough: false };
  const c = Math.round((inseamCm - bikeStandoverCm) * 10) / 10;
  return { ok: true, clearanceCm: c, enough: c >= STANDOVER_MIN_CM[kind] };
}
