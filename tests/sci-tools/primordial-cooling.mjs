// #T2111 Primordial cooling, pinned to recent papers (headline values only):
//  - arXiv:2405.02206 (2024, PBH dark matter and high-redshift gas): Compton cooling Lambda_C = 5.41e-36 n_e (T - 2.73 (1+z)) (1+z)^4, at z = 23 about 1.795e-30 n_e (T - 65.52) erg s^-1 cm^-3
//    (the coefficient 5.41e-36 belongs to T_cmb = 2.70 K; the tool computes it from first principles for the CMB temperature you set).
//  - arXiv:2509.25325 (2025, direct-collapse black holes from decaying dark matter), Eq. 3.10: H-alpha cooling 7.5e-19 [1 + (T/1e5)^0.5]^-1 exp(-118348/T) erg cm^3 s^-1, and rho_m0 = 1.5e3 eV cm^-3.
import { lambda, ionisation, COOL_DEFAULT, meanNH } from '../../src/lib/sci/primordial-cooling.ts';

export default async (check) => {
  { const q = { ...COOL_DEFAULT, Tcmb: 2.7, z: 23 }, T = 1e5, ne = ionisation(T, q.Yp).ne, c = lambda(T, q).compton / (ne * (T - 2.7 * 24));
    check(`primordial-cooling: Compton coefficient at z = 23 is ${c.toExponential(4)} for 2.70 K (paper 1.795e-30)`, Math.abs(c / 1.795e-30 - 1) < 2e-3);
    const q2 = { ...q, Tcmb: 2.73 }, c2 = lambda(T, q2).compton / (ne * (T - 2.73 * 24));
    check(`primordial-cooling: with 2.73 K the first-principles coefficient is ${(100 * (c2 / c - 1)).toFixed(1)} % higher than the paper's fixed 5.41e-36`, c2 / c > 1.04 && c2 / c < 1.05); }
  { const T = 1e4, f = ionisation(T, COOL_DEFAULT.Yp), per = lambda(T, COOL_DEFAULT).excHI / (f.ne * f.xHI), want = 7.5e-19 / (1 + Math.sqrt(T / 1e5)) * Math.exp(-118348 / T);
    check(`primordial-cooling: H excitation coefficient at 1e4 K is ${per.toExponential(4)} (paper ${want.toExponential(4)})`, Math.abs(per / want - 1) < 1e-9); }
  { const p = COOL_DEFAULT, rho = meanNH(p) * 1.6735575e-24 * (1 + 4 * p.Yp / (4 * (1 - p.Yp))) / (p.Ob / p.Om) / 1.78266192e-33;
    check(`primordial-cooling: mean matter density today is ${rho.toFixed(0)} eV/cm^3 (paper 1.5e3)`, Math.abs(rho / 1500 - 1) < 0.01); }
};
