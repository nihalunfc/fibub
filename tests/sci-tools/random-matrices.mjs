// #random-matrices checked against recent papers (one headline value each).
// Comtet, Le Doussal and Smith, arXiv 2510.14433 (v2 2026), Table I: Tracy-Widom beta = 4 (the tridiagonal-model scaling) mean -2.05520, variance 0.41091; beta = 2 variance 0.81319.
// Eigenstate transitions in the 3D Aubry-Andre model, arXiv 2610.15842, Fig. 18 caption: limiting mean gap ratio GUE 0.5996 (GOE 0.5307).
// da Silva, Mihara, Tramontina and Prado, arXiv 2607.25030: N = 100, T = 300 correlation matrices, so q = 1/3 and the Marchenko-Pastur upper edge is 2.488.
import { twCurve, run, mpEdges } from '../../src/lib/sci/random-matrices.ts';

export default async (check) => {
  const c4 = twCurve(4);
  check('random-matrices: Tracy-Widom beta=4 mean -2.0552 (Comtet et al. 2026)', Math.abs(c4.mean + 2.0552) < 4e-4);
  check('random-matrices: Tracy-Widom beta=2 variance 0.81319 (Comtet et al. 2026)', Math.abs(twCurve(2).variance - 0.81319) < 1e-3);
  const g = run({ kind: 'gue', N: 200, samples: 300, seed: 5 });
  check('random-matrices: GUE mean gap ratio 0.5996 (3D Aubry-Andre paper 2026)', Math.abs(g.ratio.mean - 0.5996) < Math.max(0.004, 4 * g.ratio.se));
  check('random-matrices: Marchenko-Pastur upper edge for q = 1/3 is 2.488 (da Silva et al. 2026)', Math.abs(mpEdges(1 / 3)[1] - 2.488) < 5e-4);
};
