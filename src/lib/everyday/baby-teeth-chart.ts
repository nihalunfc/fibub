// Baby (primary) teeth chart. Plain TypeScript, no DOM. Typical ages only: every child differs.
// Ranges follow the American Dental Association's primary teeth chart (MouthHealthy.org); not re-opened 2026-12-08.
export interface Tooth { id: string; jaw: 'upper' | 'lower'; side: 'R' | 'L'; kind: string; erupt: [number, number]; shed: [number, number] }
// erupt: months; shed: years. Same for right and left.
const KINDS: Record<string, { upper: [[number, number], [number, number]]; lower: [[number, number], [number, number]] }> = {
  'central incisor': { upper: [[8, 12], [6, 7]], lower: [[6, 10], [6, 7]] },
  'lateral incisor': { upper: [[9, 13], [7, 8]], lower: [[10, 16], [7, 8]] },
  canine: { upper: [[16, 22], [10, 12]], lower: [[17, 23], [9, 12]] },
  'first molar': { upper: [[13, 19], [9, 11]], lower: [[14, 18], [9, 11]] },
  'second molar': { upper: [[25, 33], [10, 12]], lower: [[23, 31], [10, 12]] },
};
export const ORDER = ['second molar', 'first molar', 'canine', 'lateral incisor', 'central incisor']; // as drawn: back to front on the right
export const TEETH: Tooth[] = [];
for (const jaw of ['upper', 'lower'] as const) {
  for (const side of ['R', 'L'] as const) {
    const kinds = side === 'R' ? ORDER : [...ORDER].reverse();
    for (const kind of kinds) { const [e, s] = KINDS[kind][jaw]; TEETH.push({ id: `${jaw}-${side}-${kind.replace(' ', '-')}`, jaw, side, kind, erupt: e, shed: s }); }
  }
}
export const monthsFrom = (years: number, months: number) => (Number.isFinite(years) && Number.isFinite(months) && years >= 0 && months >= 0 ? years * 12 + months : NaN);
export type State = 'not-yet' | 'due' | 'should-be-in' | 'shedding' | 'shed-done';
/** Where a tooth is expected to be at an age in months, by the chart's typical ranges. */
export function expected(t: Tooth, ageMonths: number): State {
  if (ageMonths < t.erupt[0]) return 'not-yet';
  if (ageMonths <= t.erupt[1]) return 'due';
  if (ageMonths < t.shed[0] * 12) return 'should-be-in';
  if (ageMonths <= t.shed[1] * 12) return 'shedding';
  return 'shed-done';
}
export const STATE_TEXT: Record<State, string> = {
  'not-yet': 'Not expected yet', due: 'Coming in about now', 'should-be-in': 'Usually in by now', shedding: 'May start to wobble and fall out', 'shed-done': 'Usually replaced by now',
};
export const rangeText = (t: Tooth) => `Comes in at ${t.erupt[0]} to ${t.erupt[1]} months; falls out at ${t.shed[0]}${t.shed[0] === t.shed[1] ? '' : ' to ' + t.shed[1]} years`;
export const count = (ageMonths: number) => { const c: Record<State, number> = { 'not-yet': 0, due: 0, 'should-be-in': 0, shedding: 0, 'shed-done': 0 }; for (const t of TEETH) c[expected(t, ageMonths)]++; return c; };
/** Teeth that the chart says should be through by the end of their range. */
export const throughBy = (ageMonths: number) => TEETH.filter((t) => ageMonths >= t.erupt[1] && ageMonths < t.shed[0] * 12).length;
