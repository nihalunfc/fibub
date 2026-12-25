// #T1605 intrinsic-curves (Curvature curves): the clothoid side, pinned to closed forms and to the spiral-arc-spiral
// bend of src/blog/discoveries/road-spiral-transition-curve-lengths-and-shift-shortcut.md.
// (The tool's drawing and turning-number checks live in tests/eqviz2/intrinsic-curves.mjs; these are the maths a
// figure script calls.)
import { traceCurve, summarise, clothoidXY, fresnelCS, clothoidLimit } from '../../src/lib/sci/intrinsic-curves.ts';

const D = 180 / Math.PI;

export default async (check, h) => {
  // Fresnel anchors: C and S at 1, and the point a clothoid spirals into, sqrt(pi)/2.
  const [c1, s1] = fresnelCS(1);
  h.rel('clothoid: C(1)', c1, 0.7798934003768228, 1e-13);
  h.rel('clothoid: S(1)', s1, 0.4382591473903548, 1e-13);
  h.rel('clothoid: the limit point is sqrt(pi)/2', clothoidLimit(1), Math.sqrt(Math.PI) / 2, 1e-14);
  // kappa = s gives theta = s^2/2 exactly, so at s = 3 the heading is 9/2 radians.
  const t3 = traceCurve((s) => s, 0, 3, 3000);
  h.near('clothoid: theta(3) = 9/2 from the integrator', t3.theta.at(-1), 4.5, 1e-11);
  const [X3, Y3] = clothoidXY(3);
  h.rel('clothoid: integrator and Fresnel series agree at s = 3 (x)', t3.x.at(-1), X3, 1e-10);
  h.rel('clothoid: integrator and Fresnel series agree at s = 3 (y)', t3.y.at(-1), Y3, 1e-10);

  // Rifai et al. (2024), E3S Web Conf. 517: 05003 (CC BY 4.0): design radius 130 m, transition length 47 m.
  const R = 130, Ls = 47, A2 = R * Ls, A = Math.sqrt(A2);
  const thS = Ls / (2 * R); // the closed form for the spiral angle
  h.near('road spiral: spiral angle is Ls/2R = 10.357313988903343 degrees', thS * D, 10.357313988903343, 1e-12);
  const [FX, FY] = clothoidXY(Ls / A);
  const xs = A * FX, ys = A * FY;
  const rk = traceCurve((s) => s / A2, 0, Ls, 4000);
  h.rel('road spiral: RK4 end point matches the series (x)', rk.x.at(-1), xs, 1e-12);
  h.rel('road spiral: RK4 end point matches the series (y)', rk.y.at(-1), ys, 1e-12);
  h.near('road spiral: heading at the end of the spiral equals Ls/2R', rk.theta.at(-1), thS, 1e-12);
  // Shift p and tangent offset k, exactly; the paper prints 0.708 and 23.475.
  const p = ys - R * (1 - Math.cos(thS)), k = xs - R * Math.sin(thS);
  h.near('road spiral: exact shift p on R = 130, Ls = 47', p, 0.7071871037531245, 1e-12);
  h.near('road spiral: exact tangent offset k on R = 130, Ls = 47', k, 23.474425835872907, 1e-10);
  // The classical shortcut p = Ls^2/24R is always HIGH, and here by 0.117 per cent.
  const pShort = (Ls * Ls) / (24 * R);
  check('road spiral: the Ls^2/24R shortcut lies above the exact shift', pShort > p);
  h.rel('road spiral: the shortcut is 0.1167607 per cent high here', (pShort / p - 1) * 100, 0.11676072079280786, 1e-8);

  // The whole bend as one curvature formula: entry spiral, arc at kappa = 1/R, mirror spiral.
  // Total turning must come back as the paper's deflection angle, and the tightest radius as exactly R.
  for (const [beta, want] of [[43.583, 43.583], [59.259, 59.259]]) {
    const Lc = ((beta - 2 * thS * D) / 360) * 2 * Math.PI * R, Le = Lc + 2 * Ls;
    const tr = traceCurve((s) => (s < Ls ? s / A2 : s < Ls + Lc ? 1 / R : (Le - s) / A2), 0, Le, 4000);
    const sm = summarise(tr);
    h.near(`road bend ${want} deg: total turning returns the deflection angle`, sm.turning * D, want, 2e-4);
    h.rel(`road bend ${want} deg: tightest radius is the design radius`, 1 / sm.maxAbsKappa, R, 1e-12);
    h.near(`road bend ${want} deg: length is Lc + 2 Ls`, sm.length, Le, 1e-6);
  }
};
