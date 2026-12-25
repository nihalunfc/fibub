// Storage unit size maths. Plain TypeScript, no DOM. #T2192
// Item volumes are the bounding box (length x width x height in inches / 1,728 = cubic feet): a fair upper bound for furniture, which you can stack or take apart to beat.
export const CUFT_M3 = 0.0283168466, SQFT_M2 = 0.09290304, FT_M = 0.3048;
export const PACK = 0.7;   // share of the unit's volume you can really fill (aisle, awkward shapes), editable
export const HEIGHT_FT = 8; // usual unit ceiling height, editable
export type Item = { id: string; name: string; l: number; w: number; h: number; cuft?: number };
const dims = (id: string, name: string, l: number, w: number, h: number): Item => ({ id, name, l, w, h, cuft: +((l * w * h) / 1728).toFixed(2) });
export const ITEMS: Item[] = [
  { id: 'box-s', name: 'Small box (1.5 cu ft)', l: 16, w: 12, h: 12, cuft: 1.5 },
  { id: 'box-m', name: 'Medium box (3 cu ft)', l: 18, w: 18, h: 16, cuft: 3 },
  { id: 'box-l', name: 'Large box (4.5 cu ft)', l: 18, w: 18, h: 24, cuft: 4.5 },
  dims('mattress-twin', 'Twin mattress', 75, 38, 10),
  dims('mattress-queen', 'Queen mattress', 80, 60, 10),
  dims('mattress-king', 'King mattress', 80, 76, 10),
  dims('dresser', 'Dresser', 60, 18, 34),
  dims('nightstand', 'Nightstand', 20, 16, 24),
  dims('sofa', 'Sofa, 3 seats', 84, 36, 34),
  dims('armchair', 'Armchair', 36, 36, 34),
  dims('table', 'Dining table', 60, 36, 30),
  dims('chair', 'Dining chair', 18, 18, 36),
  dims('desk', 'Desk', 60, 30, 30),
  dims('bookcase', 'Bookcase', 36, 12, 72),
  dims('fridge', 'Fridge', 30, 30, 66),
  dims('washer', 'Washer or dryer', 27, 27, 38),
  dims('bike', 'Bicycle', 65, 24, 40),
];
export const KITS: { id: string; name: string; q: Record<string, number> }[] = [
  { id: 'bedroom', name: 'a bedroom', q: { 'mattress-queen': 1, dresser: 1, nightstand: 2, 'box-m': 6 } },
  { id: 'living', name: 'a living room', q: { sofa: 1, armchair: 2, bookcase: 1, 'box-m': 6 } },
  { id: 'dining', name: 'a dining room and kitchen', q: { table: 1, chair: 4, 'box-s': 4, 'box-m': 10 } },
  { id: 'office', name: 'a home office', q: { desk: 1, chair: 1, bookcase: 1, 'box-m': 6 } },
];
export const UNITS = [
  { l: 5, w: 5 }, { l: 5, w: 10 }, { l: 10, w: 10 }, { l: 10, w: 15 }, { l: 10, w: 20 }, { l: 10, w: 30 },
].map((u) => ({ ...u, area: u.l * u.w, name: `${u.l} x ${u.w} ft` }));
export type Unit = (typeof UNITS)[number];
export const itemVolume = (id: string) => ITEMS.find((i) => i.id === id)?.cuft ?? 0;
/** Total cubic feet of the counted items plus any extra cubic feet typed in. */
export const totalCuFt = (q: Record<string, number>, extra = 0) => Object.entries(q).reduce((a, [id, n]) => a + (n > 0 ? n * itemVolume(id) : 0), 0) + (extra > 0 ? extra : 0);
/** Cubic feet you can really fill in a unit. */
export const usable = (u: { area: number }, heightFt = HEIGHT_FT, pack = PACK) => u.area * heightFt * pack;
export type Pick = { unit: Unit | null; fill: number; needed: number; more: boolean };
/** The smallest common unit that fits; `more` when even the largest is too small. */
export function pickUnit(cuft: number, heightFt = HEIGHT_FT, pack = PACK): Pick {
  const needed = cuft / pack;
  const unit = UNITS.find((u) => usable(u, heightFt, pack) >= cuft) ?? null;
  return { unit, fill: unit ? cuft / (unit.area * heightFt) : NaN, needed, more: !unit };
}
export const checkSettings = (h: number, p: number) => {
  if (!(h >= 4 && h <= 20)) return 'Ceiling height should be between 4 and 20 ft.';
  if (!(p >= 0.3 && p <= 1)) return 'Fill share should be between 30% and 100%.';
  return '';
};
