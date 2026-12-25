// Glove sizing (plain TypeScript, no DOM). Hand sizes 6 to 11 as in EN 420 / ISO 21420.
export const IN_CM = 2.54;
// Nominal hand circumference (round the knuckles, thumb left out) and hand length (wrist crease to tip of middle finger), mm.
export const SIZES = [
  { size: 6, letter: 'XS', circ: 152, len: 160 },
  { size: 7, letter: 'S', circ: 178, len: 171 },
  { size: 8, letter: 'M', circ: 203, len: 182 },
  { size: 9, letter: 'L', circ: 229, len: 192 },
  { size: 10, letter: 'XL', circ: 254, len: 204 },
  { size: 11, letter: 'XXL', circ: 279, len: 215 },
];
export const toMm = (v: number, unit: 'cm' | 'in') => (unit === 'in' ? v * 25.4 : v * 10);
// Nearest size by one measurement; halfway counts as the larger size.
function nearest(mm: number, key: 'circ' | 'len') {
  let best = SIZES[0];
  for (const s of SIZES) if (Math.abs(s[key] - mm) < Math.abs(best[key] - mm) - 1e-9 || (Math.abs(Math.abs(s[key] - mm) - Math.abs(best[key] - mm)) < 1e-9 && s[key] > best[key])) best = s;
  return best;
}
export type GloveResult = { ok: boolean; msg?: string; size?: number; letter?: string; byCirc?: number; byLen?: number | null; between?: boolean; offScale?: 'small' | 'large' | null };
export function gloveSize(circMm: number, lenMm: number | null): GloveResult {
  if (!(circMm > 0)) return { ok: false, msg: 'Type the distance around your hand, knuckles and palm, thumb left out.' };
  if (circMm < 100 || circMm > 400) return { ok: false, msg: 'That looks off for a hand: check you typed it in the unit you picked.' };
  const c = nearest(circMm, 'circ');
  const l = lenMm && lenMm > 0 ? nearest(lenMm, 'len') : null;
  const pick = l && l.size > c.size ? l : c;
  const offScale = circMm < SIZES[0].circ - 12.7 ? 'small' : circMm > SIZES[5].circ + 12.7 ? 'large' : null;
  const gap = Math.abs(circMm - c.circ);
  return { ok: true, size: pick.size, letter: pick.letter, byCirc: c.size, byLen: l ? l.size : null, between: gap > 8 && gap < 18, offScale };
}
export const USES = {
  work: 'Work gloves: a snug fit gives better grip and feel; too loose and the fingertips fold over. Many work gloves follow the EN 420 size numbers, so these sizes apply directly.',
  ski: 'Ski and snow gloves: they hold a liner and trapped air, so many people go up a size from the table. Mittens run a little bigger than gloves. Try them on with the liner you will wear.',
  golf: 'Golf gloves: fit tight, like a second skin, because leather stretches. Many are sold as Small to XL (and Cadet for shorter fingers); if between sizes, go to the smaller.',
  everyday: 'Everyday and fashion gloves: sold as S, M and L, or in sizes such as 7, 7.5, 8. Wool and stretch gloves are forgiving; leather is not.',
} as Record<string, string>;
