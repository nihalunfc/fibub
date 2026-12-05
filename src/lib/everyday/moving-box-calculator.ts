// Moving box calculator: rule-of-thumb table and checklist (plain TypeScript, no DOM).
// All figures are fibub's own adjustable rules of thumb, not an industry standard.
export interface Room { id: string; name: string; count: number; s: number; m: number; l: number; w: number; furn: number }
export const ROOMS: Room[] = [
  { id: 'bed', name: 'Bedrooms', count: 2, s: 2, m: 6, l: 4, w: 1, furn: 80 },
  { id: 'living', name: 'Living rooms', count: 1, s: 4, m: 6, l: 3, w: 0, furn: 120 },
  { id: 'kitchen', name: 'Kitchens', count: 1, s: 4, m: 8, l: 2, w: 0, furn: 40 },
  { id: 'bath', name: 'Bathrooms', count: 1, s: 2, m: 1, l: 0, w: 0, furn: 5 },
  { id: 'dining', name: 'Dining rooms', count: 1, s: 2, m: 4, l: 1, w: 0, furn: 60 },
  { id: 'office', name: 'Offices or studies', count: 0, s: 4, m: 3, l: 1, w: 0, furn: 50 },
  { id: 'garage', name: 'Garage, basement or attic', count: 0, s: 3, m: 6, l: 4, w: 0, furn: 100 },
  { id: 'other', name: 'Hall and other rooms', count: 1, s: 1, m: 2, l: 1, w: 0, furn: 15 },
];
export const FILL = { light: 0.7, average: 1, heavy: 1.4 } as const;
export const BOX_CUFT = { s: 1.5, m: 3, l: 4.5, w: 10 };
export const TRUCKS = [{ ft: 10, cuft: 402 }, { ft: 15, cuft: 764 }, { ft: 17, cuft: 865 }, { ft: 20, cuft: 1016 }, { ft: 26, cuft: 1682 }];
export function totals(rooms: Room[], fill: number) {
  let s = 0, m = 0, l = 0, w = 0, furn = 0;
  for (const r of rooms) { const c = Math.max(0, r.count); s += c * r.s; m += c * r.m; l += c * r.l; w += c * r.w; furn += c * r.furn; }
  const [S, M, L, W] = [s, m, l, w].map((x) => Math.ceil(x * fill - 1e-9));
  const boxes = S + M + L + W;
  const cuft = (S * BOX_CUFT.s + M * BOX_CUFT.m + L * BOX_CUFT.l + W * BOX_CUFT.w + furn * fill) * 1.15;
  const truck = TRUCKS.find((t) => t.cuft >= cuft) ?? null;
  return { S, M, L, W, boxes, cuft, truck, tape: Math.max(boxes ? 1 : 0, Math.ceil(boxes / 15)), paper: Math.ceil(boxes * 0.5) };
}
export interface Item { id: string; wk: number; t: string }
// wk = weeks before moving day (0 = moving day)
export const CHECKLIST: Item[] = [
  { id: 'a1', wk: 8, t: 'Start a moving folder (paper or phone) for quotes, receipts and new address details' },
  { id: 'a2', wk: 8, t: 'Set a moving budget and decide: hire movers, rent a truck, or ask friends' },
  { id: 'a3', wk: 8, t: 'Get quotes from two or three movers or truck rental firms and book one' },
  { id: 'a4', wk: 8, t: 'Check your lease notice period or your sale and purchase dates' },
  { id: 'b1', wk: 6, t: 'Sort belongings: sell, donate or throw out what you will not take' },
  { id: 'b2', wk: 6, t: 'Order boxes, tape, paper and markers (use the numbers above)' },
  { id: 'b3', wk: 6, t: 'Tell your school or employer and ask for any time off you need' },
  { id: 'c1', wk: 4, t: 'Arrange mail forwarding and tell banks, insurers, tax office, doctor and phone company your new address' },
  { id: 'c2', wk: 4, t: 'Book utilities: stop at the old home and start at the new one (power, gas, water, internet)' },
  { id: 'c3', wk: 4, t: 'Start packing things you rarely use: books, out-of-season clothes, decorations' },
  { id: 'd1', wk: 3, t: 'Book parking, a lift or a loading permit if you need one' },
  { id: 'd2', wk: 3, t: 'Plan childcare or pet care for moving day' },
  { id: 'd3', wk: 3, t: 'Use up food from the freezer and pantry; write the room name on every box as you pack' },
  { id: 'e1', wk: 2, t: 'Confirm the date and time with the movers or truck firm' },
  { id: 'e2', wk: 2, t: 'Pack most of the home; keep one box per person of what you need daily' },
  { id: 'e3', wk: 2, t: 'Arrange cleaning of the old home if the lease or sale needs it' },
  { id: 'f1', wk: 1, t: 'Pack an essentials bag: documents, medicines, chargers, a change of clothes, toiletries, snacks' },
  { id: 'f2', wk: 1, t: 'Defrost the freezer and empty the fridge; drain hoses on washing machines' },
  { id: 'f3', wk: 1, t: 'Take photos of meter readings and of the empty rooms' },
  { id: 'g1', wk: 0, t: 'Do a last walk-through of every cupboard and room; hand over keys' },
  { id: 'g2', wk: 0, t: 'Check the truck is loaded safely and count the boxes against your list' },
  { id: 'g3', wk: 0, t: 'At the new home: put boxes in the right rooms and unpack the essentials first' },
];
export const dateFor = (move: string, wk: number): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(move); if (!m) return '';
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]) - wk * 7 * 86400000;
  return new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
};
