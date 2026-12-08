// Nail sizes. Plain TypeScript, no DOM.
// Lengths: penny sizes in inches (Wikipedia "Penny (unit)", opened 2026-12-08). Wire diameter and nails per pound are
// typical common-nail figures from published charts and differ by maker: not re-opened, check the box.

export type Nail = { d: number; len: number; gauge: string; dia: number; perLb: number; use: string };
export const NAILS: Nail[] = [
  { d: 2, len: 1, gauge: '15', dia: 0.072, perLb: 876, use: 'Small trim, lath, thin panelling' },
  { d: 3, len: 1.25, gauge: '14', dia: 0.080, perLb: 568, use: 'Thin boards, small moulding' },
  { d: 4, len: 1.5, gauge: '12½', dia: 0.098, perLb: 316, use: 'Light trim, thin plywood' },
  { d: 5, len: 1.75, gauge: '12½', dia: 0.098, perLb: 271, use: 'Light trim, small boxes' },
  { d: 6, len: 2, gauge: '11½', dia: 0.113, perLb: 181, use: 'Finish work, 1 in boards, subfloor edges' },
  { d: 7, len: 2.25, gauge: '11½', dia: 0.113, perLb: 161, use: 'Siding, 3/4 in boards' },
  { d: 8, len: 2.5, gauge: '10¼', dia: 0.131, perLb: 106, use: 'Sheathing, siding, general framing' },
  { d: 9, len: 2.75, gauge: '10¼', dia: 0.131, perLb: 96, use: 'Decking thin boards, general framing' },
  { d: 10, len: 3, gauge: '9', dia: 0.148, perLb: 69, use: 'Framing, joining 2x lumber to thin pieces' },
  { d: 12, len: 3.25, gauge: '9', dia: 0.148, perLb: 63, use: 'Framing, sheathing, 2x lumber' },
  { d: 16, len: 3.5, gauge: '8', dia: 0.162, perLb: 49, use: 'Framing: studs, joists, rafters (2x4 to 2x4)' },
  { d: 20, len: 4, gauge: '6', dia: 0.192, perLb: 31, use: 'Heavy framing, joining thick timber' },
  { d: 30, len: 4.5, gauge: '5', dia: 0.207, perLb: 24, use: 'Heavy timber, spikes' },
  { d: 40, len: 5, gauge: '4', dia: 0.225, perLb: 18, use: 'Heavy timber, spikes' },
  { d: 50, len: 5.5, gauge: '3', dia: 0.244, perLb: 14, use: 'Heavy timber, spikes' },
  { d: 60, len: 6, gauge: '2', dia: 0.263, perLb: 11, use: 'Heavy timber, spikes' },
];
export const IN = 25.4, LB = 0.45359237;

/** Rule of thumb: the nail is about 3 times the thickness of the board being fixed, so one third goes through it
 *  and two thirds bites into the piece underneath. Returns the shortest listed size that is long enough. */
export function pickNail(thicknessIn: number, factor = 3) {
  if (!Number.isFinite(thicknessIn) || thicknessIn <= 0) return { ok: false as const, error: 'Type the thickness of the board you are nailing through, more than 0.' };
  if (!(factor > 0)) return { ok: false as const, error: 'The multiplier must be more than 0.' };
  const need = thicknessIn * factor;
  const nail = NAILS.find((n) => n.len >= need - 1e-9) ?? null;
  return { ok: true as const, need, nail, tooLong: !nail, biteIn: nail ? nail.len - thicknessIn : 0 };
}
export const nailsFor = (n: Nail, pounds: number) => Math.round(n.perLb * pounds);
export const poundsFor = (n: Nail, count: number) => count / n.perLb;
