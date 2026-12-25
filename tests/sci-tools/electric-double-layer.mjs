// #T2214 Electric double layer, pinned to papers:
//  - Herrero and Joly, Poisson-Boltzmann formulary, 3rd edition, arXiv:2105.00720v3 (2024): for a 1:1 salt in water at room temperature
//    lambda_D ~ 0.3 nm / sqrt(c), Bjerrum length ~ 0.7 nm, Gouy-Chapman length ~ 36 nm / (Sigma in mC/m^2), the nonlinear regime starts at
//    |Sigma| ~ 120 mC/m^2 sqrt(c), and C = (eps/lambda_D) sqrt(1 + chi^2) with chi = sinh(e psi / 2kT).
//  - Casarella, Gourdin-Bertin and Chassagne (2025), Entropy 27, 336: at kappa a = 0.23 the mobility is the Hückel value, mu_b = 2/3 Psi = 0.0068 for Psi = 0.01 (dimensionless units).
import * as L from '../../src/lib/sci/electric-double-layer.ts';

export default async (check) => {
  const T = 298.15, er = 78.54, ions = L.salt(1, 1, 0.1), lD = L.debyeLength(ions, T, er), lB = L.bjerrum(T, er);
  check(`electric-double-layer: Debye length x sqrt(c) = ${(lD * 1e9 * Math.sqrt(0.1)).toFixed(3)} nm (paper: about 0.3 nm)`, Math.abs(lD * 1e9 * Math.sqrt(0.1) - 0.3) < 0.01);
  check(`electric-double-layer: Bjerrum length ${(lB * 1e9).toFixed(3)} nm (paper: about 0.7 nm)`, Math.abs(lB * 1e9 - 0.7) < 0.02);
  const psi = (2 * Math.asinh(1) * L.KB * T) / L.E, sig = L.grahame(ions, T, er, psi), lGC = L.E / (2 * Math.PI * lB * sig);
  check(`electric-double-layer: Gouy-Chapman length x Sigma = ${(lGC * 1e9 * sig * 1e3).toFixed(1)} nm mC/m^2 (paper: about 36)`, Math.abs(lGC * 1e9 * sig * 1e3 - 36) < 1);
  check(`electric-double-layer: Grahame gives chi = 1 where lambda_D = l_GC, at Sigma = ${(sig * 1e3 / Math.sqrt(0.1)).toFixed(0)} mC/m^2 sqrt(c) (paper: about 120)`, Math.abs(lGC / lD - 1) < 1e-9 && Math.abs(sig * 1e3 / Math.sqrt(0.1) - 120) < 5);
  check('electric-double-layer: C = (eps/lambda_D) sqrt(1 + chi^2) (paper formula)', Math.abs(L.diffuseCap(ions, T, er, psi) / ((L.EPS0 * er / lD) * Math.SQRT2) - 1) < 1e-8);
  const mub = (2 / 3) * 0.01 * L.henryF(0.23);
  check(`electric-double-layer: Henry mobility at kappa a = 0.23 is mu_b = ${mub.toFixed(5)} for Psi = 0.01 (paper: 0.0068)`, Math.abs(mub - 0.0068) < 0.0002);
};
