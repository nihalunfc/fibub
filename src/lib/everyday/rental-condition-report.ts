// Pure logic for the rental condition report (#T2370). No DOM.
export const STATES = ['Not checked', 'Good', 'Fair', 'Worn', 'Damaged', 'Missing'] as const;
export const ROOMS: Record<string, string[]> = {
  'Hall and doors': ['Front door and locks', 'Walls and ceiling', 'Floor'],
  'Living room': ['Walls and ceiling', 'Floor', 'Windows and blinds'],
  Kitchen: ['Counters and cupboards', 'Stove and oven', 'Fridge', 'Sink and taps'],
  Bathroom: ['Toilet', 'Shower or bath', 'Sink and taps', 'Fan and mould'],
  Bedroom: ['Walls and ceiling', 'Floor', 'Windows and blinds', 'Closet'],
  Safety: ['Smoke alarm', 'Carbon monoxide alarm', 'Keys handed over'],
};
export type Item = { room: string; item: string; in: string; out: string; note: string };
const level = (s: string) => (STATES as readonly string[]).indexOf(s);
/** Compares the two visits. Only items checked both times can count as worse; worn from fair is flagged as wear, damaged or missing as damage. */
export function condition(items: Item[]) {
  const list = items.filter((i) => i.item || i.room);
  const change = (i: Item) => { const a = level(i.in), b = level(i.out); return a < 1 || b < 1 ? '' : b <= a ? 'Same or better' : b >= 4 ? 'Damage' : 'More wear'; };
  const lines = list.map((i) => ({ ...i, change: change(i) }));
  return { lines, checked: list.filter((i) => level(i.in) > 0).length, checkedOut: list.filter((i) => level(i.out) > 0).length, faultsIn: list.filter((i) => level(i.in) >= 3).length, damage: lines.filter((l) => l.change === 'Damage').length, wear: lines.filter((l) => l.change === 'More wear').length };
}
