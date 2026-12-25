// Weak lensing pinned by recent papers (2026-12-08). Cosmology and definition of M200c from arXiv 2506.13716 (CLASH, flat LCDM H0 = 70, Om = 0.27):
// r200c is where the mean density is 200 times the critical density at the cluster redshift; their MACS J0717.5+3745 fit has z = 0.548, log10 M200c = 15.49.
import { nfwHalo, rhoCrit, concDuffy } from '../../src/lib/sci/weak-lensing.ts';
export default async (check) => {
  const cos = { H0: 70, Om: 0.27 }, M = 10 ** 15.49, H = nfwHalo(M, 3.56, 0.548, cos);
  check('wl paper: mean density inside r200c is 200 rho_crit(z) (arXiv 2506.13716 footnote 1)', Math.abs((M / ((4 / 3) * Math.PI * H.r200 ** 3)) / (200 * rhoCrit(0.548, cos)) - 1) < 1e-12);
  check('wl paper: r200c of the MACS J0717 fit is 2.50 Mpc (regression pin; the paper does not tabulate r200)', Math.abs(H.r200 - 2.502) < 0.002);
  check('wl paper: Duffy c for Abell 611 (log M = 15.21, z = 0.288) is 2.98, inside the fitted 2.85 +1.92/-1.97', Math.abs(concDuffy(10 ** 15.21, 0.288, 0.7) - 2.98) < 0.02);
};
