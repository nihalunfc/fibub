// Shoe size model (#T1418). One consistent chart built from three published ideas:
// Mondopoint (ISO 9407: foot length in mm), the barleycorn (1/3 inch per UK size) and the Paris point (2/3 cm per EU size).
// The shoe's inside length (last) is taken as foot length + 1.2 cm of room for the toes.
export type Cat = 'men' | 'women' | 'child' | 'youth';
export type Sys = 'foot-cm' | 'foot-in' | 'uk' | 'us' | 'eu' | 'india' | 'jp';
export const ROOM_CM = 1.2;
const IN = 2.54;
const half = (x: number) => Math.round(x * 2) / 2;
export const CATS: Record<Cat, { label: string; foot: [number, number] }> = {
  men: { label: "Men's", foot: [22, 33] },
  women: { label: "Women's", foot: [20.5, 31] },
  child: { label: 'Kids, little (toddler to child, US 4 to 13)', foot: [10, 19.5] },
  youth: { label: 'Kids, big (youth, US 1 to 7)', foot: [19.5, 25] },
};
// UK size on the adult scale for a foot length.
const ukAdultFromFoot = (cm: number) => (3 * (cm + ROOM_CM)) / IN - 25;
const footFromUkAdult = (uk: number) => ((uk + 25) / 3) * IN - ROOM_CM;
// Offsets: the UK child scale restarts after 13 (UK 13 child is followed by UK 1).
const ukOff = (c: Cat) => (c === 'child' ? 13 : 0);
const usOff = (c: Cat) => (c === 'men' ? 1 : c === 'women' ? 2.5 : c === 'child' ? 1 : 0.5);
export interface Sizes { footCm: number; footIn: number; uk: number; us: number; eu: number; india: number; jp: number; mondo: number }
export function fromFoot(cm: number, cat: Cat): Sizes {
  const uk = ukAdultFromFoot(cm) + ukOff(cat);
  return {
    footCm: cm, footIn: cm / IN, mondo: Math.round(cm * 10),
    uk: half(uk), us: half(uk + usOff(cat)), india: half(uk),
    eu: half(((cm + ROOM_CM) * 1.5)), jp: half(cm),
  };
}
export function toFoot(sys: Sys, v: number, cat: Cat): number {
  switch (sys) {
    case 'foot-cm': case 'jp': return v;
    case 'foot-in': return v * IN;
    case 'uk': case 'india': return footFromUkAdult(v - ukOff(cat));
    case 'us': return footFromUkAdult(v - usOff(cat) - ukOff(cat));
    case 'eu': return v / 1.5 - ROOM_CM;
  }
}
export function convert(sys: Sys, v: number, cat: Cat): { sizes: Sizes; warn: string } {
  const cm = toFoot(sys, v, cat);
  const [lo, hi] = CATS[cat].foot;
  const warn = cm < lo - 0.5 || cm > hi + 0.5 ? `That works out to a ${cm.toFixed(1)} cm foot, outside the usual ${lo} to ${hi} cm for this group. Check the size group and the size system.` : '';
  return { sizes: fromFoot(cm, cat), warn };
}
// A chart: one row per half cm of foot length for the group.
export function chart(cat: Cat): Sizes[] {
  const [lo, hi] = CATS[cat].foot, rows: Sizes[] = [];
  for (let c = Math.ceil(lo * 2) / 2; c <= hi + 1e-9; c += 0.5) rows.push(fromFoot(c, cat));
  return rows;
}
// Foot length from a heel-to-longest-toe measurement of the longer foot; the largest of the two feet is used.
export const footLength = (left: number, right: number) => Math.max(left, right);
