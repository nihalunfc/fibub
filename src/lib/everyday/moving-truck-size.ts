// Moving truck size from rooms and big items. Plain TypeScript, no DOM. #T1981
// Truck capacities are rounded cargo-space figures (cubic feet) for common US rental trucks; editable in the tool.
export const TRUCKS = [
  { ft: 10, cuft: 402, note: 'studio or small flat' },
  { ft: 15, cuft: 764, note: '1 to 2 bedrooms' },
  { ft: 20, cuft: 1016, note: '2 to 3 bedrooms' },
  { ft: 26, cuft: 1682, note: '3 to 4+ bedrooms' },
] as const;
export const CUFT_M3 = 0.028316846592;
export interface Item { id: string; name: string; cuft: number; hint: string }
// Cubic feet of truck space each item takes once loaded (fibub estimates, editable). Rooms mean a typically furnished room.
export const ITEMS: Item[] = [
  { id: 'bed', name: 'Bedroom (bed, dresser, nightstands)', cuft: 110, hint: 'a typical furnished bedroom' },
  { id: 'living', name: 'Living room (sofa, chairs, TV unit, tables)', cuft: 150, hint: 'a typical furnished living room' },
  { id: 'den', name: 'Extra living space, den or office', cuft: 120, hint: 'desk, shelves, spare chairs' },
  { id: 'kitchen', name: 'Kitchen and dining (table, chairs, small items)', cuft: 80, hint: 'not counting appliances' },
  { id: 'bath', name: 'Bathroom, hall and linen cupboard', cuft: 10, hint: 'small items' },
  { id: 'garage', name: 'Garage or shed (tools, bikes, mower)', cuft: 120, hint: 'a one-car garage of stuff' },
  { id: 'fridge', name: 'Large fridge', cuft: 45, hint: 'about 3 x 3 x 5.5 ft' },
  { id: 'washer', name: 'Washer or dryer', cuft: 25, hint: 'each' },
  { id: 'piano', name: 'Upright piano', cuft: 60, hint: 'heavy: needs a ramp and helpers' },
  { id: 'mattress', name: 'Extra mattress and frame', cuft: 50, hint: 'queen size' },
  { id: 'box', name: 'Moving boxes (medium, 3 cu ft each)', cuft: 3, hint: 'use the box calculator for the count' },
];
export const PRESETS: Record<string, Record<string, number>> = {
  studio: { bed: 0, living: 1, kitchen: 1, bath: 1, box: 15 },
  one: { bed: 1, living: 1, kitchen: 1, bath: 1, box: 25 },
  two: { bed: 2, living: 1, kitchen: 1, bath: 1, box: 40 },
  three: { bed: 3, living: 1, kitchen: 1, bath: 2, box: 60 },
  four: { bed: 4, living: 1, den: 1, kitchen: 1, bath: 2, box: 90 },
};
export interface Plan { raw: number; need: number; truck: number | null; loads: number; fillPct: number; best: number }
/** Total cubic feet from quantities and per-item sizes, plus a packing margin (percent) for gaps and odd shapes. */
export function total(qty: Record<string, number>, size: Record<string, number>, marginPct: number): { raw: number; need: number } {
  let raw = 0;
  for (const it of ITEMS) { const q = qty[it.id] || 0, s = size[it.id] ?? it.cuft; if (q > 0 && s > 0) raw += q * s; }
  return { raw, need: raw * (1 + Math.max(0, marginPct) / 100) };
}
/** Smallest truck (index) whose capacity covers the need, or -1 if even the biggest is too small. */
export const pickTruck = (need: number, caps: number[]) => caps.findIndex((c) => c >= need);
/** Loads of a truck needed for a given volume. */
export const loads = (need: number, cap: number) => (need > 0 && cap > 0 ? Math.ceil(need / cap - 1e-9) : 0);
export function plan(qty: Record<string, number>, size: Record<string, number>, marginPct: number, caps: number[]): Plan {
  const { raw, need } = total(qty, size, marginPct);
  const i = pickTruck(need, caps);
  const last = caps.length - 1;
  return { raw, need, truck: i >= 0 ? i : null, loads: loads(need, caps[i >= 0 ? i : last]), fillPct: i >= 0 ? (need / caps[i]) * 100 : 100, best: i >= 0 ? i : last };
}
