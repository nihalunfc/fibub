// Ceiling fan sizing helpers. Plain TypeScript, no DOM. #T1789
// Sizes are in inches. Blade span = the diameter of the circle the blades sweep.
export const FT = 0.3048, SQFT = 0.09290304, IN_CM = 2.54;
/** Rule-of-thumb chart by room floor area (sq ft): [upper area limit, smallest span, largest span]. Rooms bigger than the last row take two fans or a large fan. */
export const SPANS: [number, number, number][] = [[75, 29, 36], [144, 36, 42], [225, 44, 50], [400, 50, 54], [Infinity, 54, 60]];
export const STANDARD_SPANS = [29, 36, 42, 44, 48, 52, 54, 56, 60, 72];
export const RODS = [3, 6, 12, 18, 24, 36, 48, 60, 72]; // downrod lengths sold, inches
export interface Span { lo: number; hi: number; two: boolean }
export function spanFor(sqft: number): Span | null {
  if (!(sqft > 0)) return null;
  const i = SPANS.findIndex(([top]) => sqft <= top);
  const [, lo, hi] = SPANS[i];
  return { lo, hi, two: sqft > 400 };
}
/** Fans with this span still leave room? The tips should stay at least `gap` inches from walls, so the shorter side must be at least span + 2 x gap. */
export const fitsRoom = (spanIn: number, shortSideIn: number, gapIn: number) => shortSideIn >= spanIn + 2 * gapIn;
/** Largest span (inches) that keeps `gap` inches clear of the walls in the shorter side. */
export const maxSpan = (shortSideIn: number, gapIn: number) => shortSideIn - 2 * gapIn;
export interface Rod { flush: boolean; exact: number; rod: number; blades: number; below: number }
/** Downrod: ceiling height, wanted blade height above floor and the fan body (motor plus blades) all in inches. Mount flush ("hugger") when the ceiling is low. */
export function downrod(ceilingIn: number, bladeHeightIn: number, bodyIn: number): Rod | null {
  if (!(ceilingIn > 0)) return null;
  const exact = ceilingIn - bladeHeightIn - bodyIn;
  if (exact <= 0) return { flush: true, exact: 0, rod: 0, blades: ceilingIn - bodyIn, below: 0 };
  const rod = RODS.find((r) => r >= exact - 0.5) ?? Math.ceil(exact / 12) * 12;
  const blades = ceilingIn - bodyIn - rod;
  return { flush: false, exact, rod, blades, below: [...RODS].reverse().find((r) => r < exact - 0.5) ?? 0 };
}
