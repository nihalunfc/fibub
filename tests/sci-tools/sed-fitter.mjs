// #T2013 SED fitter, pinned to published results (builder 43, 2026-12-08).
// Bakx et al. (2024), arXiv:2406.19439, Tables 1, 3, 4: J0842+1218C1 at z = 6.065 with S(158 um rest) = 0.42 +- 0.05 mJy and S(88 um rest) = 1.16 +- 0.31 mJy,
//   optically thin modified blackbody with CMB correction, beta fixed: beta = 2.0 gives T = 39 (+9) K, log L_IR = 11.96 (+0.30/-0.27); beta = 1.5 gives T = 52 (+19/-12) K, log L_IR = 12.14 (+0.45/-0.35); SFR_IR = 158 M_sun/yr from Kennicutt (1998).
// Mitsuhashi et al. (2024), arXiv:2311.16857 (SERENADE II), Tables 1-2: UVISTA-Z-001 at z = 7.0611 with S(158 um) = 0.07 +- 0.01 mJy, S(88 um) = 0.23 +- 0.07 mJy,
//   kappa = 10.41 cm2/g (nu / 1900 GHz)^beta, beta = 1.8, CMB contrast: T = 31.4 (+35.2/-9.1) K, log L_IR = 11.3 (+0.7/-0.3), log M_dust = 6.7 (+0.9/-0.5); SFR = 2.64e-44 L_IR (Madau and Dickinson 2014).
import { fitSed, derived, DEFAULT_SED, sfrFromTIR, kappaAt, NU850, L_SUN } from '../../src/lib/sci/sed-fitter.ts';

export default async (check) => {
  const run = (z, H0, Om, beta, k850, pts) => { const r = fitSed(pts.map(([rest, mJy, e]) => ({ lam: rest * (1 + z), flux: mJy * 1e-3, err: e * 1e-3 })), { ...DEFAULT_SED, z, H0, Om, cmb: true, beta, kappa850: k850 }, { fitBeta: false, fitAlphaR: false, fitRadio: false }); return { r, d: derived(r.p) }; };
  const bakx = [[158, 0.42, 0.05], [88, 1.16, 0.31]];
  const b2 = run(6.065, 67.4, 0.315, 2.0, 0.15, bakx), b15 = run(6.065, 67.4, 0.315, 1.5, 0.15, bakx);
  check('sed-fitter: Bakx 2024 J0842C1, beta = 2: T = 37.9 K against the paper\'s 39 (+9) K (arXiv:2406.19439)', Math.abs(b2.r.p.T - 39) < 3 && b2.r.dof === 0);
  check('sed-fitter: Bakx 2024 J0842C1, beta = 2: log L_IR = 11.95 against 11.96 (arXiv:2406.19439)', Math.abs(Math.log10(b2.d.LirSun) - 11.96) < 0.03);
  check('sed-fitter: Bakx 2024 J0842C1, beta = 1.5: T = 46.9 K inside 52 (+19/-12) K and log L_IR = 12.05 inside 12.14 (+0.45/-0.35) (arXiv:2406.19439)', b15.r.p.T > 40 && b15.r.p.T < 71 && Math.log10(b15.d.LirSun) > 11.79 && Math.log10(b15.d.LirSun) < 12.59);
  const kStar = (b) => 1.041 * (NU850 / 1900e9) ** b;
  check('sed-fitter: kappa = 10.41 cm2/g at 1900 GHz is 1.041 m2/kg there and kappa850 follows the beta scaling (arXiv:2311.16857)', Math.abs(kappaAt(1900e9, 1.8, kStar(1.8)) - 1.041) < 1e-9);
  const m = run(7.0611, 70, 0.3, 1.8, kStar(1.8), [[158, 0.07, 0.01], [88, 0.23, 0.07]]);
  check('sed-fitter: Mitsuhashi 2024 UVISTA-Z-001 best fit T = 45 K is inside the posterior 31.4 (+35.2/-9.1) K (arXiv:2311.16857)', m.r.p.T > 22.3 && m.r.p.T < 66.6);
  check('sed-fitter: UVISTA-Z-001 log L_IR = 11.45 inside 11.3 (+0.7/-0.3) and log M_dust = 7.1 inside 6.7 (+0.9/-0.5) (arXiv:2311.16857)', Math.log10(m.d.LirSun) > 11.0 && Math.log10(m.d.LirSun) < 12.0 && m.r.p.logM > 6.2 && m.r.p.logM < 7.6);
  const L = 10 ** 11.96 * L_SUN;
  check('sed-fitter: SFR convention: Kennicutt and Evans 2012 (3.89e-44) is 0.865 of Kennicutt 1998 (4.5e-44) used by Bakx, who quote 158 M_sun/yr (arXiv:2406.19439)', Math.abs(sfrFromTIR(L) / (4.5e-44 * L * 1e7) - 0.865) < 0.002 && Math.abs(4.5e-44 * L * 1e7 - 158) < 3);
  check('sed-fitter: Madau and Dickinson 2.64e-44 used by Mitsuhashi is 0.68 of the Kennicutt and Evans 2012 constant (arXiv:2311.16857)', Math.abs(2.64e-44 / 10 ** -43.41 - 0.679) < 0.003);
};
