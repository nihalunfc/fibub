// Golf club length fitting for #T2013. Plain TypeScript, no DOM.
// The adjustment tables are the standard height and wrist-to-floor fitting chart as published by GolfLink
// (checked 2026-12-08); the page's men's 38 in row and parts of the women's right column were hard to read, so
// those cells are fibub's best reading. Lengths for clubs other than the driver are typical retail lengths.
export type Player = 'men' | 'women' | 'junior';
// Rows run from the longest wrist-to-floor down. Each cell: [adjustment for the shorter-height column, taller column].
// A cell with a third/fourth value changes inside a column at the height (in) given in `split`.
interface Row { wtf: number; a: number | [number, number, number]; b: number | [number, number, number]; }
// For [x, y, h]: x below h inches tall, y at or above h.
const MEN_ROWS: Row[] = [
  { wtf: 39, a: [1.75, 1.5, 67], b: 1.5 }, { wtf: 38, a: [1.5, 1, 67], b: 1 }, { wtf: 37, a: 1, b: 0.5 }, { wtf: 36, a: 0.5, b: 0.25 },
  { wtf: 35, a: 0.25, b: 0 }, { wtf: 34, a: 0, b: -0.25 }, { wtf: 33, a: -0.25, b: -0.5 }, { wtf: 32, a: -0.5, b: -0.75 },
  { wtf: 31, a: -0.75, b: -1 }, { wtf: 30, a: -1.25, b: -1.25 },
];
const WOMEN_ROWS: Row[] = [
  { wtf: 35, a: [1.75, 1.25, 65], b: 1.25 }, { wtf: 34, a: [1.25, 1, 58], b: 1 }, { wtf: 33, a: 0.75, b: [0.75, 0.5, 71] },
  { wtf: 32, a: 0.5, b: 0.25 }, { wtf: 31, a: 0.25, b: 0 }, { wtf: 30, a: 0, b: [0, -0.25, 71] }, { wtf: 29, a: [-0.25, -0.5, 60], b: -0.5 },
  { wtf: 28, a: -0.5, b: -0.75 }, { wtf: 27, a: [-1, -1.25, 60], b: -1.25 }, { wtf: 26, a: [-1.25, -1.5, 60], b: -1.5 },
];
const cell = (c: Row['a'], h: number) => (Array.isArray(c) ? (h < c[2] ? c[0] : c[1]) : c);
/** Adjustment in inches (plus = longer than standard) from height and wrist-to-floor, both in inches. */
export function adjust(player: 'men' | 'women', heightIn: number, wtfIn: number): number {
  const rows = player === 'men' ? MEN_ROWS : WOMEN_ROWS;
  const top = rows[0].wtf, bottom = rows[rows.length - 1].wtf;
  const w = Math.min(top, Math.max(bottom, Math.round(wtfIn)));
  const row = rows.find((r) => r.wtf === w)!;
  const split = player === 'men' ? 69 : 66; // the chart's two height columns meet here
  return cell(heightIn < split ? row.a : row.b, heightIn);
}
export interface Club { name: string; men: number; women: number; }
export const CLUBS: Club[] = [
  { name: 'Driver', men: 45.5, women: 44 }, { name: '3-wood', men: 43, women: 42 }, { name: '5-iron', men: 38, women: 37 },
  { name: '7-iron', men: 37, women: 36 }, { name: '9-iron', men: 36, women: 35 }, { name: 'Putter', men: 35, women: 33 },
];
/** Fitted lengths for adult players: standard plus the adjustment. */
export function fitted(player: 'men' | 'women', adj: number) {
  return CLUBS.map((c) => ({ name: c.name, standard: c[player], fitted: c[player] + adj }));
}
// Junior rule of thumb: adult proportions scaled to the child's height (adult 5 ft 10 in: driver 45.5, 7-iron 37, putter 35).
const RATIO = { Driver: 45.5 / 70, '3-wood': 43 / 70, '5-iron': 38 / 70, '7-iron': 37 / 70, '9-iron': 36 / 70, Putter: 35 / 70 };
export function junior(heightIn: number) {
  return CLUBS.map((c) => ({ name: c.name, standard: NaN, fitted: Math.round(heightIn * RATIO[c.name as keyof typeof RATIO] * 4) / 4 }));
}
export const CM_PER_IN = 2.54;
export const fmt = (n: number) => String(Math.round(n * 100) / 100).replace(/^(-?)0\./, '$10.');
