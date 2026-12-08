// Checks for src/lib/sci/magnetic-pendulum.ts: energy law, symmetries, convergence, closed-form force.
import assert from 'node:assert/strict';
import * as M from '../../src/lib/sci/magnetic-pendulum.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
const ok = (m) => console.log('ok', m);
const P3 = { magnets: M.regular(3), ...M.DEFAULTS };
// 1 the force is minus the gradient of the potential U = w2 |x|^2/2 - sum 1/sqrt(|x-c|^2+h^2) (central differences)
{
  const p = { ...P3, friction: 0 }, x = 0.37, y = -0.58, h = 1e-5, U = (a, b) => M.energy(p, [a, b, 0, 0]);
  const gx = (U(x + h, y) - U(x - h, y)) / (2 * h), gy = (U(x, y + h) - U(x, y - h)) / (2 * h);
  // one RK4 step of size dt from rest moves the speed by acceleration*dt: use a tiny step
  const s = new Float64Array([x, y, 0, 0]), tmp = new Float64Array(4); M.rk4(p, s, 1e-6, tmp);
  near(s[2] / 1e-6, -gx, 1e-5, 'ax = -dU/dx'); near(s[3] / 1e-6, -gy, 1e-5, 'ay = -dU/dy');
}
ok('acceleration (no friction) = minus the gradient of the potential energy');
// 2 no friction: energy is conserved (drift < 1e-7 over 20 time units (step 0.002))
{
  const p = { ...P3, friction: 0 }, s = new Float64Array([1.1, 0.4, 0, 0]), tmp = new Float64Array(4), e0 = M.energy(p, s); let worst = 0;
  for (let k = 0; k < 10000; k++) { M.rk4(p, s, 0.002, tmp); worst = Math.max(worst, Math.abs(M.energy(p, s) - e0)); }
  assert.ok(worst < 1e-7, `drift ${worst}`);
}
ok('friction 0: energy conserved to 1e-7 over 20 time units (step 0.002)');
// 3 with friction r: dE/dt = -r |v|^2, so E(0) - E(T) = r * integral of |v|^2 (trapezoid, small step)
{
  const p = { ...P3, friction: 0.2 }, s = new Float64Array([1.1, 0.4, 0, 0]), tmp = new Float64Array(4), e0 = M.energy(p, s), dt = 0.002; let I = 0, v0 = 0;
  for (let k = 0; k < 10000; k++) { M.rk4(p, s, dt, tmp); const v1 = s[2] * s[2] + s[3] * s[3]; I += 0.5 * (v0 + v1) * dt; v0 = v1; }
  near(e0 - M.energy(p, s), p.friction * I, 2e-4 * Math.abs(e0 - M.energy(p, s)) + 1e-8, 'energy law');
  assert.ok(M.energy(p, s) < e0);
}
ok('with friction: energy lost = friction x integral of speed squared (to 0.02%)');
// 4 three magnets: turning the start by 120 degrees moves the outcome from magnet i to i+1 (mod 3); mirror x -> -x swaps magnets 1 and 2
{
  const R = (x, y, t) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)], r = M.rng(3); let n = 0;
  for (let i = 0; i < 30; i++) {
    const x = (r() * 2 - 1) * 1.6, y = (r() * 2 - 1) * 1.6, a = M.settle(P3, x, y), [x2, y2] = R(x, y, (2 * Math.PI) / 3), b = M.settle(P3, x2, y2), c = M.settle(P3, -x, y);
    if (a.magnet < 0) continue; n++;
    assert.equal(b.magnet, (a.magnet + 1) % 3, 'rotation'); assert.equal(c.magnet, [0, 2, 1][a.magnet], 'mirror');
  }
  assert.ok(n >= 28);
}
ok('symmetry: rotating the start 120 deg shifts the magnet by one; mirroring swaps magnets 1 and 2 (30 random starts)');
// 5 one magnet: every start ends on it; released on a magnet it stays there; knife edge: two magnets, start on the symmetry line never picks one
{
  const one = { magnets: [[0.3, -0.2]], ...M.DEFAULTS }, r = M.rng(5);
  for (let i = 0; i < 20; i++) assert.equal(M.settle(one, (r() * 2 - 1) * 2, (r() * 2 - 1) * 2).magnet, 0);
  const s = M.settle(P3, P3.magnets[2][0], P3.magnets[2][1]); assert.equal(s.magnet, 2); assert.ok(s.time < 1);
  const two = { magnets: [[0, 1], [0, -1]], ...M.DEFAULTS }; assert.equal(M.settle(two, 0.8, 0).magnet, -1); assert.ok(M.settle(two, 0.8, 0.05).magnet >= 0);
}
ok('one magnet takes every start; a start on a magnet stays; a start exactly on the line between two exact mirror magnets never settles on either');
// 6 numerical convergence: half the step, same answer from 60 random starts (at most 2 differ: starts within a hair of a basin border)
{
  const r = M.rng(9); let diff = 0, N = 60;
  for (let i = 0; i < N; i++) { const x = (r() * 2 - 1) * 1.6, y = (r() * 2 - 1) * 1.6; if (M.settle(P3, x, y, 150, 0.05).magnet !== M.settle(P3, x, y, 150, 0.0125).magnet) diff++; }
  assert.ok(diff <= 2, `${diff} of ${N} differ`);
}
ok('step 0.05 and 0.0125 agree on 58 or more of 60 random starts');
// 7 typed magnets
{
  assert.deepEqual(M.parseMagnets('0,1; -0.5,-0.5; (1, 0)').magnets, [[0, 1], [-0.5, -0.5], [1, 0]]);
  assert.ok(M.parseMagnets('1,2,3').error); assert.ok(M.parseMagnets('a,b').error); assert.ok(M.parseMagnets('').error); assert.ok(M.parseMagnets('1,1;1,1').error); assert.ok(M.parseMagnets('9,0').error);
  assert.equal(M.parseMagnets('1,2;3,4;1,1;0,0;2,2;3,3;4,4;1,0;0,1').error, 'Use at most 8 magnets.');
  const r4 = M.regular(4); near(r4[1][0], -1, 1e-12, 'regular 4'); near(r4[2][1], -1, 1e-12, 'regular 4 y');
}
ok('magnet typing: good lists parse; bad, empty, duplicate, far and too many give a message');
// 8 low friction leaves many starts unsettled (broken case); default friction settles them all
{
  const r = M.rng(21), lo = { ...P3, friction: 0.02 }; let u = 0, v = 0;
  for (let i = 0; i < 60; i++) { const x = (r() * 2 - 1) * 1.6, y = (r() * 2 - 1) * 1.6; if (M.settle(lo, x, y, 150).magnet < 0) u++; if (M.settle(P3, x, y, 150).magnet < 0) v++; }
  assert.equal(v, 0); assert.ok(u >= 15, `${u} unsettled at friction 0.02`);
}
ok('friction 0.02: at least 15 of 60 starts have not settled by t = 150; friction 0.2: none');
// 9 uncertainty exponent: the boundary dimension is between 1 and 2 and grows as friction falls
{
  const hi = M.uncertainty({ ...P3, friction: 0.6 }, 1.5, undefined, 300), lo = M.uncertainty({ ...P3, friction: 0.1 }, 1.5, undefined, 300);
  assert.ok(hi.dim >= 1 && hi.dim <= 2 && lo.dim >= 1 && lo.dim <= 2);
  assert.ok(lo.dim > hi.dim, `dim ${lo.dim} vs ${hi.dim}`);
  assert.ok(hi.f[0] > hi.f[3]);
}
ok('uncertainty exponent: boundary dimension in [1, 2], larger for friction 0.1 than 0.6');
