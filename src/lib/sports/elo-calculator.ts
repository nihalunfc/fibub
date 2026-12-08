// Elo rating maths. Expected score E = 1 / (1 + 10^((Ropp - R) / 400)); new rating = R + K x (S - E).
export const expected = (r: number, opp: number, cap = false) => {
  let d = opp - r;
  // FIDE Rating Regulations 2024, 8.3.1: gaps over 400 count as 400 for players rated below 2650 (from 1 Oct 2025).
  if (cap && r < 2650) d = Math.max(-400, Math.min(400, d));
  return 1 / (1 + Math.pow(10, d / 400));
};
export type Result = 'W' | 'D' | 'L';
export const score = (r: Result) => (r === 'W' ? 1 : r === 'D' ? 0.5 : 0);
export interface Game { opp: number; res: Result }
/** mode 'fixed': every game is worked out from the starting rating (FIDE tournament way); 'seq': the rating is updated after each game. */
export function play(r0: number, games: Game[], k: number, mode: 'fixed' | 'seq', cap = false) {
  let r = r0, sumE = 0, sumS = 0;
  const rows = games.map((g) => {
    const before = mode === 'seq' ? r : r0;
    const e = expected(before, g.opp, cap), s = score(g.res), change = k * (s - e);
    if (mode === 'seq') r += change;
    sumE += e; sumS += s;
    return { opp: g.opp, res: g.res, e, s, change, after: mode === 'seq' ? r : NaN };
  });
  const total = mode === 'seq' ? r - r0 : k * (sumS - sumE);
  return { rows, sumE, sumS, change: total, rating: r0 + total };
}
