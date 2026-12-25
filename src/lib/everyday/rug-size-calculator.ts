// Rug sizing helpers. Plain TypeScript, no DOM. #T1790
// Everything is worked out in inches; the page converts feet or metres to inches and back.
export const FT = 0.3048, IN_CM = 2.54;
export type Size = [number, number]; // [short side, long side], inches
const ft = (a: number, b: number): Size => [a * 12, b * 12];
/** Standard rug sizes sold in the US (feet) and in metric countries (centimetres). */
export const SIZES_FT: Size[] = [ft(2, 3), ft(3, 5), ft(4, 6), ft(5, 8), ft(6, 9), ft(8, 10), ft(9, 12), ft(10, 14), ft(12, 15)];
export const SIZES_CM: Size[] = [[60, 90], [80, 150], [120, 170], [160, 230], [200, 290], [240, 340], [300, 400]].map(([a, b]) => [a / IN_CM, b / IN_CM] as Size);
export const RUNNERS_FT: Size[] = [ft(2, 6), ft(2, 8), ft(2.5, 8), ft(2.5, 10), ft(3, 10), ft(3, 12)];
export const RUNNERS_CM: Size[] = [[60, 180], [70, 240], [80, 300], [80, 400]].map(([a, b]) => [a / IN_CM, b / IN_CM] as Size);
/** Bed sizes in inches (width x length), US. */
export const BEDS: Record<string, { name: string; w: number; l: number }> = {
  twin: { name: 'Twin', w: 38, l: 75 },
  full: { name: 'Full (double)', w: 54, l: 75 },
  queen: { name: 'Queen', w: 60, l: 80 },
  king: { name: 'King', w: 76, l: 80 },
  cking: { name: 'California king', w: 72, l: 84 },
};
const key = (s: Size): Size => (s[0] <= s[1] ? s : [s[1], s[0]]);
const EPS = 1e-6;
/** Does a rug (either way round) fit inside a width x length? */
export const fits = (rug: Size, w: number, l: number) => (rug[0] <= w + EPS && rug[1] <= l + EPS) || (rug[1] <= w + EPS && rug[0] <= l + EPS);
/** Does a rug (either way round) cover at least w x l? */
export const covers = (rug: Size, w: number, l: number) => (rug[0] >= w - EPS && rug[1] >= l - EPS) || (rug[1] >= w - EPS && rug[0] >= l - EPS);
/** Largest standard rug (by area) that fits inside the space. */
export function largestFit(sizes: Size[], w: number, l: number): Size | null {
  let best: Size | null = null;
  for (const s of sizes) if (fits(s, w, l) && (!best || s[0] * s[1] > best[0] * best[1])) best = s;
  return best;
}
/** Smallest standard rug (by area) that covers the space. */
export function smallestCover(sizes: Size[], w: number, l: number): Size | null {
  let best: Size | null = null;
  for (const s of sizes) if (covers(s, w, l) && (!best || s[0] * s[1] < best[0] * best[1])) best = s;
  return best;
}
/** Living room: the room's usable space once a border is left bare on every side. */
export const livingSpace = (roomW: number, roomL: number, border: number): Size => [roomW - 2 * border, roomL - 2 * border];
/** Dining: table plus the chair pull-out on every side. */
export const diningNeed = (tableW: number, tableL: number, pull: number): Size => [tableW + 2 * pull, tableL + 2 * pull];
/** Bed rug: width = bed + overhang each side; length depends on whether the rug sits under the whole bed or the lower two thirds (starts about a third up). */
export function bedNeed(bedW: number, bedL: number, side: number, foot: number, whole: boolean): Size {
  return [bedW + 2 * side, (whole ? bedL : (bedL * 2) / 3) + foot];
}
/** Runner: narrower than the hall by a gap each side, shorter by a gap each end. */
export const runnerSpace = (hallW: number, hallL: number, sideGap: number, endGap: number): Size => [hallW - 2 * sideGap, hallL - 2 * endGap];
