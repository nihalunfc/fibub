// #T1671 Continuation solver, pinned to closed forms of the anti-tumour immune model of Pagalay, Juhari and Hustani
// (2024), ITM Web of Conferences 58: 01008, doi:10.1051/itmconf/20245801008 (CC BY 4.0):
//   x' = -x + y z/(1+z),  y' = alpha x - beta y + gamma,  z' = delta z - z y,  alpha = 0.3, beta = 0.6, delta = 10.
// Closed forms, never printed decimals:
//   E0 = (0, gamma/beta, 0) with eigenvalues -1, -beta and delta - gamma/beta = delta (1 - 1/R0), R0 = delta beta/gamma;
//   E1 = ((beta delta - gamma)/alpha, delta, x/(delta - x)), characteristic polynomial lam^3 + a1 lam^2 + a2 lam + a3
//   with a1 = 1 + beta, a2 = beta - alpha z/(1+z), a3 = alpha delta z/(1+z)^2;
//   Hopf where a1 a2 - a3 = 0 (the paper's gamma1* = 3.88 and gamma2* = 4.64) and there omega^2 = a3/a1;
//   the endemic and tumour-free branches cross at gamma = beta delta exactly.
import * as C from '../../src/lib/sci/continuation-solver.ts';

export default async (check, h) => {
  const A = 0.3, B = 0.6, D = 10;
  const sys = C.parseSystem("x' = -x + y*z/(1+z)\ny' = a*x - b*y + g\nz' = d*z - z*y", `a = ${A}, b = ${B}, d = ${D}, g = 4`);
  const P = (g) => [A, B, D, g];
  const E1 = (g) => { const x = (B * D - g) / A; return [x, D, x / (D - x)]; };
  const co = (g) => { const z = E1(g)[2]; return { a1: 1 + B, a2: B - (A * z) / (1 + z), a3: (A * D * z) / (1 + z) ** 2 }; };
  const d2 = (g) => { const c = co(g); return c.a1 * c.a2 - c.a3; };

  // E0: the three eigenvalues in closed form, and the R0 identity
  let e0ok = true, r0ok = true;
  for (const g of [2, 3.5, 4, 5, 6.2]) {
    const ev = C.eigenvalues(C.fx(sys, [0, g / B, 0], P(g))).map((v) => v.re).sort((p, q) => p - q);
    const want = [-1, -B, D - g / B].sort((p, q) => p - q);
    if (ev.some((v, i) => Math.abs(v - want[i]) > 1e-9)) e0ok = false;
    if (Math.abs((D - g / B) - D * (1 - g / (D * B))) > 1e-12) r0ok = false;
  }
  check('continuation-solver: anti-tumour E0 eigenvalues are exactly -1, -beta and delta - gamma/beta for all five of the paper conditions', e0ok);
  check('continuation-solver: delta - gamma/beta equals delta (1 - 1/R0) with R0 = delta beta / gamma, so the R0 test and the eigenvalue test are one statement', r0ok);

  // the endemic equilibrium really is an equilibrium, and Newton keeps it
  const q = C.newtonEquilibrium(sys, E1(4), P(4));
  check('continuation-solver: Newton holds the endemic equilibrium of the anti-tumour model at gamma = 4', q.ok);
  h.near('continuation-solver: endemic y equals delta exactly', q.x[1], D, 1e-9);
  h.rel('continuation-solver: endemic x equals (beta delta - gamma)/alpha', q.x[0], (B * D - 4) / A, 1e-9);

  // the two Hopf points are the roots of a1 a2 - a3 = 0
  const bis = (lo, hi) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (d2(lo) * d2(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };
  const g1 = bis(3.5, 4), g2 = bis(4, 5);
  const br = C.continueEquilibria(sys, q.x, P(4), { index: 3, pmin: 2.5, pmax: 6.5, maxPts: 4000 });
  const H = br.specials.filter((s) => s.type === 'H').sort((p, r) => p.p - r.p);
  const BP = br.specials.filter((s) => s.type === 'BP');
  check(`continuation-solver: the anti-tumour endemic branch has exactly two Hopf points and one branch point (found ${H.length} and ${BP.length})`, H.length === 2 && BP.length === 1);
  if (H.length === 2) {
    h.rel('continuation-solver: first Hopf point is the lower root of a1 a2 - a3 = 0 (paper gamma1* = 3.88)', H[0].p, g1, 1e-6);
    h.rel('continuation-solver: second Hopf point is the upper root of a1 a2 - a3 = 0 (paper gamma2* = 4.64)', H[1].p, g2, 1e-6);
    h.rel('continuation-solver: omega^2 = a3/a1 at the first Hopf point', H[0].omega ** 2, co(H[0].p).a3 / co(H[0].p).a1, 1e-6);
    h.rel('continuation-solver: omega^2 = a3/a1 at the second Hopf point', H[1].omega ** 2, co(H[1].p).a3 / co(H[1].p).a1, 1e-6);
    check(`continuation-solver: both anti-tumour Hopf points are supercritical, first Lyapunov coefficients ${H.map((s) => s.l1.toExponential(2)).join(' and ')}`, H.every((s) => s.l1 < 0));
  }
  if (BP.length === 1) h.rel('continuation-solver: the endemic and tumour-free branches cross at gamma = beta delta exactly', BP[0].p, B * D, 1e-7);

  // outside (beta - alpha) delta < gamma < beta delta the endemic point leaves the positive octant
  check('continuation-solver: the endemic equilibrium has a negative component for gamma = 2 and gamma = 6.2, and all-positive components for gamma = 3.5, 4 and 5',
    [2, 6.2].every((g) => E1(g).some((v) => v < 0)) && [3.5, 4, 5].every((g) => E1(g).every((v) => v > 0)));
  h.near('continuation-solver: the lower edge of that window is (beta - alpha) delta', (B - A) * D, 3, 1e-12);
};
