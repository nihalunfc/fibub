// Paper checks for sersic-fitter: Bautista et al. (2023, ApJS, arXiv:2307.07141) Eq. 2 and 4: mean surface brightness within re is
// <mu> = m + 2.5 log10(2 pi q re^2) and, for n = 1, <mu> = mu_0 + 1.124; the central brightness is mu_0 = <mu> + 2.5 log10[n Gamma(2n) / b^(2n)].
// Thao et al. and others fit n between 0.2 and 8 (HFF UDGs, arXiv:2310.20530): b_n must be right down to n = 0.2 (scipy gammaincinv: 0.145078).
import * as S from '../../src/lib/sci/sersic-fitter.ts';
import { logGamma } from '../../src/lib/sci/stats.ts';
export default async (check) => {
  const Ie = 3, re = 5, q = 0.6;
  for (const n of [1, 2.5, 4]) {
    const L = S.sersicFlux(Ie, re, n, q), b = S.bn(n), m = -2.5 * Math.log10(L), mean = m + 2.5 * Math.log10(2 * Math.PI * q * re * re), mu0 = -2.5 * Math.log10(Ie * Math.exp(b));
    check(`sersic-fitter: <mu> equals minus 2.5 log of the mean brightness inside re (n = ${n})`, Math.abs(mean + 2.5 * Math.log10(L / 2 / (Math.PI * q * re * re))) < 1e-9);
    check(`sersic-fitter: mu_0 = <mu> + 2.5 log10[n Gamma(2n) / b^2n] (n = ${n})`, Math.abs(mu0 - (mean + 2.5 * Math.log10((n * Math.exp(logGamma(2 * n))) / b ** (2 * n)))) < 1e-9);
  }
  check('sersic-fitter: n = 1 gives <mu> = mu_0 + 1.124', Math.abs(2.5 * Math.log10(S.bn(1) ** 2) - 1.1244) < 5e-4);
  check('sersic-fitter: b_n at n = 0.2 matches scipy', Math.abs(S.bn(0.2) - 0.14507814164343544) < 1e-9);
};
