// World Handicap System (Rules of Handicapping, Rules 5.2 and 6.1). Plain maths, no DOM.
export type Round = { ags: number; cr: number; slope: number; pcc: number };

// Round half up to d decimals (the WHS rounds .5 up).
export const roundHalfUp = (x: number, d = 1) => { const f = 10 ** d; return Math.floor(x * f + 0.5 + 1e-9) / f; };

export const differential = (r: Round) => roundHalfUp((113 / r.slope) * (r.ags - r.cr - r.pcc), 1);

// Table 5.2a: how many of the best differentials are used, and the adjustment, for n scores (3 to 20).
export const tableFor = (n: number): { use: number; adj: number } | null => {
  if (n < 3) return null;
  if (n === 3) return { use: 1, adj: -2 };
  if (n === 4) return { use: 1, adj: -1 };
  if (n === 5) return { use: 1, adj: 0 };
  if (n === 6) return { use: 2, adj: -1 };
  if (n <= 8) return { use: 2, adj: 0 };
  if (n <= 11) return { use: 3, adj: 0 };
  if (n <= 14) return { use: 4, adj: 0 };
  if (n <= 16) return { use: 5, adj: 0 };
  if (n <= 18) return { use: 6, adj: 0 };
  if (n === 19) return { use: 7, adj: 0 };
  return { use: 8, adj: 0 };
};

// Index from differentials (the 20 most recent are passed in). Max 54.0.
export const handicapIndex = (diffs: number[]) => {
  const d = diffs.slice(0, 20);
  const t = tableFor(d.length);
  if (!t) return null;
  const best = [...d].sort((a, b) => a - b).slice(0, t.use);
  const avg = best.reduce((s, v) => s + v, 0) / best.length;
  return { index: Math.min(54, roundHalfUp(avg + t.adj, 1)), used: best, count: d.length, ...t };
};

export const courseHandicap = (index: number, slope: number, cr: number, par: number, allowance = 1) => {
  const course = Math.round(index * (slope / 113) + (cr - par));
  return { course, playing: Math.round((index * (slope / 113) + (cr - par)) * allowance) };
};

export const showIndex = (i: number) => (i < 0 ? '+' + Math.abs(i).toFixed(1) : i.toFixed(1));
