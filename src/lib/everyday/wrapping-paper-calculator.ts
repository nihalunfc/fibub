// Wrapping paper for a box or a cylinder (fibub's own geometry; works in any unit, cm or inches).
// Box: the paper goes once round the box (2 x (width + height) plus an overlap) and each end needs a flap
// of half the larger end side so the folds meet. Cylinder: one turn round (pi x diameter + overlap), flaps of half a diameter.
export type Shape = 'box' | 'cylinder';
export type In = { shape: Shape; a: number; b: number; c: number; overlap: number; extra: number; rollW: number; rollL: number; ribbonBow: number; ribbonCross: boolean };
export type Out = { ok: false; msg: string } | {
  ok: true; around: number; along: number; area: number; pieceW: number; pieceL: number;
  fits: boolean; rollLenPerGift: number; giftsPerRoll: number; ribbon: number; turn: 'across' | 'along' | 'none';
};
const pos = (v: number) => Number.isFinite(v) && v > 0;
/** Box: a = length, b = width, c = height. Cylinder: a = height, b = diameter (c unused). */
export function wrap(i: In): Out {
  if (!pos(i.a) || !pos(i.b) || (i.shape === 'box' && !pos(i.c))) return { ok: false, msg: 'Type every size as a number more than 0.' };
  if (!(i.overlap >= 0) || !(i.extra >= 0)) return { ok: false, msg: 'Overlap and extra must be 0 or more.' };
  if (Math.max(i.a, i.b, i.c || 0) > 10000) return { ok: false, msg: 'That is a very big box. Check the sizes and the unit.' };
  let around: number, along: number;
  if (i.shape === 'box') { around = 2 * (i.b + i.c) + i.overlap; along = i.a + Math.max(i.b, i.c) + i.extra; }
  else { around = Math.PI * i.b + i.overlap; along = i.a + i.b + i.extra; }
  // Ribbon: once round the box lengthways, once crossways if asked, plus the bow.
  const ribbon = i.shape === 'box'
    ? 2 * (i.a + i.c) + (i.ribbonCross ? 2 * (i.b + i.c) : 0) + Math.max(0, i.ribbonBow)
    : Math.PI * i.b + (i.ribbonCross ? 2 * (i.a + i.b) : 0) + Math.max(0, i.ribbonBow);
  // The roll: the piece can run with its "around" side across the roll width or its "along" side across it.
  let rollLenPerGift = 0, turn: 'across' | 'along' | 'none' = 'none';
  if (pos(i.rollW) && pos(i.rollL)) {
    const opts: [number, 'across' | 'along'][] = [];
    if (around <= i.rollW) opts.push([along, 'across']);
    if (along <= i.rollW) opts.push([around, 'along']);
    opts.sort((p, q) => p[0] - q[0]);
    if (opts.length) { rollLenPerGift = opts[0][0]; turn = opts[0][1]; }
  }
  const fits = turn !== 'none' && rollLenPerGift <= i.rollL;
  const giftsPerRoll = fits ? Math.floor(i.rollL / rollLenPerGift + 1e-9) : 0;
  return { ok: true, around, along, area: around * along, pieceW: around, pieceL: along, fits, rollLenPerGift, giftsPerRoll, ribbon, turn };
}
