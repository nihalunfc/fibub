// #T2218 Fluid instabilities, pinned to recent papers:
//  - Walters (2026), arXiv:2611.40258, "The Quad-Precision Critical Triplet of the Orr-Sommerfeld Operator", Sec. 5: plane Poiseuille
//    Re_c = 5772.2218162, alpha_c = 1.0205474, c_r = 0.2640003 (Re on the centreline speed and half-height).
//  - Willis and Burin (2025), arXiv:2503.15232: Taylor vortices start at Re_i of about 239, 118 and 95 for eta = 0.97, 0.874 and 0.8 with
//    the outer cylinder at rest (Re_i = R_i Omega_i d / nu).
import * as F from '../../src/lib/sci/fluid-instabilities.ts';

export default async (check) => {
  const c = F.osCritical();
  check(`fluid-instabilities: Re_c = ${c.Re.toFixed(4)} (paper 5772.2218)`, Math.abs(c.Re - 5772.2218162) < 1e-3);
  check(`fluid-instabilities: alpha_c = ${c.alpha.toFixed(6)} (paper 1.020547)`, Math.abs(c.alpha - 1.0205474) < 2e-6);
  check(`fluid-instabilities: c_r at the critical point = ${c.c.toFixed(6)} (paper 0.264000)`, Math.abs(c.c - 0.2640003) < 2e-6);
  for (const [eta, re] of [[0.97, 239], [0.874, 118], [0.8, 95]]) { const t = F.tcCritical(eta, 0); check(`fluid-instabilities: Taylor-Couette eta = ${eta}: Re_c = ${t.Re.toFixed(2)} (paper about ${re})`, Math.abs(t.Re - re) < 1); }
};
