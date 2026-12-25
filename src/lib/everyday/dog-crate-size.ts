// Dog crate sizing. Plain TypeScript, no DOM. All maths in inches inside; cm converted at the edges.
// Crate lengths 18-54 in are the usual retail sizes. Heights are typical interior heights and differ by brand.
export const CRATES = [
  { len: 18, h: 15 }, { len: 22, h: 16 }, { len: 24, h: 19 }, { len: 30, h: 21 },
  { len: 36, h: 25 }, { len: 42, h: 30 }, { len: 48, h: 32 }, { len: 54, h: 41 },
];
// Crate length by dog weight in lb (upper bound of each band).
export const BY_WEIGHT_LB: [number, number][] = [[12, 22], [25, 24], [40, 30], [70, 36], [90, 42], [110, 48], [Infinity, 54]];
export const IN_PER_CM = 1 / 2.54, LB_PER_KG = 2.2046226218;

export type Crate = { ok: true; needLen: number; needH: number; len: number; h: number; byWeight: number | null; pick: number; pickH: number; spare: number; tight: boolean; tooBig: boolean } | { ok: false; msg: string };

export function crate(o: { length: number; height: number; add: number; weightLb?: number }): Crate {
  const { length, height } = o;
  const add = o.add;
  if (!(length > 0) || !(height > 0)) return { ok: false, msg: 'Type your dog\'s length (nose to base of tail) and height (floor to top of head), both more than 0.' };
  if (!(add >= 0 && add <= 12)) return { ok: false, msg: 'The extra room should be from 0 to 12 inches. Most guides say 2 to 4.' };
  if (length > 90 || height > 60) return { ok: false, msg: 'Those numbers look too big for inches. Check the unit.' };
  const needLen = length + add, needH = height + add;
  const byWeight = o.weightLb && o.weightLb > 0 ? BY_WEIGHT_LB.find(([w]) => o.weightLb! <= w)![1] : null;
  let c = CRATES.find((x) => x.len >= needLen && x.h >= needH);
  const tooBig = !c;
  if (!c) c = CRATES[CRATES.length - 1];
  const pick = c.len, pickH = c.h;
  return { ok: true, needLen, needH, len: length, h: height, byWeight, pick, pickH, spare: pick - needLen, tight: pickH - needH < 1, tooBig };
}

// Puppy divider: the usable length for a puppy of a given length, inside the adult's crate.
export function divider(o: { adultCrateLen: number; puppyLength: number; add: number }) {
  const use = Math.min(o.adultCrateLen, Math.max(0, o.puppyLength + o.add));
  return { use: Math.round(use * 10) / 10, move: Math.round((o.adultCrateLen - use) * 10) / 10 };
}
// Adult length from adult weight when you do not know it: not exact, so the tool asks for real numbers first.
export const fmt = (inch: number, unit: 'in' | 'cm') => (unit === 'in' ? Math.round(inch * 10) / 10 : Math.round(inch * 2.54 * 10) / 10);
