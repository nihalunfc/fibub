// Redshift calculator. Pinned to Carniani et al. (2025, A&A 696, A87, doi:10.1051/0004-6361/202452451): [O III] 88 µm
// (rest 3393.006244 GHz) seen at 223.524 GHz gives z = 14.1796, and with H0 = 70, Ωm = 0.3 one arcsecond at z = 14 is
// 3.268 kpc (our flat, radiation-free sum gives 3.270, within the rounding of the paper's own cosmology code).
import { zFromFreq, zFromLambda, velocity } from '../../src/lib/sci/redshift.ts';
import { cosmology, omegaR, sizeFromArcsec, redshiftFrom } from '../../src/lib/sci/cosmo.ts';

export default async (check) => {
  check('redshift: [O III] 88 µm at 223.524 GHz is z = 14.1796', Math.abs(zFromFreq(223.524, 3393.006244) - 14.1796) < 0.0001);
  check('redshift: 3.268 kpc per arcsec at z = 14 (H0 70, Ωm 0.3)', Math.abs(cosmology({ H0: 70, Om: 0.3, OL: 0.7, Or: 0 }, 14).kpcPerArcsec - 3.268) < 0.005);
  check('redshift: radio velocity of z = 14.1796 is c(1 − 1/15.1796)', Math.abs(velocity(14.1796, 'radio') - 299792.458 * (1 - 1 / 15.1796)) < 1e-6);
  // Onorato et al. (2026, ApJL 1011, L59, doi:10.3847/2041-8213/aeb11f): the quasar pair's 0.98 arcsec at z = 6.08 is about
  // 5.56 kpc; with H0 = 70, Ωm = 0.3, radiation included (the Cosmology calculator's default) we get 5.555 kpc, 899 Myr after the Big Bang.
  { const Or = omegaR(70), r = cosmology({ H0: 70, Om: 0.3, OL: 0.7 - Or, Or }, 6.08); check('redshift: quasar pair 0.98 arcsec at z = 6.08 is 5.56 kpc, 899 Myr', Math.abs(sizeFromArcsec(0.98, r.da) - 5.555) < 0.002 && Math.abs(r.ageZ - 0.899) < 0.001); }
  check('redshift: 6.0781 and 6.0785 differ by 16.9 km/s', Math.abs(velocity(7.0785 / 7.0781 - 1, 'relativistic') - 16.94) < 0.01);
  // Vanzella et al. (2023, A&A 678, A173, doi:10.1051/0004-6361/202346981): LAP1 at z = 6.639 with m_UV > 35.6 has M_UV > -11.2.
  // H0 = 70, Om = 0.3, radiation included: distance modulus 49.061 and M = 35.6 - DM + 2.5 log(1 + z) = -11.25.
  { const Or = omegaR(70), r = cosmology({ H0: 70, Om: 0.3, OL: 0.7 - Or, Or }, 6.639); check('redshift: LAP1 at z = 6.639, DM 49.061, m 35.6 is M = -11.25', Math.abs(r.distMod - 49.061) < 0.001 && Math.abs(35.6 - r.distMod + 2.5 * Math.log10(7.639) + 11.25) < 0.005); }
  // Newman et al. (2026, ApJ 1006, 178, doi:10.3847/1538-4357/ae8090): Fornax A (NGC 1316) at 19.95 Mpc is mu = 31.50; with
  // M_B = -19.152 and 5 a_B = 3.536 the intercept gives H0 = 75.3 (5 log H0 = M_B + 25 + 5 a_B).
  { const c = { H0: 75.3, Om: 0.3, OL: 0.7, Or: 0 }, r = cosmology(c, redshiftFrom(c, 'dl', 19.95)); check('redshift: Fornax A 19.95 Mpc is mu = 31.500', Math.abs(r.distMod - 31.5) < 0.001); }
  check('redshift: M_B -19.152 and 5a_B 3.536 give H0 = 75.30', Math.abs(10 ** ((-19.152 + 25 + 3.536) / 5) - 75.30) < 0.01);
  // Kessler et al. (2025, ApJ 993, 116, doi:10.3847/1538-4357/ae07c9): Roman WIDE tier targets z = 0.9 in the paper's flat
  // Om = 0.315, H0 = 70: rest-frame B (438 nm) is seen at 832.2 nm, and the distance modulus is 43.80.
  check('redshift: rest 438 nm seen at 832.2 nm is z = 0.900', Math.abs(zFromLambda(832.2, 438) - 0.9) < 1e-9);
  check('redshift: flat Om 0.315, H0 70 gives mu = 43.80 at z = 0.9', Math.abs(cosmology({ H0: 70, Om: 0.315, OL: 0.685, Or: 0 }, 0.9).distMod - 43.80) < 0.005);
};
