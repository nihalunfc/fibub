// Matter power spectrum checked against recent papers (one headline value each):
//  - DESI 2024 (arXiv 2404.03002), eq. 2.5 and sec. 4: Planck-like flat LCDM r_d = 147.05 Mpc from the CAMB-calibrated fit (CMB value 147.09 +- 0.26);
//    DESI DR1 BAO with a BBN prior: H0 r_d = 1.0194e4 km/s at Omega_m = 0.294 gives H0 = 68.53 +- 0.80 (the tool's fit with omega_b = 0.02196 gives 68.54).
//  - Eisenstein and Hu (1998) sound horizon is the formula's own value: about 2.6% above the CAMB r_d of the same cosmology, pinned so the difference stays visible.
//  - ACT DR6 (arXiv 2503.14452): sigma8 = 0.813 +- 0.005; the EH98 spectrum (no neutrinos) runs about 2 to 3% high, so the check is a 4% window.
import * as M from '../../src/lib/sci/matter-power-spectrum.ts';
export default async (check) => {
  const mk = (h, Om, obh2, ns = 0.965) => ({ ...M.PLANCK_LIKE, h, Om, Ob: obh2 / h / h, ns });
  const rdPlanck = M.soundHorizonFit(mk(0.6736, 0.3153, 0.02237));
  check('mps: CAMB-calibrated r_d for Planck-like parameters = 147.05 Mpc (DESI 2404.03002 eq. 2.5; CMB 147.09 +- 0.26)', Math.abs(rdPlanck - 147.05) < 0.1 && Math.abs(rdPlanck - 147.09) < 0.26);
  { let lo = 0.5, hi = 0.9; for (let i = 0; i < 60; i++) { const h = (lo + hi) / 2; if (M.soundHorizonFit(mk(h, 0.294, 0.02196)) * h * 100 > 1.0194e4) hi = h; else lo = h; }
    check('mps: DESI DR1 H0 r_d = 1.0194e4 km/s, Om = 0.294 gives H0 = 68.53 +- 0.80 (2404.03002)', Math.abs(100 * (lo + hi) / 2 - 68.53) < 0.8); }
  { const ratio = M.soundHorizon(mk(0.6736, 0.3153, 0.02237)) / 0.6736 / rdPlanck; check('mps: EH98 sound horizon is 2 to 3% above the CAMB-calibrated r_d (convention, not a bug)', ratio > 1.02 && ratio < 1.03); }
  { const c = { ...mk(0.6822, (0.0226 + 0.118) / 0.6822 ** 2, 0.0226, 0.974), norm: 'As', As: Math.exp(3.05) * 1e-10 }, s8 = M.buildSpectrum(c).sigma8;
    check('mps: sigma8 near ACT DR6 0.813 +- 0.005 (EH98 without neutrinos, 4% window; arXiv 2503.14452)', Math.abs(s8 / 0.813 - 1) < 0.04); }
};
