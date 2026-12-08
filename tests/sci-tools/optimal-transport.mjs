// #T1627 Optimal transport, pinned against a published transport problem (checked 2026-12-08; our own recomputation).
// Liaskovska, Augousti, Lanets, Duran, Velyka and Martyn (2024), MATEC Web of Conferences 390, 03015,
// doi:10.1051/matecconf/202439003015 (CC BY 4.0). Its equation 18 cost matrix with stocks 100/120/150/130 and needs
// 140/130/90/140 has least total cost 1880 (the paper's own final answer), reached by exactly one plan; the paper's
// first plan costs 2380. The potentials (0, 2, 3, -1) and (4, 3, 1, 2) give 16 non-negative reduced costs with
// exactly 7 zeros, which is the uniqueness certificate. Sinkhorn at epsilon = 0.1 must land on the exact optimum.
import { exactPlan, planCost, sinkhorn, rowSums, colSums } from '../../src/lib/sci/optimal-transport.ts';

export default async (check, h) => {
  const C = [[4, 5, 5, 7], [8, 7, 5, 4], [9, 6, 4, 5], [3, 2, 9, 3]];
  const a = [100, 120, 150, 130], b = [140, 130, 90, 140];
  const PAPER = [[100, 0, 0, 0], [0, 0, 0, 120], [0, 40, 90, 20], [40, 90, 0, 0]];
  const FIRST = [[100, 0, 0, 0], [40, 80, 0, 0], [0, 50, 90, 10], [0, 0, 0, 130]];

  const r = exactPlan(a, b, C);
  h.near('optimal-transport (MATEC 390 03015, 2024): least total cost is the paper\'s 1880', r.cost, 1880, 1e-9);
  check('optimal-transport: the optimal plan matches the paper\'s final table in all 16 cells', r.plan.every((row, i) => row.every((v, j) => Math.abs(v - PAPER[i][j]) < 1e-9)));
  check('optimal-transport: the optimal plan uses exactly 4 + 4 - 1 = 7 routes (no degeneracy)', r.plan.flat().filter((v) => v > 1e-9).length === 7);
  check('optimal-transport: the plan meets every stock and every need exactly', rowSums(r.plan).every((v, i) => Math.abs(v - a[i]) < 1e-9) && colSums(r.plan).every((v, j) => Math.abs(v - b[j]) < 1e-9));
  h.near('optimal-transport: the paper\'s first plan costs 2380', planCost(FIRST, C), 2380, 1e-9);

  // Potentials from the basic cells, then the reduced costs: the optimality and uniqueness certificate.
  const basic = [];
  r.plan.forEach((row, i) => row.forEach((v, j) => { if (v > 1e-9) basic.push([i, j]); }));
  const u = new Array(4).fill(null), v = new Array(4).fill(null); u[0] = 0;
  for (let k = 0; k < 20; k++) for (const [i, j] of basic) { if (u[i] != null && v[j] == null) v[j] = C[i][j] - u[i]; if (v[j] != null && u[i] == null) u[i] = C[i][j] - v[j]; }
  check('optimal-transport: the potentials come out as (0, 2, 3, -1) and (4, 3, 1, 2)', [0, 2, 3, -1].every((x, i) => u[i] === x) && [4, 3, 1, 2].every((x, j) => v[j] === x));
  const red = C.flatMap((row, i) => row.map((c, j) => c - u[i] - v[j]));
  check('optimal-transport: all 16 reduced costs are non-negative (the optimum is proved)', red.every((z) => z > -1e-12));
  check('optimal-transport: exactly 7 reduced costs are zero, so the optimum is unique', red.filter((z) => Math.abs(z) < 1e-12).length === 7);

  // Entropic smoothing must agree with the exact optimum when the smoothing is small.
  const an = a.map((x) => x / 500), bn = b.map((x) => x / 500);
  const s = sinkhorn(an, bn, C, 0.1, { maxIter: 200000, tol: 1e-12 });
  check('optimal-transport: Sinkhorn at epsilon = 0.1 converges without underflow', s.converged && !s.underflow);
  h.near('optimal-transport: Sinkhorn at epsilon = 0.1 returns the exact optimum 1880', s.cost * 500, 1880, 0.01);
  // A route priced at or above 5 drops out of the plan: the least total sticks at 1960.
  const sweep = (c) => { const M = C.map((row) => row.slice()); M[3][0] = c; return exactPlan(a, b, M).cost; };
  h.near('optimal-transport: with route 4-1 priced at 5 the least total is 1960', sweep(5), 1960, 1e-9);
  h.near('optimal-transport: pricing route 4-1 at 12 cannot raise the least total above 1960', sweep(12), 1960, 1e-9);
  check('optimal-transport: between prices 1 and 5 the least total rises by 40 per unit of price', Math.abs(sweep(4) - sweep(2) - 80) < 1e-9);
};
