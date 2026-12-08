// Sod maths (plain TypeScript, no DOM). Areas in one unit (sq ft or m2) inside.
export type SodShape = 'rect' | 'circle' | 'triangle';
export interface Part { shape: SodShape; a: number; b: number; remove: boolean }
// rect: a x b; circle: a = diameter; triangle: base a x height b / 2.
export const partArea = (p: Pick<Part, 'shape' | 'a' | 'b'>) => (p.shape === 'rect' ? p.a * p.b : p.shape === 'circle' ? (Math.PI / 4) * p.a * p.a : (p.a * p.b) / 2);
export const netArea = (parts: Part[]) => parts.reduce((s, p) => s + (p.remove ? -1 : 1) * partArea(p), 0);
export interface Roll { id: string; name: string; unit: 'ft' | 'm'; roll: number; pallet: number; note: string }
// Typical sizes only: growers differ, so these are editable and the supplier's quote wins.
export const ROLLS: Roll[] = [
  { id: 'us-roll', name: 'US and Canada roll: 2 ft x 5 ft (10 sq ft), pallet about 450 sq ft', unit: 'ft', roll: 10, pallet: 450, note: 'Typical; pallets run about 400 to 500 sq ft.' },
  { id: 'us-slab', name: 'US slab: 16 in x 24 in (2.67 sq ft), pallet about 450 sq ft', unit: 'ft', roll: 8 / 3, pallet: 450, note: 'Slabs are common for warm-season grasses such as Bermuda and zoysia.' },
  { id: 'uk-roll', name: 'UK and Europe turf roll: 1 m2 (0.4 m x 2.5 m), pallet about 50 m2', unit: 'm', roll: 1, pallet: 50, note: 'Some growers sell 0.6 m x 1.67 m or 1.2 m wide rolls.' },
  { id: 'big-roll', name: 'Big roll: 1.2 m x 8.3 m (10 m2), pallet about 50 m2', unit: 'm', roll: 10, pallet: 50, note: 'Big rolls are laid with a machine or several people.' },
];
export const SQFT_PER_M2 = 10.76391041671;
// Roll and pallet areas in the unit the user is working in.
export const sized = (r: Roll, unit: 'ft' | 'm') => { const f = r.unit === unit ? 1 : unit === 'ft' ? SQFT_PER_M2 : 1 / SQFT_PER_M2; return { roll: r.roll * f, pallet: r.pallet * f }; };
export function sod(area: number, wastePct: number, roll: number, pallet: number) {
  const need = area * (1 + wastePct / 100), rolls = Math.ceil(need / roll - 1e-9), pallets = need / pallet;
  const fullPallets = Math.floor(pallets + 1e-9), looseRolls = Math.ceil((need - fullPallets * pallet) / roll - 1e-9);
  return { need, rolls, pallets, fullPallets, looseRolls, covered: rolls * roll };
}
