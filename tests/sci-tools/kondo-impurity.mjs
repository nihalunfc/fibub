// #T2114 Kondo impurity. Haldane's exponent at the symmetric point, exp(-pi U / (8 Gamma)), as written in Yoshii and Oto (2026), arXiv:2602.23807
// Eq. 23 (T_K ~ sqrt(Gamma U) exp(-pi U / 8 Gamma)); their Schrieffer-Wolff J = 2|V|^2 (1/|eps_d| + 1/(eps_d + U)) (Eq. 21) equals the tool's rho J;
// their statement that U = 0.3 eV moves T_K from the mK regime (Gamma = 10 meV) to tens of kelvin (Gamma = 30 meV). Lau and Coleman (2025),
// arXiv:2508.17066 quote T_K = 0.86 for U = 30, Delta = 7.5, D = 20 at the symmetric point; the tool's alternative-prefactor Haldane value is 0.88.
import { haldaneTK, rhoJ } from '../../src/lib/sci/kondo-impurity.ts';

export default async (check) => {
  const KperMeV = 11.6045;
  const a = haldaneTK(-150, 300, 10), b = haldaneTK(-150, 300, 30);
  check('kondo: U = 300 meV, Gamma = 10 meV gives T_K of a few mK', a.haldane * KperMeV < 0.05 && a.haldane * KperMeV > 0.001);
  check('kondo: U = 300 meV, Gamma = 30 meV gives T_K of order ten kelvin', b.haldane * KperMeV > 10 && b.haldane * KperMeV < 30);
  check('kondo: exponent is -pi U / (8 Gamma)', Math.abs(b.exponent + Math.PI * 300 / (8 * 30)) < 1e-12);
  const V2rho = 30 / Math.PI, J = 2 * V2rho * (1 / 150 + 1 / 150);
  check('kondo: rho J equals 2 rho |V|^2 (1/|eps_d| + 1/(eps_d+U))', Math.abs(rhoJ(-150, 300, 30) - J) < 1e-12);
  check('kondo: U = 30, Delta = 7.5, D = 20 gives T_K = 0.88 with the 0.2 sqrt(2 Gamma U) prefactor (paper: 0.86)', Math.abs(haldaneTK(-15, 30, 7.5).alt - 0.86) < 0.03);
};
