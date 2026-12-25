// Checks for src/lib/sci/rotations-3d.ts (node tests/eqviz2/rotations-3d.mjs)
import assert from 'node:assert/strict';
import * as R from '../../src/lib/sci/rotations-3d.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const vnear = (a, b, tol, m) => a.forEach((x, i) => near(x, b[i], tol, `${m}[${i}]`));
let seed = 11; const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

// 1. Known rotation: 90 degrees about z takes x to y; 120 degrees about (1,1,1) cycles x -> y -> z -> x
{
  const q = R.axisAngleToQ([0, 0, 1], Math.PI / 2); vnear(R.qRotate(q, [1, 0, 0]), [0, 1, 0], 1e-12, 'x to y');
  const c = R.axisAngleToQ([1, 1, 1], (2 * Math.PI) / 3); vnear(R.qRotate(c, [1, 0, 0]), [0, 1, 0], 1e-12, 'x to y (cube diagonal)'); vnear(R.qRotate(c, [0, 1, 0]), [0, 0, 1], 1e-12, 'y to z');
  vnear(c, [0.5, 0.5, 0.5, 0.5], 1e-12, 'quaternion of the 120 degree turn is (1+i+j+k)/2');
}
// 2. Matrix, quaternion and axis-angle agree and round-trip; every matrix is a proper rotation (det 1, orthogonal)
for (let i = 0; i < 300; i++) {
  const q = R.qUnit([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), m = R.qToM(q);
  near(R.mDet(m), 1, 1e-12, 'det'); ok(R.mDiff(R.mMul(m, R.mT(m)), R.mI()) < 1e-12, 'orthogonal');
  const q2 = R.mToQ(m); ok(Math.abs(R.qDot(q, q2)) > 1 - 1e-12, 'matrix to quaternion');
  const aa = R.qToAxisAngle(q), q3 = R.axisAngleToQ(aa.axis, aa.angle); ok(Math.abs(R.qDot(q, q3)) > 1 - 1e-12, 'axis-angle round trip');
}
// 3. All 12 orders, intrinsic and extrinsic: Euler angles -> matrix -> Euler angles -> matrix gives the same rotation (away from gimbal lock)
for (const o of R.ORDERS) for (const ext of [false, true]) for (let i = 0; i < 100; i++) {
  const a = [(rnd() * 2 - 1) * 3, (rnd() * 2 - 1) * 1.4, (rnd() * 2 - 1) * 3]; if (R.isProper(o)) a[1] = 0.1 + rnd() * 2.9;
  const m = R.eulerToM(o, a, ext), e = R.mToEuler(m, o, ext); ok(!e.locked && R.mDiff(m, R.eulerToM(o, e.a, ext)) < 1e-9, `${o} ${ext}`);
}
// 4. Intrinsic XYZ equals extrinsic ZYX with the angles reversed; the textbook XYZ matrix entries hold
{
  const a = [0.3, -0.5, 1.1]; ok(R.mDiff(R.eulerToM('XYZ', a, false), R.eulerToM('ZYX', [a[2], a[1], a[0]], true)) < 1e-12, 'intrinsic XYZ = extrinsic ZYX reversed');
  const m = R.eulerToM('XYZ', a); near(m[2], Math.sin(a[1]), 1e-12, 'R[0][2] = sin(b)'); near(m[0], Math.cos(a[1]) * Math.cos(a[2]), 1e-12, 'R[0][0] = cos b cos c');
  const z = R.eulerToM('ZXZ', [0.4, 0.9, -0.7]); near(z[8], Math.cos(0.9), 1e-12, 'ZXZ: R[2][2] = cos(b)');
}
// 5. Gimbal lock: at pitch 90 degrees, only a1 + a3 matters (XYZ), the Jacobian loses a direction, and the converter reports it
{
  ok(R.lockDemo('XYZ', 0.2, 0.9) < 1e-12, 'XYZ: two different pairs of outer angles give the same rotation at 90 degrees');
  ok(R.lockDemo('ZXZ', 0.2, 0.9) < 1e-12, 'ZXZ locks at 0 degrees');
  ok(R.lockMeasure('XYZ', [0.3, 0.2, 0.8]) > 0.5 && R.lockMeasure('XYZ', [0.3, Math.PI / 2, 0.8]) < 1e-5, 'smallest singular value drops from about 1 to 0');
  const e = R.mToEuler(R.eulerToM('XYZ', [0.3, Math.PI / 2, 0.8]), 'XYZ'); ok(e.locked, 'locked flagged');
  ok(R.mDiff(R.eulerToM('XYZ', e.a), R.eulerToM('XYZ', [0.3, Math.PI / 2, 0.8])) < 1e-9, 'a rotation is still recovered at the lock');
  near(R.lockMeasure('XYZ', [0, 0, 0]), Math.SQRT2 * 1, 1e-4, 'all three directions work at 0 (each turn moves the matrix by sqrt 2)');
}
// 6. Composition is not commutative: 90 about x then 90 about y differs from the other order; same-axis turns commute
{
  const A = R.mAxis(0, Math.PI / 2), B = R.mAxis(1, Math.PI / 2);
  ok(R.mDiff(R.mMul(A, B), R.mMul(B, A)) > 0.5, 'x then y is not y then x'); ok(R.mDiff(R.mMul(R.mAxis(2, 0.4), R.mAxis(2, 1.3)), R.mMul(R.mAxis(2, 1.3), R.mAxis(2, 0.4))) < 1e-14, 'same axis commutes');
  const q = R.qMul(R.qAxis(0, Math.PI / 2), R.qAxis(1, Math.PI / 2)); ok(R.mDiff(R.qToM(q), R.mMul(A, B)) < 1e-12, 'quaternion product = matrix product');
}
// 7. Double cover: q and -q are the same rotation; a 360 degree turn is -1 and 720 degrees is +1
{
  const q = R.qUnit([0.3, 0.5, -0.2, 0.7]); ok(R.mDiff(R.qToM(q), R.qToM(R.qNeg(q))) < 1e-15, 'q and -q give the same matrix');
  vnear(R.qAxis(2, 2 * Math.PI), [-1, 0, 0, 0], 1e-12, '360 degrees is -1'); vnear(R.qAxis(2, 4 * Math.PI), [1, 0, 0, 0], 1e-12, '720 degrees is +1');
}
// 8. SLERP: constant speed along the shortest arc; halfway between 0 and 90 about z is 45; naive Euler interpolation does not have constant speed; short way flips sign
{
  const a = R.QI, b = R.axisAngleToQ([0, 0, 1], Math.PI / 2); vnear(R.qToAxisAngle(R.slerp(a, b, 0.5)).axis, [0, 0, 1], 1e-12, 'axis'); near(R.qToAxisAngle(R.slerp(a, b, 0.5)).angle, Math.PI / 4, 1e-12, 'half way');
  const sp = R.pathSpeed((t) => R.slerp(a, b, t)); near(sp.max, sp.min, 1e-9, 'constant speed');
  const ea = [0, 0, 0], eb = [Math.PI * 0.9, Math.PI / 2 - 0.05, -Math.PI * 0.8], qa = R.eulerToQ('XYZ', ea), qb = R.eulerToQ('XYZ', eb);
  const nv = R.pathSpeed((t) => R.eulerLerp('XYZ', ea, eb, t)), sl = R.pathSpeed((t) => R.slerp(qa, qb, t));
  ok(nv.max > 1.5 * nv.min, 'naive path speeds up and slows down'); ok(nv.total > sl.total + 0.1, 'naive path takes a longer way: ' + nv.total.toFixed(3) + ' vs ' + sl.total.toFixed(3));
  const far = R.qNeg(b); near(R.qToAxisAngle(R.slerp(a, far, 0.5)).angle, Math.PI / 4, 1e-12, 'slerp goes the short way even if the end is given as -q');
}
// 9. Belt trick: the plate end is always the turn about x; the belt starts at the wall; the path is continuous; at 360 degrees it cannot be flattened (ends -1), at 720 it retraces itself and relaxes flat
{
  for (const th of [0, 1, Math.PI, 2 * Math.PI, 5, 3 * Math.PI, 4 * Math.PI]) {
    const e = R.beltQ(th, 1), w = R.beltQ(th, 0); ok(R.mDiff(R.qToM(e), R.mAxis(0, th)) < 1e-12, `plate at ${th}`); vnear(w, [1, 0, 0, 0], 1e-12, 'wall end');
    near(R.qNorm(R.beltQ(th, 0.37)), 1, 1e-12, 'unit');
  }
  let worst = 0; for (let k = 0; k < 400; k++) { const th = (k / 400) * 4 * Math.PI, t2 = ((k + 1) / 400) * 4 * Math.PI; for (let i = 0; i <= 20; i++) { const s = i / 20, a = R.beltQ(th, s), b = R.beltQ(t2, s); worst = Math.max(worst, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3])); } }
  ok(worst < 0.05, 'belt changes smoothly as the plate turns (worst jump ' + worst.toFixed(4) + ')');
  const endQ = (th) => R.beltQ(th, 1); ok(endQ(2 * Math.PI)[0] < -0.999 && endQ(4 * Math.PI)[0] > 0.999, 'plate quaternion is -1 then +1');
  // after two turns the belt goes out and comes back along the same route (palindrome), so it is the same as no twist at all
  const m = 41; let pal = 0; for (let i = 0; i <= m; i++) { const a = R.beltQ(4 * Math.PI, i / m), b = R.beltQ(4 * Math.PI, 1 - i / m); pal = Math.max(pal, 1 - Math.abs(R.qDot(a, b))); } ok(pal < 1e-12, 'after 720 degrees the belt retraces itself');
  let flat = 0; for (let i = 0; i <= 20; i++) flat = Math.max(flat, 1 - R.beltQ(4 * Math.PI, i / 20, 1)[0]); ok(flat < 1e-12, 'fully relaxed belt is flat');
  // after one turn the path (0 to pi in half angle, ending at -1) is NOT a retraced path: the middle of the belt is a half-turn away from both ends
  const mid = R.beltQ(2 * Math.PI, 0.5); near(Math.abs(mid[1]), 1, 1e-12, 'one turn: middle of the belt is turned 180 degrees');
}
console.log(`rotations-3d: ${n} checks passed`);
