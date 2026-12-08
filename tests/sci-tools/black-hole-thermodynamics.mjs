// #T2215 Black hole thermodynamics, pinned to papers:
//  - Bargueño, Fernández-Silvestre and Miralles, arXiv:2407.10885 (2025): the Kerr-Newman heat capacity at fixed J, Q diverges on
//    alpha^2 + 6 alpha + 4 beta - 3 = 0 (alpha = J^2/M^4 = a*^2, beta = Q^2/M^2 = q*^2); Kerr alpha = 2 sqrt(3) - 3, Reissner-Nordström beta = 3/4.
//  - Perez-Gonzalez, arXiv:2502.04430 (2025), Eqs. 8 and 13: T = sqrt(1 - a*^2) / (4 pi G M lambda), S = 2 pi G M^2 lambda with lambda = 1 + sqrt(1 - a*^2);
//    a hole of 5.2898e14 g lives the age of the universe with the full Standard Model (this tool's massless-only alpha gives about 4.13e14 g: a known limit).
import * as B from '../../src/lib/sci/black-hole-thermodynamics.ts';

export default async (check) => {
  const flip = (fn) => { let lo = 0.02, hi = 0.97; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (fn(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
  for (const q of [0, 0.3, 0.5, 0.7]) {
    const b = q * q, alpha = -3 + Math.sqrt(9 + 3 - 4 * b), a = flip((x) => B.heatCapacity(B.MSUN, x, q));
    check(`black-hole-thermodynamics: Davies point at q* = ${q} is a* = ${a.toFixed(5)} (paper curve: ${Math.sqrt(alpha).toFixed(5)})`, Math.abs(a - Math.sqrt(alpha)) < 2e-4);
  }
  { const q = flip((x) => B.heatCapacity(B.MSUN, 0, x)); check(`black-hole-thermodynamics: Reissner-Nordström Davies point q*^2 = ${(q * q).toFixed(5)} (paper: 3/4)`, Math.abs(q * q - 0.75) < 3e-4); }
  for (const a of [0.5, 0.9, 0.9999]) {
    const k = B.kerrNewman(B.MSUN, a, 0), lam = 1 + Math.sqrt(1 - a * a), m = B.G * B.MSUN / B.C ** 2;
    const T = (B.HBAR * B.C * Math.sqrt(1 - a * a)) / (4 * Math.PI * m * lam * B.KB), S = (B.KB * 2 * Math.PI * m * m * lam) / B.LP2;
    check(`black-hole-thermodynamics: Kerr T and S at a* = ${a} match Perez-Gonzalez Eqs. 8 and 13`, Math.abs(k.T / T - 1) < 1e-9 && Math.abs(k.S / S - 1) < 1e-9);
  }
  const Mm = B.massEvaporatingIn(13.796e9 * B.YEAR, B.alphaPage(6)) * 1000;
  check(`black-hole-thermodynamics: massless-only alpha gives ${Mm.toExponential(3)} g for 13.796 Gyr (paper with the full Standard Model: 5.2898e14 g; within 25 %)`, Mm < 5.2898e14 && Mm > 0.75 * 5.2898e14);
};
