// Spinning bodies (src/lib/sci/rigid-body-rotation.ts): Euler's equations for a torque-free rigid body.
// Reference values are closed forms, not decimals: for I = (1, 2, 3) the middle-axis growth rate at unit spin is
// exactly sqrt((2-1)(3-2)/(1*3)) = 1/sqrt 3; for a symmetric top I = (1, 1, 2) at unit spin the body-frame
// precession rate is exactly (I3 - I1)/I1 = 1 and the wobble frequency about the symmetry axis is the same 1;
// a uniform box of edges (a, b, c) has the exact triangle slack I1 + I2 - I3 = m c^2 / 6, zero for a flat plate.
// Any rigid body obeys I1 + I2 >= I3 about its principal axes, because I1 + I2 - I3 = 2 integral z^2 dm.
// Published values: Setati, Botha and Roux (2022), MATEC Web of Conferences 370: 05001,
// doi:10.1051/matecconf/202237005001 (CC BY 4.0), a bifilar-pendulum measurement of a 12.56 kg hexacopter.
// Added with /blog/discoveries/hexacopter-moments-of-inertia-break-a-rigid-body-rule/.
import * as R from '../../src/lib/sci/rigid-body-rotation.ts';

export default async (check, h) => {
  // ---- closed forms
  h.rel('rigid-body: middle-axis growth rate for I = (1, 2, 3) is 1/sqrt 3', R.growthRate([1, 2, 3], 1), 1 / Math.sqrt(3), 1e-14);
  h.rel('rigid-body: growth rate is proportional to the spin', R.growthRate([1, 2, 3], 7), 7 / Math.sqrt(3), 1e-14);
  h.near('rigid-body: a symmetric top has no middle-axis instability', R.growthRate([1, 1, 2], 1), 0, 1e-300);
  h.rel('rigid-body: symmetric top I = (1, 1, 2), precession rate is exactly 1', R.precessionRate(1, 2, 1), 1, 1e-15);
  h.rel('rigid-body: the same top wobbles about its symmetry axis at exactly 1', R.wobbleFrequency([1, 1, 2], 2, 1), 1, 1e-14);
  h.rel('rigid-body: wobble about the smallest axis of (1, 2, 3) is sqrt(1/3)', R.wobbleFrequency([1, 2, 3], 0, 1), Math.sqrt(((1 - 2) * (1 - 3)) / (2 * 3)), 1e-14);
  check('rigid-body: axisStability names the middle axis unstable and the others stable',
    R.axisStability([1, 2, 3], 1) === 'unstable' && R.axisStability([1, 2, 3], 0) === 'stable' && R.axisStability([1, 2, 3], 2) === 'stable' && R.axisStability([1, 1, 2], 2) === 'symmetric');

  // ---- the triangle rule I1 + I2 >= I3, exactly, for a uniform box: I1 + I2 - I3 = m c^2 / 6 with edges (a, b, c)
  const m = 3, a = 1.3, b = 0.7, c = 0.4, B = R.boxMoments(m, a, b, c);
  h.rel('rigid-body: a uniform box has I1 + I2 - I3 = m c^2 / 6', B[0] + B[1] - B[2], (m * c * c) / 6, 1e-14);
  check('rigid-body: every pair of box moments obeys the triangle rule', B[0] + B[1] >= B[2] && B[1] + B[2] >= B[0] && B[0] + B[2] >= B[1]);
  // A flat plate (c = 0) is the equality case.
  const P = R.boxMoments(m, a, b, 0);
  h.near('rigid-body: a flat plate is the equality case, I3 = I1 + I2', P[0] + P[1] - P[2], 0, 1e-15);

  // ---- the hexacopter triple, recomputed from the paper's own periods: I = m D^2 (T / Tcal)^2 / 4
  const M = 12.56, mean = (v) => v.reduce((x, y) => x + y, 0) / v.length;
  const bif = (D, T, Tc) => (M * D * D * (mean(T) / mean(Tc)) ** 2) / 4;
  const Ix = bif(0.31, [2.209, 1.97, 1.96], [2.88, 2.88, 2.88]);
  const Iy = bif(0.39, [2.049, 1.93, 1.9], [2.858, 2.857, 2.848]);
  const Iz = bif(0.30, [3.868, 3.7025, 3.81], [2.43, 2.41, 2.417]);
  h.near('rigid-body: hexacopter roll moment reproduces the published 0.15 kg m2', Ix, 0.1523, 5e-4);
  h.near('rigid-body: hexacopter pitch moment reproduces the published 0.22 kg m2', Iy, 0.2251, 5e-4);
  h.near('rigid-body: hexacopter yaw moment reproduces the published 0.70 kg m2', Iz, 0.6950, 5e-4);
  // The period-ratio form must equal the paper's own bifilar formula once g comes from the calibration swing,
  // because g = 4 pi^2 h / Tcal^2 cancels the rope length h exactly.
  const gCal = (hRope, Tc) => (4 * Math.PI * Math.PI * hRope) / mean(Tc) ** 2;
  const full = (hRope, D, T, Tc) => (M * gCal(hRope, Tc) * D * D * mean(T) ** 2) / (16 * Math.PI * Math.PI * hRope);
  h.rel('rigid-body: the bifilar formula with the calibrated g equals the period-ratio form (rope length cancels)',
    full(1.95, 0.31, [2.209, 1.97, 1.96], [2.88, 2.88, 2.88]), Ix, 1e-13);
  h.rel('rigid-body: and it is the same at a different rope length, as the cancellation requires',
    full(1.45, 0.30, [3.868, 3.7025, 3.81], [2.43, 2.41, 2.417]), Iz, 1e-13);
  // The published triple breaks the triangle rule by 1.8412.
  h.rel('rigid-body: the published hexacopter yaw moment is 1.8412 times roll + pitch', Iz / (Ix + Iy), 1.8412, 2e-4);
  check('rigid-body: the published hexacopter triple is not a possible rigid body', !(Ix + Iy >= Iz));
  check('rigid-body: pitch is the unstable middle axis of the published triple', R.axisStability([Ix, Iy, Iz], 1) === 'unstable');

  // ---- the integrator keeps what Euler's equations conserve, over the article's 24 s tumble
  const body = new R.Body([Ix, Iy, Iz], [0.01, 1, 0.004]);
  let flip = null;
  for (let i = 1; i <= 1200; i++) { const was = body.w[1]; body.advance(0.02, 0.002); if (flip === null && body.w[1] < 0 && was >= 0) flip = body.t; }
  check(`rigid-body: 24 s of free rotation keeps E, |L| and L in the room (drifts ${body.energyDrift.toExponential(1)}, ${body.momentumDrift.toExponential(1)}, ${body.worldDrift.toExponential(1)})`,
    body.energyDrift < 1e-12 && body.momentumDrift < 1e-12 && body.worldDrift < 1e-11);
  h.near('rigid-body: the hexacopter pitch rate first reverses at 10.5 s', flip, 10.5, 0.06);
  h.near('rigid-body: the wobble doubles every 1.2197 s at 1 rad/s', Math.LN2 / R.growthRate([Ix, Iy, Iz], 1), 1.2197, 2e-3);
  // Reading the yaw moment at its largest possible value (a flat craft) makes the tumble slower, not faster.
  check('rigid-body: a flat craft tumbles more slowly than the published triple says',
    R.growthRate([Ix, Iy, Ix + Iy], 1) < R.growthRate([Ix, Iy, Iz], 1));
};
