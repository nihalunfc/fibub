// Compost mix: carbon to nitrogen ratio (C:N) and moisture of a pile from its ingredients. No DOM.
export type Mat = { id: string; name: string; kind: 'green' | 'brown'; cn: number; n: number; moist: number };
// cn = carbon:nitrogen by weight, n = nitrogen as % of dry weight, moist = water as % of fresh weight.
// Mid-points of ranges published by Cornell Waste Management Institute and university extension tables; real batches vary a lot.
export const MATS: Mat[] = [
  { id: 'kitchen', name: 'Vegetable kitchen scraps', kind: 'green', cn: 15, n: 3.0, moist: 80 },
  { id: 'grass', name: 'Grass clippings (fresh)', kind: 'green', cn: 17, n: 3.0, moist: 80 },
  { id: 'coffee', name: 'Coffee grounds', kind: 'green', cn: 20, n: 2.0, moist: 62 },
  { id: 'weeds', name: 'Fresh weeds (no seeds)', kind: 'green', cn: 20, n: 2.5, moist: 80 },
  { id: 'cow', name: 'Cow manure', kind: 'green', cn: 19, n: 2.0, moist: 80 },
  { id: 'horse', name: 'Horse manure with bedding', kind: 'green', cn: 30, n: 1.5, moist: 65 },
  { id: 'chicken', name: 'Chicken manure', kind: 'green', cn: 7, n: 6.0, moist: 65 },
  { id: 'leaves', name: 'Dry leaves', kind: 'brown', cn: 60, n: 0.9, moist: 35 },
  { id: 'straw', name: 'Straw', kind: 'brown', cn: 80, n: 0.7, moist: 12 },
  { id: 'needles', name: 'Pine needles', kind: 'brown', cn: 80, n: 0.6, moist: 20 },
  { id: 'cardboard', name: 'Cardboard (torn)', kind: 'brown', cn: 350, n: 0.1, moist: 10 },
  { id: 'paper', name: 'Newspaper (shredded)', kind: 'brown', cn: 175, n: 0.25, moist: 7 },
  { id: 'chips', name: 'Wood chips', kind: 'brown', cn: 300, n: 0.15, moist: 30 },
  { id: 'sawdust', name: 'Sawdust', kind: 'brown', cn: 400, n: 0.1, moist: 25 },
];
export const mat = (id: string) => MATS.find((m) => m.id === id)!;
export type Part = { id: string; kg: number };
/** Nitrogen and carbon (kg) that `kg` of a material brings. */
export function nc(p: Part, m: Mat = mat(p.id)) {
  const n = (p.kg * (1 - m.moist / 100) * m.n) / 100;
  return { n, c: n * m.cn };
}
export function mix(parts: Part[]) {
  let N = 0, C = 0, W = 0, water = 0;
  for (const p of parts) { const m = mat(p.id), r = nc(p, m); N += r.n; C += r.c; W += p.kg; water += (p.kg * m.moist) / 100; }
  return { n: N, c: C, kg: W, cn: N > 0 ? C / N : NaN, moist: W > 0 ? (water / W) * 100 : NaN };
}
/** kg of `fixer` to add so the pile reaches `target` C:N; 0 if already there; NaN if that material cannot get there. */
export function amountToReach(parts: Part[], fixerId: string, target: number): number {
  const m = mix(parts), f = nc({ id: fixerId, kg: 1 });
  const x = (target * m.n - m.c) / (f.c - target * f.n);
  if (!isFinite(x) || x < 0) return NaN;
  return x;
}
export const TARGET = { lo: 25, hi: 30, mid: 27 };
export function verdict(cn: number): 'low' | 'ok' | 'high' { return cn < TARGET.lo ? 'low' : cn > TARGET.hi ? 'high' : 'ok'; }
export function moistureNote(p: number): 'dry' | 'ok' | 'wet' { return p < 40 ? 'dry' : p > 65 ? 'wet' : 'ok'; }
