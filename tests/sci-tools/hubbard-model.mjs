// Hubbard paper checks (no tables copied).
// arXiv 2501.15903 (2025): two-site model t = 1, U = 2: ground energy -1.2361, N = 1 level -1, N = 2 triplet 0, N = 4 energy 4.
// arXiv 2508.12307 (2025): 2x2 cluster at U/t = 4 has E0 about -2.1 (read from a figure); 4x1 open chain charge gap about 2.6.
// arXiv 2611.29962 (2026): half-filled 8-site chain / 2x4 ladder, M_S = 0 sector has 4900 determinants.
import * as H from '../../src/lib/sci/hubbard-model.ts';
const m = (Lx, Ly, per, U, u, d) => ({ Lx, Ly, periodic: per, t: 1, tp: 0, U, nUp: u, nDn: d });
export default async (check) => {
  const a = H.analyse(m(2, 1, false, 2, 1, 1), { k: 4, mf: false });
  check('hubbard: dimer U=2 levels -1.2361, 0, 2, 3.2361 (arXiv 2501.15903)', [-1.2361, 0, 2, 3.2361].every((x, i) => Math.abs(a.levels[i] - x) < 5e-5));
  check('hubbard: dimer N=1 ground energy -1 (arXiv 2501.15903)', Math.abs(H.analyse(m(2, 1, false, 2, 1, 0), { k: 1, mf: false }).e0 + 1) < 1e-9);
  check('hubbard: dimer N=4 energy 2U = 4 (arXiv 2501.15903)', Math.abs(H.analyse(m(2, 1, false, 2, 2, 2), { k: 1, mf: false }).e0 - 4) < 1e-9);
  const q = H.analyse(m(2, 2, false, 4, 2, 2), { k: 3, gaps: true, mf: false });
  check('hubbard: 2x2 U=4 E0 -2.1027 and charge gap 2.70 (arXiv 2508.12307, figure-read -2.1 and about 2.6)', Math.abs(q.e0 + 2.1027) < 5e-4 && Math.abs(q.chargeGap - 2.7) < 0.15);
  check('hubbard: 4900 determinants at half filling on 8 sites (arXiv 2611.29962)', H.dimension(m(8, 1, true, 4, 4, 4)) === 4900 && H.dimension(m(4, 2, false, 8, 4, 4)) === 4900);
};
