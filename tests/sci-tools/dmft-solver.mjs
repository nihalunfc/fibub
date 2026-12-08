// #T2210 DMFT solver: pinned values from the paper tests (2026-12-08). Pelz, Adler, Reitner and Toschi (2023, arXiv:2303.01914)
// put the critical end point of the Bethe-lattice Mott transition near T = 1/39 D with an exact (CT-QMC) solver; IPT, as
// this tool solves it, closes the coexistence region near T = 0.046 D, U = 2.47 D (the page text once said 0.03 D).
import { sweepU } from '../../src/lib/sci/dmft-solver.ts';

export default async (check) => {
  const Us = Array.from({ length: 21 }, (_, i) => 2.4 + 0.01 * i);
  const co = async (T) => { const r = await sweepU(1 / T, Us); return Us.filter((u, i) => Math.abs(r.up[i].Z - r.down[i].Z) > 0.005); };
  check('dmft: IPT coexistence still open at T = 0.04 D', (await co(0.04)).length > 0);
  check('dmft: IPT coexistence closed at T = 0.05 D', (await co(0.05)).length === 0);
};
