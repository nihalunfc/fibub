// Pond maths (plain TypeScript, no DOM). Feet inside; volumes in cubic feet, then US gallons.
export const GAL_PER_CUFT = 7.48051948, L_PER_CUFT = 28.316846592, LB_PER_GAL = 8.345404;
export type PondShape = 'rect' | 'oval' | 'round' | 'free';
export const FREEFORM_FACTOR = 0.7; // an irregular, kidney-shaped pond fills about 70% of its bounding box
// Volume in cubic feet from length, width and average depth. Round uses the length as its diameter.
export function pondCuFt(shape: PondShape, L: number, W: number, d: number, free = FREEFORM_FACTOR) {
  if (shape === 'rect') return L * W * d;
  if (shape === 'oval') return (Math.PI / 4) * L * W * d;
  if (shape === 'round') return (Math.PI / 4) * L * L * d;
  return L * W * d * free;
}
export const surfaceSqFt = (shape: PondShape, L: number, W: number, free = FREEFORM_FACTOR) => (shape === 'rect' ? L * W : shape === 'oval' ? (Math.PI / 4) * L * W : shape === 'round' ? (Math.PI / 4) * L * L : L * W * free);
// Liner: the pond's length (and width) plus twice the depth plus an overlap on each side for the edge. Round ponds use the diameter both ways.
export function liner(L: number, W: number, d: number, overlap: number) { return { len: L + 2 * d + 2 * overlap, wid: W + 2 * d + 2 * overlap }; }
// Pump: turn the whole pond over `turns` times an hour (rated flow at your lift height; check the pump's curve).
export const pumpGph = (gal: number, turns: number) => gal * turns;
export const STOCK = { small: 10, koi: 25 } as const; // gallons of water per inch of adult fish (common hobby rules of thumb)
export const fishInches = (gal: number, galPerInch: number) => gal / galPerInch;
