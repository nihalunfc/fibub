// #T2112 Stellar ionisation, pinned to recent papers (headline values only):
//  - Shaikhislamov et al. (2025), A&A 696, A211, doi 10.1051/0004-6361/202453309 (Open Access), KELT-9 b upper atmosphere: near 1e-6 bar the gas is "close to Saha equilibrium" with T about 7000 K, n_e about 0.3 n_a, n_a about 1e12 cm^-3.
//  - Gandhi et al. (2023), arXiv:2305.17228, six ultra-hot Jupiters: neutral Na depleted by almost three orders of magnitude, Ca and Ti by about 1 to 2, at 3000 K and 0.1 mbar; Fe and Mg barely ionised below about 3500 K.
import { sahaRatio, stages, solvePe } from '../../src/lib/sci/stellar-ionisation.ts';

export default async (check) => {
  { const k = 1.380649e-16; let lo = 5000, hi = 9000; for (let i = 0; i < 80; i++) { const T = (lo + hi) / 2; if (sahaRatio('H', 0, T, 0.3e12 * k * T) > 0.3) hi = T; else lo = T; }
    check(`stellar-ionisation: pure-hydrogen Saha gives n_e = 0.3 n_HI at ${((lo + hi) / 2).toFixed(0)} K for n_HI = 1e12 cm^-3 (paper: about 7000 K)`, Math.abs((lo + hi) / 2 / 7000 - 1) < 0.06); }
  { const T = 3000, Pe = solvePe(T, 100), na = stages('Na', T, Pe)[0], ca = stages('Ca', T, Pe)[0], fe = stages('Fe', T, Pe)[0];
    check(`stellar-ionisation: at 3000 K and 0.1 mbar neutral Na is down by ${(-Math.log10(na)).toFixed(1)} dex (paper: almost 3) and Ca by ${(-Math.log10(ca)).toFixed(1)} dex (paper: 1 to 2)`, -Math.log10(na) > 2.3 && -Math.log10(na) < 3.2 && -Math.log10(ca) > 1 && -Math.log10(ca) < 2);
    check(`stellar-ionisation: iron is ${(100 * fe).toFixed(0)} % neutral at 3000 K (paper: little ionisation below about 3500 K)`, fe > 0.9); }
  // Pinned by the 2026-12-10 article on the Sun's silver (Caliskan et al. 2026, A&A 711, A155): at the tool's own Sun preset
  // (5770 K, log Pe = 1.3) iron and magnesium are mostly ionised, the same regime as silver (7.58 eV).
  { const Pe = 10 ** 1.3, fe = stages('Fe', 5770, Pe)[0], mg = stages('Mg', 5770, Pe)[0];
    check(`stellar-ionisation: Sun preset leaves Fe ${(100 * fe).toFixed(2)} % and Mg ${(100 * mg).toFixed(2)} % neutral (article: 5.9 % and 2.9 %)`, Math.abs(fe - 0.0588) < 0.0005 && Math.abs(mg - 0.0286) < 0.0005);
    check(`stellar-ionisation: 5770 K at P_g = 1e5 dyn/cm2 solves to P_e = ${solvePe(5770, 1e5).toFixed(2)} dyn/cm2 (article: 15.7)`, Math.abs(solvePe(5770, 1e5) - 15.73) < 0.05); }
};
