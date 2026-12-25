// Standard baseball statistics (MLB glossary definitions). Innings pitched are written 6.2 = 6 and 2/3, so .1 and .2 are thirds.
/** "6.2" -> 20 outs (6 2/3 innings). Returns null if not valid (only .0, .1 or .2 after the point). */
export function ipToOuts(s: string | number): number | null {
  const t = String(s).trim();
  if (!/^\d+(\.[012])?$/.test(t)) return null;
  const [w, o = '0'] = t.split('.');
  return Number(w) * 3 + Number(o);
}
export const outsToIp = (outs: number) => Math.floor(outs / 3) + '.' + (outs % 3);
export const div = (a: number, b: number) => (b > 0 ? a / b : NaN);
export interface Bat { ab: number; h: number; d: number; t: number; hr: number; bb: number; hbp: number; sf: number }
export function batting(b: Bat) {
  const singles = b.h - b.d - b.t - b.hr;
  const tb = singles + 2 * b.d + 3 * b.t + 4 * b.hr;
  const avg = div(b.h, b.ab);
  const obp = div(b.h + b.bb + b.hbp, b.ab + b.bb + b.hbp + b.sf);
  const slg = div(tb, b.ab);
  return { singles, tb, avg, obp, slg, ops: obp + slg };
}
/** Pitching rates from outs recorded; innings in a game (9 in MLB) sets the "per 9" length. */
export function pitching(outs: number, er: number, h: number, bb: number, k: number, gameInnings = 9) {
  const ip = outs / 3;
  return { ip, era: div(er * gameInnings, ip), whip: div(h + bb, ip), k9: div(k * gameInnings, ip), bb9: div(bb * gameInnings, ip) };
}
