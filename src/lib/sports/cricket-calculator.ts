// Cricket maths. Overs are written 12.3 = 12 overs and 3 balls = 75 balls (6 balls to an over), never a decimal.
export const BALLS_PER_OVER = 6;

/** "12.3" -> 75 balls. Returns null if blank or not a valid overs figure (balls part must be 0 to 5). */
export function oversToBalls(s: string | number): number | null {
  const t = String(s).trim();
  if (!/^\d+(\.\d)?$/.test(t)) return null;
  const [w, b = '0'] = t.split('.');
  const balls = Number(b);
  if (balls > 5) return null;
  return Number(w) * BALLS_PER_OVER + balls;
}
/** 75 -> "12.3" */
export function ballsToOvers(balls: number): string {
  const w = Math.floor(balls / BALLS_PER_OVER);
  return w + '.' + (balls - w * BALLS_PER_OVER);
}
/** Runs per over. */
export const runRate = (runs: number, balls: number) => (balls > 0 ? (runs * BALLS_PER_OVER) / balls : NaN);
export const strikeRate = (runs: number, balls: number) => (balls > 0 ? (runs * 100) / balls : NaN);
export const economy = runRate;

export interface Match { runsFor: number; ballsFaced: number; outFor: boolean; runsAgainst: number; ballsBowled: number; outAgainst: boolean }
/** ICC net run rate over matches. A side bowled out is charged the full quota of overs (quotaBalls), not the overs it actually faced. */
export function netRunRate(ms: Match[], quotaBalls: number) {
  let rf = 0, bf = 0, ra = 0, bb = 0;
  for (const m of ms) {
    rf += m.runsFor; bf += m.outFor ? quotaBalls : m.ballsFaced;
    ra += m.runsAgainst; bb += m.outAgainst ? quotaBalls : m.ballsBowled;
  }
  const forRate = runRate(rf, bf), againstRate = runRate(ra, bb);
  return { rf, bf, ra, bb, forRate, againstRate, nrr: forRate - againstRate };
}
/** Required run rate: runs still needed per over from the balls left. */
export function required(target: number, runs: number, ballsUsed: number, quotaBalls: number) {
  const need = target - runs, left = quotaBalls - ballsUsed;
  return { need, left, rrr: left > 0 ? (need * BALLS_PER_OVER) / left : NaN };
}
