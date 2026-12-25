// #T1332 Quaternion fractals: pure-maths checks. Run: node tests/eqviz2/quaternion-julia.mjs
import assert from 'node:assert/strict';
import * as Q from '../../src/lib/sci/quaternion-julia.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, t = 1e-9) => Math.abs(a - b) < t;
const one = [1, 0, 0, 0], I = [0, 1, 0, 0], J = [0, 0, 1, 0], K = [0, 0, 0, 1], neg1 = [-1, 0, 0, 0];

// Hamilton's rules: i^2 = j^2 = k^2 = ijk = -1
ok(Q.qeq(Q.qmul(I, I), neg1) && Q.qeq(Q.qmul(J, J), neg1) && Q.qeq(Q.qmul(K, K), neg1), 'i^2 = j^2 = k^2 = -1');
ok(Q.qeq(Q.qmul(Q.qmul(I, J), K), neg1), 'ijk = -1');
// not commutative: ij = k, ji = -k
ok(Q.qeq(Q.qmul(I, J), K) && Q.qeq(Q.qmul(J, I), [0, 0, 0, -1]), 'ij = k and ji = -k');
ok(Q.qeq(Q.qmul(J, K), I) && Q.qeq(Q.qmul(K, I), J), 'jk = i and ki = j');
// a deterministic pseudo-random set of quaternions
let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 4 - 2;
const rq = () => [rnd(), rnd(), rnd(), rnd()];
let normOk = true, assocOk = true, invOk = true, conjOk = true, sqOk = true;
for (let t = 0; t < 40; t++) {
  const a = rq(), b = rq(), c = rq();
  normOk &&= near(Q.qnorm(Q.qmul(a, b)), Q.qnorm(a) * Q.qnorm(b), 1e-9);
  assocOk &&= Q.qeq(Q.qmul(Q.qmul(a, b), c), Q.qmul(a, Q.qmul(b, c)), 1e-9);
  invOk &&= Q.qeq(Q.qmul(a, Q.qinv(a)), one, 1e-9);
  conjOk &&= Q.qeq(Q.qconj(Q.qmul(a, b)), Q.qmul(Q.qconj(b), Q.qconj(a)), 1e-9);
  sqOk &&= Q.qeq(Q.qsq(a), Q.qmul(a, a), 1e-9);
}
ok(normOk, '|pq| = |p||q| (40 random pairs)'); ok(assocOk, '(pq)r = p(qr)'); ok(invOk, 'q q^-1 = 1'); ok(conjOk, 'conj(pq) = conj(q) conj(p)'); ok(sqOk, 'fast square equals q*q');
// rotation by 90 degrees about z takes x to y; composing rotations multiplies the quaternions
const c45 = Math.SQRT1_2, rz = [c45, 0, 0, c45], rx = [c45, c45, 0, 0];
const r = Q.qrotate(rz, [1, 0, 0]); ok(near(r[0], 0) && near(r[1], 1) && near(r[2], 0), '90 degrees about z maps x to y');
const both = Q.qrotate(Q.qmul(rx, rz), [1, 0, 0]), step = Q.qrotate(rx, Q.qrotate(rz, [1, 0, 0])); ok(both.every((v, i) => near(v, step[i])), 'rotation composition = quaternion product');
// Julia c = 0: the unit ball is the filled set
const c0 = [0, 0, 0, 0];
ok(Q.juliaBounded([0.9, 0.2, 0.2, 0.1], c0) && !Q.juliaBounded([1.05, 0, 0, 0], c0), 'c = 0: |q| < 1 bounded, |q| > 1 escapes');
// c = -1: 0 -> -1 -> 0 is a 2-cycle, so 0 is bounded and the distance estimate is 0 there
ok(Q.juliaBounded([0, 0, 0, 0], [-1, 0, 0, 0]) && Q.juliaDE(0, 0, 0, { c: [-1, 0, 0, 0], slice: 0, maxIter: 80 }).d === 0, 'c = -1: the 2-cycle 0, -1 stays bounded');
// distance estimate for c = 0 at |q| = 2 is ln 2 (the Green function G = ln|q|), and never more than the true distance 1
const de = Q.juliaDE(2, 0, 0, { c: c0, slice: 0, maxIter: 40 }).d; ok(near(de, Math.LN2, 1e-3) && de <= 1, 'Julia c = 0: DE at |q| = 2 is ln 2 <= true distance 1');
// Mandelbulb: triplex power
const t1 = Q.triplexPow(0.3, -0.4, 0.5, 1); ok(near(t1[0], 0.3) && near(t1[1], -0.4) && near(t1[2], 0.5), 'power 1 is the identity');
const t8 = Q.triplexPow(0.3, -0.4, 0.5, 8); ok(near(Math.hypot(...t8), Math.pow(Math.hypot(0.3, -0.4, 0.5), 8), 1e-12), 'power 8 gives length r^8');
const tz = Q.triplexPow(0, 0, 0.7, 8); ok(near(tz[0], 0) && near(tz[1], 0) && near(tz[2], Math.pow(0.7, 8)), 'on the z axis the bulb power is z^n');
// power-8 bulb along the z axis behaves like the real map z -> z^8 + c, bounded up to c = 7 / 8^(8/7) = 0.6499...
const cmax = 7 / Math.pow(8, 8 / 7);
ok(near(cmax, 0.6499, 1e-3) && Q.bulbDE(0, 0, 0.6, 8, 3000).d === 0 && Q.bulbDE(0, 0, 0.7, 8, 3000).d > 0, 'power-8 bulb on the z axis: inside at 0.6, outside at 0.7 (limit 0.6499)');
ok(Q.bulbDE(0, 0, 0, 8, 50).d === 0 && Q.bulbDE(2, 2, 2, 8, 50).d > 0, 'Mandelbulb: the origin is inside, (2,2,2) is outside');
// ray marcher returns a picture with some hit pixels and some background
const sc = { kind: 'bulb', c: [-0.2, 0.6, 0.2, 0], slice: 0, power: 8, iter: 8, yaw: 0.5, pitch: 0.3, zoom: 1, cut: false };
const buf = new Uint8ClampedArray(24 * 24 * 4); Q.renderRows(sc, 24, 24, 0, 24, false, buf);
let dark = 0, white = 0; for (let i = 0; i < buf.length; i += 4) { if (buf[i] === 255 && buf[i + 1] === 255) white++; else dark++; }
ok(dark > 20 && white > 20, 'ray marching a Mandelbulb gives both shape and background');
console.log(`quaternion-julia: ${n} checks passed`);
