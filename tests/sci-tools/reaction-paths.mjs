// Pinned headline values from recent papers (see /mnt/project-files/fibub/ideas/paper-tests/reaction-paths.md).
import * as R from '../../src/lib/sci/reaction-paths.ts';
export default async (check) => {
  const S = R.mullerBrown();
  // arXiv 2212.10135v4 (Lelievre and Parpas, 2023) Table 2: minima -146.700, -80.768, -108.167 and saddles -40.665, -72.249
  const m = [[-0.558, 1.442], [-0.05, 0.467], [0.623, 0.028]].map((p) => R.relax(S, p, 1e-9).p), sd = [[-0.822, 0.624], [0.212, 0.293]].map((p) => R.refineStationary(S, p).p);
  check('reaction-paths: Muller-Brown minima -146.700, -80.768, -108.167 (arXiv 2212.10135)', Math.abs(S.V(...m[0]) + 146.700) < 5e-4 && Math.abs(S.V(...m[1]) + 80.768) < 5e-4 && Math.abs(S.V(...m[2]) + 108.167) < 5e-4);
  check('reaction-paths: Muller-Brown saddles -40.665 and -72.249 (arXiv 2212.10135)', Math.abs(S.V(...sd[0]) + 40.665) < 5e-4 && Math.abs(S.V(...sd[1]) + 72.249) < 5e-4);
  // arXiv 2407.12453v2 (Pal, 2024): the analytical optimum of the barrier search on Muller-Brown is -40.665
  const n = R.createNEB({ S, start: m[0], end: m[2], n: 16, k: 1, climb: true, climbAfter: 50, fmax: 0.01, maxIter: 5000 }); n.step(6000);
  check('reaction-paths: climbing-image NEB saddle energy -40.665 (arXiv 2407.12453 analytical optimum)', Math.abs(R.analysePath(S, n.images()).Esaddle + 40.665) < 5e-4);
};
