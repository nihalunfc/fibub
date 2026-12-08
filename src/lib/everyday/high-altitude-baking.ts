// High altitude baking (plain TypeScript, no DOM). Altitude in feet inside.
// Table points follow the usual extension-service baking chart for cakes (3,000 / 5,000 / 7,000 ft); between points we interpolate.
export const FT_PER_M = 3.280839895;
export type Range = [number, number];
interface Row { ft: number; bp: Range; sugar: Range; liquid: Range; flour: Range; tempF: number; timePct: number }
// bp: tsp to take off per 1 tsp of baking powder. sugar / liquid / flour: Tbsp per 1 cup. tempF: degrees F to add. timePct: share of time to shave off.
export const ROWS: Row[] = [
  { ft: 3000, bp: [0.125, 0.125], sugar: [0, 1], liquid: [1, 2], flour: [0, 0], tempF: 15, timePct: 5 },
  { ft: 5000, bp: [0.125, 0.25], sugar: [0, 2], liquid: [2, 4], flour: [0, 0.5], tempF: 20, timePct: 10 },
  { ft: 7000, bp: [0.25, 0.25], sugar: [1, 3], liquid: [3, 4], flour: [0.5, 1], tempF: 25, timePct: 15 },
];
export const TOP_FT = 7000, MAX_FT = 10000;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpR = (a: Range, b: Range, t: number): Range => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export interface Adj { bp: Range; sugar: Range; liquid: Range; flour: Range; tempF: number; timePct: number }
// Adjustment per unit at an altitude. Under 3,000 ft nothing changes; above 7,000 ft the 7,000 ft row is held (the chart stops there).
export function adjustmentsAt(ft: number): Adj {
  if (!(ft >= ROWS[0].ft)) return { bp: [0, 0], sugar: [0, 0], liquid: [0, 0], flour: [0, 0], tempF: 0, timePct: 0 };
  if (ft >= TOP_FT) { const r = ROWS[2]; return { bp: r.bp, sugar: r.sugar, liquid: r.liquid, flour: r.flour, tempF: r.tempF, timePct: r.timePct }; }
  const i = ft < ROWS[1].ft ? 0 : 1, a = ROWS[i], b = ROWS[i + 1], t = (ft - a.ft) / (b.ft - a.ft);
  return { bp: lerpR(a.bp, b.bp, t), sugar: lerpR(a.sugar, b.sugar, t), liquid: lerpR(a.liquid, b.liquid, t), flour: lerpR(a.flour, b.flour, t), tempF: lerp(a.tempF, b.tempF, t), timePct: lerp(a.timePct, b.timePct, t) };
}
// Water boils about 1 F lower for every 500 ft (about 1 C per 300 m).
export const boilF = (ft: number) => 212 - Math.max(0, ft) / 500;
export interface Recipe { bpTsp: number; sodaTsp: number; sugarCups: number; liquidCups: number; flourCups: number; tempF: number; minutes: number }
const rng = (amount: number, per: Range): Range => [amount * per[0], amount * per[1]];
// Each ingredient: original amount, the change as a range, and the amounts to use (range plus the middle).
export function adjustRecipe(ft: number, r: Recipe) {
  const a = adjustmentsAt(ft);
  const bpCut = rng(r.bpTsp, a.bp);
  // Baking soda: cut by the same share as baking powder (a fibub rule; keep it if the soda is balancing buttermilk, yoghurt or cocoa).
  const sodaShare: Range = [a.bp[0], a.bp[1]];
  const sodaCut = rng(r.sodaTsp, sodaShare);
  const sugarCutTbsp = rng(r.sugarCups, a.sugar), liquidAddTbsp = rng(r.liquidCups, a.liquid), flourAddTbsp = rng(r.flourCups, a.flour);
  const tsp = (orig: number, cut: Range): Range => [Math.max(0, orig - cut[1]), Math.max(0, orig - cut[0])];
  return {
    adj: a,
    bp: { cut: bpCut, use: tsp(r.bpTsp, bpCut) },
    soda: { cut: sodaCut, use: tsp(r.sodaTsp, sodaCut) },
    sugar: { cutTbsp: sugarCutTbsp, useCups: [Math.max(0, r.sugarCups - sugarCutTbsp[1] / 16), Math.max(0, r.sugarCups - sugarCutTbsp[0] / 16)] as Range },
    liquid: { addTbsp: liquidAddTbsp, useCups: [r.liquidCups + liquidAddTbsp[0] / 16, r.liquidCups + liquidAddTbsp[1] / 16] as Range },
    flour: { addTbsp: flourAddTbsp, useCups: [r.flourCups + flourAddTbsp[0] / 16, r.flourCups + flourAddTbsp[1] / 16] as Range },
    tempF: r.tempF + a.tempF,
    minutes: r.minutes * (1 - a.timePct / 100),
    boilF: boilF(ft),
  };
}
