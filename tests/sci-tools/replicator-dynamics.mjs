// #T1633 Replicator dynamics (src/lib/sci/replicator-dynamics.ts). Pinned to closed forms, not decimals.
// A 2x2 matrix whose first row beats its second in BOTH columns has a strictly dominant first strategy, so:
//   - dominated() must name row 2 (index 1);
//   - the all-row-1 corner is a stable node and an ESS, the all-row-2 corner unstable;
//   - the eigenvalue at corner x = (1, 0) is exactly -(A11 - A21) and at x = (0, 1) exactly +(A12 - A22),
//     because near a corner the replicator equation linearises to x' = x (payoff gap in that corner's column).
// With a strictly dominant strategy the share obeys the logistic equation x' = x(1-x) k with k the payoff gap,
// so the crossing time from x0 to x1 is the closed form ln(x1(1-x0)/(x0(1-x1)))/k; for 0.01 -> 0.99, 2 ln(99)/k.
// Payoffs used: the eight case-study values of Zeng et al. (2020), E3S Web Conf. 194, 03009,
// doi:10.1051/e3sconf/202019403009 (CC BY 4.0), whose own coefficients satisfy gamma1 + gamma2 = a - e.
// Added with /blog/discoveries/replicator-dynamics-electricity-bidding-dominant-strategy/.
import { dominated, restPoints, payoffs, trajectory } from '../../src/lib/sci/replicator-dynamics.ts';

export default async (check, h) => {
  const A = [[32432, 20628], [17656.2, 11031.8]];   // generator A: quote high / quote low
  const B = [[97177.6, 79962.4], [36400, 27745.6]]; // generator B

  for (const [name, M] of [['A', A], ['B', B]]) {
    check(`replicator: strict dominance names row 2 (generator ${name})`, JSON.stringify(dominated(M)) === '[1]');
    const pts = restPoints(M).points;
    const top = pts.find((p) => p.x[0] === 1), bot = pts.find((p) => p.x[0] === 0);
    check(`replicator: dominant corner stable and ESS (generator ${name})`, !!top && top.kind === 'stable node' && top.ess === true);
    check(`replicator: dominated corner unstable, not ESS (generator ${name})`, !!bot && bot.kind === 'unstable node' && bot.ess === false);
    // closed forms for the corner eigenvalues
    h.rel(`replicator: eigenvalue at x=(1,0) is -(A11-A21) (generator ${name})`, top.eig[0][0], -(M[0][0] - M[1][0]), 1e-10);
    h.rel(`replicator: eigenvalue at x=(0,1) is +(A12-A22) (generator ${name})`, bot.eig[0][0], M[0][1] - M[1][1], 1e-10);
    // the payoff gap against a pure rival is the matrix column difference, exactly
    const gapHigh = payoffs(M, [1, 0]), gapLow = payoffs(M, [0, 1]);
    h.rel(`replicator: payoff gap against a pure rival, column 1 (generator ${name})`, gapHigh[0] - gapHigh[1], M[0][0] - M[1][0], 1e-12);
    h.rel(`replicator: payoff gap against a pure rival, column 2 (generator ${name})`, gapLow[0] - gapLow[1], M[0][1] - M[1][1], 1e-12);
  }

  // The paper's own identity gamma1 + gamma2 = a - e holds for generator A's printed coefficients.
  h.near('replicator: gamma1 + gamma2 equals a - e (paper A row)', 5179.6 + 9596.2, A[0][0] - A[1][0], 1e-9);

  // Logistic closed form for a dominant strategy: a matrix with a payoff gap of exactly 10 in both columns.
  const k = 10, L = [[k, k], [0, 0]];
  const T = (2 * Math.log(99)) / k;
  const tr = trajectory(L, [0.01, 0.99], T, T / 20000, 'rk4');
  h.rel('replicator: logistic crossing time 2 ln(99)/k', tr.x[tr.x.length - 1][0], 0.99, 1e-4);
};
