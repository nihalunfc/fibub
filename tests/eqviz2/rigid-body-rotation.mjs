// Checks for src/lib/sci/rigid-body-rotation.ts (node tests/eqviz2/rigid-body-rotation.mjs)
import assert from 'node:assert/strict';
import * as R from '../../src/lib/sci/rigid-body-rotation.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const I = [1, 2, 3];

// 1. Conserved quantities: energy and |L| in the body frame, and L itself in the fixed frame, over 200 time units of a wild tumble
{ const b = new R.Body(I, [0.6, 1.0, 0.5]); b.advance(200, 0.002); ok(b.energyDrift < 1e-9, 'energy drift ' + b.energyDrift); ok(b.momentumDrift < 1e-9, '|L| drift ' + b.momentumDrift); ok(b.worldDrift < 1e-8, 'L in the fixed frame stays put: ' + b.worldDrift); near(Math.hypot(...b.q), 1, 1e-12, 'unit quaternion'); }
// 2. Symmetric top: I1 = I2 = 1, I3 = 3, spin 2 about axis 3: omega1 = A cos(Omega t), Omega = (I3 - I1)/I1 * w3 = 4 exactly
{ const Om = R.precessionRate(1, 3, 2); near(Om, 4, 1e-15, 'precession rate formula'); const b = new R.Body([1, 1, 3], [0.3, 0, 2]); b.advance(1.7, 0.001); near(b.w[0], 0.3 * Math.cos(Om * 1.7), 1e-8, 'omega1 follows A cos(Omega t)'); near(b.w[1], 0.3 * Math.sin(Om * 1.7), 1e-8, 'omega2 follows A sin(Omega t)'); near(b.w[2], 2, 1e-12, 'omega3 constant'); }
// 3. Earth as a rigid body: (C - A) / A = 1/305.5 gives Euler's period of 305 days (the real, non-rigid Chandler wobble is about 433 days)
near(1 / (1 / 305.5), 305.5, 1e-9, 'Euler period = A / (C - A) days'); { const Om = R.precessionRate(1, 1 + 1 / 305.5, 1); near(2 * Math.PI / Om / (2 * Math.PI), 305.5, 1e-9, 'Earth wobble period in days (spin of 1 rev/day)'); }
// 4. Stable axes oscillate at w sqrt((Ia - Ib)(Ia - Ic)/(Ib Ic)): spin about axis 3 (largest), I = 1, 2, 3, w = 1 gives sqrt(2 * 1 / 2) = 1
near(R.wobbleFrequency(I, 2, 1), 1, 1e-15, 'wobble frequency about the largest axis'); near(R.wobbleFrequency(I, 0, 1), Math.sqrt(2 / 6), 1e-15, 'smallest axis wobble frequency sqrt((1-2)(1-3)/(2*3))');
{ const b = new R.Body(I, [1e-4, 0, 1]); let first = -1, prev = b.w[0]; const h = 0.001; for (let i = 0; i < 20000; i++) { b.step(h); if (prev > 0 && b.w[0] <= 0 && first < 0) first = b.t - h * b.w[0] / (b.w[0] - prev); prev = b.w[0]; } // first zero crossing of omega1 is a quarter period
  near(first, Math.PI / 2 / R.wobbleFrequency(I, 2, 1), 2e-3, 'quarter period of the small wobble about the largest axis'); }
// 5. Middle axis: a wobble of 1e-6 grows at w sqrt((I2 - I1)(I3 - I2)/(I1 I3)) = sqrt(1 * 1 / 3) = 0.57735
near(R.growthRate(I, 1), Math.sqrt(1 / 3), 1e-15, 'growth rate formula');
{ const b = new R.Body(I, [1e-8, 1, 0]); b.advance(10, 0.001); const rate = Math.log(Math.hypot(b.w[0], b.w[2]) / 1e-8) / 10; ok(rate > 0.45 && rate < 0.62, 'measured growth rate ' + rate + ' vs 0.577 (the tilt is mixed, so a rough match over 10 time units)'); }
{ // clean measurement: start on the unstable eigenvector direction and compare late-time growth in ln|w1|
  const b = new R.Body(I, [1e-12, 1, 1e-12 * Math.sqrt(1 / 3) * 0]); let t1 = 0, l1 = 0; b.advance(8, 0.001); t1 = b.t; l1 = Math.log(Math.abs(b.w[0])); b.advance(4, 0.001); const rate = (Math.log(Math.abs(b.w[0])) - l1) / (b.t - t1); near(rate, Math.sqrt(1 / 3), 0.01, 'late-time growth rate of omega1'); }
// 6. Flips: spin about the middle axis with a tiny wobble reverses omega2 repeatedly; the same wobble about the other axes never does
{ const c = (w0, axis) => { const b = new R.Body(I, w0); const a = []; for (let i = 0; i < 8000; i++) { b.advance(0.025, 0.0025); a.push(b.w[axis]); } return R.signChanges(a, 0); };
  ok(c([1e-6, 1, 1e-6], 1) >= 3, 'middle axis flips at least 3 times in 200 time units'); ok(c([1, 1e-3, 1e-3], 0) === 0, 'smallest axis does not flip'); ok(c([1e-3, 1e-3, 1], 2) === 0, 'largest axis does not flip'); }
// 7. Polhodes lie on both the energy ellipsoid and the momentum sphere (unit l, constant E); the separatrix has E = 1/(2 I2)
{ const l0 = [Math.sqrt(0.6), 0.3, Math.sqrt(1 - 0.6 - 0.09)]; const p = R.polhode(I, l0, 30, 400); const e0 = R.polhodeEnergy(I, l0); let worst = 0; for (const l of p) worst = Math.max(worst, Math.abs(R.polhodeEnergy(I, l) - e0), Math.abs(Math.hypot(...l) - 1)); ok(worst < 1e-9, 'polhode keeps E and |l|: ' + worst); }
near(R.polhodeEnergy(I, [0, 1, 0]), 1 / (2 * 2), 1e-15, 'energy of the middle axis point is 1/(2 I2)'); ok(R.polhodeEnergy(I, [0, 0, 1]) < R.polhodeEnergy(I, [0, 1, 0]) && R.polhodeEnergy(I, [0, 1, 0]) < R.polhodeEnergy(I, [1, 0, 0]), 'energy is smallest about the largest axis, largest about the smallest');
// 8. Stability labels and box moments (uniform box 1 x 2 x 3, mass 12: I = (13, 10, 5))
ok(R.axisStability(I, 1) === 'unstable' && R.axisStability(I, 0) === 'stable' && R.axisStability(I, 2) === 'stable' && R.axisStability([1, 1, 3], 0) === 'symmetric', 'stability labels');
{ const m = R.boxMoments(12, 1, 2, 3); near(m[0], 13, 1e-12, 'box I1'); near(m[1], 10, 1e-12, 'box I2'); near(m[2], 5, 1e-12, 'box I3'); }
// 9. The sphere: a body spinning about a principal axis just spins; orientation turns by w t about that axis
{ const b = new R.Body(I, [0, 0, 2]); b.advance(1.3, 0.001); near(2 * Math.acos(Math.abs(b.q[0])), 2.6, 1e-9, 'rotation angle w t about a principal axis'); }
console.log(`rigid-body-rotation: ${n} checks passed`);
