// AHP weights (#T2040): src/lib/sci/ahp.ts.
// Added 2026-12-08 with the article src/blog/discoveries/ahp-five-criteria-consistency-ratio-above-saaty-limit.md,
// which recomputes the 5x5 criteria matrix of Jayapriya, Selvakumari and Kavitha (2024),
// E3S Web of Conferences 491: 04013, doi:10.1051/e3sconf/202449104013 (CC BY 4.0).
import * as H from '../../src/lib/sci/ahp.ts';
export default async (check, h) => {
  // ---- closed-form identities on a perfectly consistent matrix a_ij = w_i / w_j
  const w = [0.5, 0.25, 0.125, 0.125];
  const C = H.consistentMatrix(w), ac = H.analyse(C);
  h.near('ahp: consistent 4x4 has lambda max exactly n', ac.eig.lambda, 4, 1e-9);
  h.near('ahp: consistent 4x4 has consistency index 0', ac.cons.ci, 0, 1e-9);
  h.near('ahp: consistent 4x4 has consistency ratio 0', ac.cons.cr, 0, 1e-9);
  check('ahp: all three recipes return the generating weights of a consistent matrix', [ac.eigenvector, ac.columns, ac.geometric].every((v) => v.every((x, i) => Math.abs(x - w[i]) < 1e-9)));
  // every 2x2 reciprocal matrix is consistent, so the ratio is 0 by convention (RI(2) = 0)
  h.near('ahp: 2x2 reciprocal matrix has consistency ratio 0', H.analyse([[1, 7], [1 / 7, 1]]).cons.cr, 0, 1e-12);
  h.near('ahp: 2x2 weights are 7/8 and 1/8', H.analyse([[1, 7], [1 / 7, 1]]).eigenvector[0], 7 / 8, 1e-12);
  check('ahp: Saaty random index for 5 items is 1.12', H.randomIndex(5) === 1.12 && H.randomIndex(3) === 0.58 && H.randomIndex(9) === 1.45);

  // ---- the published matrix of the 2024 E3S paper (ten independent judgements)
  const A = [
    [1, 5, 4, 3, 1 / 2],
    [1 / 5, 1, 1 / 6, 1, 1 / 7],
    [1 / 4, 6, 1, 8, 1 / 5],
    [1 / 3, 1, 1 / 8, 1, 1 / 9],
    [2, 7, 5, 9, 1],
  ];
  const a = H.analyse(A);
  h.near('ahp: E3S 491:04013 matrix is exactly reciprocal', H.inspect(A).maxReciprocalError, 0, 1e-15);
  h.near('ahp: E3S 491:04013 lambda max is 5.5724', a.eig.lambda, 5.5724, 5e-5);
  h.near('ahp: E3S 491:04013 consistency index is 0.1431', a.cons.ci, 0.1431, 5e-5);
  h.near('ahp: E3S 491:04013 consistency ratio is 0.1278, above the 0.10 limit', a.cons.cr, 0.1278, 5e-5);
  check('ahp: E3S 491:04013 fails the 0.10 consistency test', a.cons.ok === false);
  // the paper's printed weights are the column averages, not the principal eigenvector
  const printed = [0.2591, 0.0473, 0.1859, 0.0504, 0.4573];
  check('ahp: column averages reproduce the published weights to 0.0005', a.columns.every((v, i) => Math.abs(v - printed[i]) < 5e-4));
  check('ahp: the principal eigenvector does not (it is 0.018 away at m1)', Math.max(...a.eigenvector.map((v, i) => Math.abs(v - printed[i]))) > 0.017);
  check('ahp: eigenvector and column averages rank the five criteria the same way', a.ranksEig.join('') === a.ranksCol.join('') && a.ranksEig.join('') === '25341');
  check('ahp: the row geometric means swap the bottom two', a.ranksGeo.join('') === '24351');
  // the step the paper got wrong: its own index over its own random index
  h.near('ahp: consistency(5.5924, 5) gives index 0.1481 and ratio 0.1322', H.consistency(5.5924, 5).ci, 0.1481, 5e-5);
  h.near('ahp: ... and that ratio is 0.1481 / 1.12', H.consistency(5.5924, 5).cr, 0.1481 / 1.12, 1e-4);
  // the cheapest single repair, and the sweep that keeps m5 on top
  const rep = H.principal(H.withJudgement(A, 0, 2, 1));
  h.near('ahp: setting m1 vs m3 to 1 brings the ratio to 0.0642', H.consistency(rep.lambda, 5).cr, 0.0642, 5e-5);
  const sw = H.sweep(A, 0, 4, 160);
  check('ahp: m5 leads until the m1-vs-m5 judgement passes about 1.97', sw.flips.length === 1 && Math.abs(sw.flips[0].v - 1.971) < 0.01 && sw.topNow === 4);
};
