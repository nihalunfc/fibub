// #T1748 Stellar oscillations, pinned to recent papers:
//  - Giant-planet host paper, arXiv:2312.01388 (HD 112570 and HD 154391): scaling relations with nu_max,sun = 3090, Dnu_sun = 135.1 uHz, Teff_sun = 5777 K and a
//    Sharma et al. (2016) Dnu correction f. HD 154391: nu_max 94.31, Dnu 7.79, Teff 4807 gives 2.00 Msun and 8.46 Rsun (f = 1.0055 reproduces both); HD 112570: 42.80, 4.70, 4672 gives
//    1.15 Msun and 9.61 Rsun (f = 0.966). The tool's f_Dnu input reproduces both with those f (not stated in the paper; found by solving for it, and the same f fixes mass and radius together, which is the consistency check).
//  - Kepler RGB modelling paper arXiv:2307.03397 (Kepler RGB modelling), KIC 2578581: Dnu 15.95, nu_max 209.2, Teff 4957 K, modelled log g = 3.239: the nu_max and Teff scaling gives log g 3.236.
import { scaling, expected, envelopeFwhm, dnuFromNumax, SUN } from '../../src/lib/sci/asteroseismology.ts';

export default async (check, h) => {
  const hh = (hp, name, got, want, tol) => (hp && hp.near ? hp.near(name, got, want, tol) : check(`${name} (got ${got})`, Math.abs(got - want) < tol));
  const near = (a, b, tol) => Math.abs(a / b - 1) < tol;
  { const s = scaling({ numax: 94.31, dnu: 7.79, teff: 4807, fdnu: 1.0055 }); check(`asteroseismology: HD 154391 mass ${s.M.toFixed(3)} (paper 2.00) and radius ${s.R.toFixed(3)} (paper 8.46)`, near(s.M, 2.0, 0.01) && near(s.R, 8.46, 0.005)); }
  { const s = scaling({ numax: 42.8, dnu: 4.7, teff: 4672, fdnu: 0.966 }); check(`asteroseismology: HD 112570 mass ${s.M.toFixed(3)} (paper 1.15) and radius ${s.R.toFixed(3)} (paper 9.61)`, near(s.M, 1.15, 0.01) && near(s.R, 9.61, 0.005)); }
  { const s = scaling({ numax: 209.2, dnu: 15.95, teff: 4957 }); check(`asteroseismology: KIC 2578581 log g ${s.logg.toFixed(3)} (model 3.239); radius ${s.R.toFixed(2)} and mass ${s.M.toFixed(2)} are within 5 % and 9 % of the model (4.30, 1.17)`, Math.abs(s.logg - 3.239) < 0.005 && near(s.R, 4.3, 0.05) && near(s.M, 1.17, 0.09)); }
  { const e = expected(1.17, 4.3, 4957); check(`asteroseismology: modelled KIC 2578581 predicts nu_max ${e.numax.toFixed(1)} (measured 209.2) and Dnu ${e.dnu.toFixed(2)} (15.95)`, near(e.numax, 209.2, 0.01) && near(e.dnu, 15.95, 0.03)); }

  // New with /blog/discoveries/red-giant-pairs-numax-from-spectroscopic-gravity/ (A&A 710, A143, doi:10.1051/0004-6361/202659277).
  // Closed forms, not decimals, so they do not drift if a solar reference value is updated.
  { // "the two nu_max differ by less than 30 % of their mean" is a ratio of 23/17, i.e. a window of log10(23/17) dex in log g at fixed Teff.
    const lg = 2.5, dex = Math.log10(23 / 17), g = (x) => expected(Math.pow(10, x - SUN.logg), 1, 4700).numax;
    const a = g(lg), b = g(lg + dex);
    hh(h, 'asteroseismology: a log g gap of log10(23/17) dex puts two nu_max exactly 30 % of their mean apart', (b - a) / ((a + b) / 2), 0.30, 1e-12); }
  { // The envelope width 0.66 nu_max^0.88 equals 0.30 nu_max at nu_max = (0.66/0.30)^(1/0.12), so for every red giant the 30 % rule implies overlapping humps.
    const nu = Math.pow(0.66 / 0.30, 1 / 0.12);
    hh(h, 'asteroseismology: envelope FWHM is 0.30 nu_max at (0.66/0.30)^(1/0.12) uHz', envelopeFwhm(nu) / nu, 0.30, 1e-12);
    check(`asteroseismology: that crossover is 713.7 uHz, so a red giant's envelope is always wider than 30 % of nu_max`, nu > 700 && nu < 720); }
  { // Taking Delta_nu from the nu_max relation collapses the mass scaling to M ~ nu_max^(3 - 4*0.772) = nu_max^-0.088: Delta_nu has to be measured.
    const M = (nu) => scaling({ numax: nu, dnu: dnuFromNumax(nu), teff: 4700 }).M;
    hh(h, 'asteroseismology: with Delta_nu from the nu_max relation, d log M / d log nu_max = 3 - 4 x 0.772', Math.log10(M(400) / M(40)), 3 - 4 * 0.772, 1e-9); }
  { // KIC 3122188 (LAMOST log g 3.43, Teff 5620 K) is predicted above the Kepler long-cadence Nyquist frequency of about 283 uHz.
    const nu = expected(Math.pow(10, 3.43 - SUN.logg), 1, 5620).numax;
    check(`asteroseismology: KIC 3122188 nu_max ${nu.toFixed(1)} uHz is above the 283 uHz Kepler long-cadence Nyquist`, nu > 283 && Math.abs(nu - 307.4) < 0.1); }
};
