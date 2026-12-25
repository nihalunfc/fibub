// #T1333 Riemann surfaces: pure-maths checks. Run: node tests/eqviz2/riemann-surfaces.mjs
import assert from 'node:assert/strict';
import * as R from '../../src/lib/sci/riemann-surfaces.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, t = 1e-9) => Math.abs(a - b) < t, nearC = (a, b, t = 1e-9) => near(a[0], b[0], t) && near(a[1], b[1], t);
const sp = (o) => ({ kind: 'root', p: 1, q: 2, a: [-1, 0], b: [1, 0], sheets: 3, ...o });

// sheet counts
ok(R.sheetCount(sp({})) === 2 && R.sheetCount(sp({ q: 3 })) === 3 && R.sheetCount(sp({ p: 2, q: 3 })) === 3 && R.sheetCount(sp({ kind: 'sqrt2' })) === 2, 'sheet counts: sqrt 2, cube root 3, z^(2/3) 3, sqrt((z-a)(z-b)) 2');
// every point of every sheet is a genuine root: w^q = z^p. sqrt: w^2 = z at three sheets of the angle
let rootsOk = true;
for (const [p, q] of [[1, 2], [1, 3], [1, 4], [2, 3]]) for (const t of [0.4, 2.2, 4.9, 7.5, 11]) {
  const r = 1.7, w = R.rootW(p, q, r, t); let wq = [1, 0]; for (let i = 0; i < q; i++) wq = R.cmul(wq, w);
  const z = [r * Math.cos(t), r * Math.sin(t)]; let zp = [1, 0]; for (let i = 0; i < p; i++) zp = R.cmul(zp, z);
  rootsOk &&= nearC(wq, zp, 1e-9);
}
ok(rootsOk, 'w^q = z^p on every sheet');
// going once round (t -> t + 2 pi) multiplies by e^(2 pi i p / q): sqrt gives -1, cube root gives e^(2 pi i/3)
const w0 = R.rootW(1, 2, 2, 0.3), w1 = R.rootW(1, 2, 2, 0.3 + R.TAU); ok(nearC(w1, [-w0[0], -w0[1]]), 'sqrt: one loop gives -w');
const c0 = R.rootW(1, 3, 2, 0.3), c1 = R.rootW(1, 3, 2, 0.3 + R.TAU), f = R.cmul(c0, [Math.cos(R.TAU / 3), Math.sin(R.TAU / 3)]); ok(nearC(c1, f), 'cube root: one loop multiplies by e^(2 pi i/3)');
// three loops of the cube root come back; two loops of sqrt come back
ok(nearC(R.rootW(1, 3, 2, 0.3 + 3 * R.TAU), c0) && nearC(R.rootW(1, 2, 2, 0.3 + 2 * R.TAU), w0), 'cube root closes after 3 loops, sqrt after 2');
// log: exp(log z) = z; one loop adds 2 pi i
const lw = R.logW(2, 1.2); ok(near(Math.exp(lw[0]) * Math.cos(lw[1]), 2 * Math.cos(1.2)) && near(Math.exp(lw[0]) * Math.sin(lw[1]), 2 * Math.sin(1.2)), 'exp(log z) = z');
ok(near(R.logW(2, 1.2 + R.TAU)[1] - lw[1], R.TAU), 'log: one loop adds 2 pi i');
// monodromy reports
ok(nearC(R.monodromy(sp({})).value, [-1, 0]) && R.monodromy(sp({ kind: 'log' })).kind === 'shift', 'monodromy of sqrt and log');
// continuation along a loop round 0 for sqrt returns -w0; two loops return w0 (continueAlong tracks continuously)
const S = sp({}), path1 = R.loop([0, 0], 1.5, 1, 400), w00 = R.rootW(1, 2, 1.5, 0), tr1 = R.continueAlong(S, path1, w00);
ok(nearC(tr1[tr1.length - 1], [-w00[0], -w00[1]], 1e-3), 'continuation: sqrt after one loop is -w');
const tr2 = R.continueAlong(S, R.loop([0, 0], 1.5, 2, 800), w00); ok(nearC(tr2[tr2.length - 1], w00, 1e-3), 'continuation: sqrt after two loops is w');
// sqrt((z-a)(z-b)): squares to (z-a)(z-b); a loop round ONE branch point flips the sign, round BOTH comes back
const S2 = sp({ kind: 'sqrt2', a: [-1, 0], b: [1, 0] });
const zt = [0.3, 1.1], v = R.sqrt2W(S2.a, S2.b, zt); ok(nearC(R.cmul(v, v), R.sqrt2Square(S2.a, S2.b, zt), 1e-9), 'sqrt2 squares to (z-a)(z-b)');
const start = [1.5, 0], wS = R.sqrt2W(S2.a, S2.b, start);
const one = R.continueAlong(S2, R.loop([1, 0], 0.5, 1, 600), wS); ok(nearC(one[one.length - 1], [-wS[0], -wS[1]], 1e-3), 'sqrt2: loop round one branch point gives -w');
const both = R.continueAlong(S2, R.loop([0, 0], 1.5, 1, 600), R.sqrt2W(S2.a, S2.b, [1.5, 0])); ok(nearC(both[both.length - 1], R.sqrt2W(S2.a, S2.b, [1.5, 0]), 1e-3), 'sqrt2: loop round both branch points returns to w');
// the cut of sqrt2 is only the segment: continuous across the real axis outside [a,b], jumps inside it
const above = R.sqrt2W([-1, 0], [1, 0], [-3, 1e-9]), below = R.sqrt2W([-1, 0], [1, 0], [-3, -1e-9]); ok(nearC(above, below, 1e-6), 'sqrt2: continuous across the axis outside the segment');
const ab2 = R.sqrt2W([-1, 0], [1, 0], [0, 1e-9]), be2 = R.sqrt2W([-1, 0], [1, 0], [0, -1e-9]); ok(nearC(ab2, [-be2[0], -be2[1]], 1e-6) && cabs0(ab2) > 0.9, 'sqrt2: jumps to the other sheet across the segment');
// a = b collapses to a single-valued function z - a
ok(nearC(R.sqrt2W([0.5, 0.5], [0.5, 0.5], [2, 1]), [1.5, 0.5]), 'a = b: sqrt((z-a)^2) = z - a, no branching');
// principal sqrt
ok(nearC(R.csqrt([-4, 0]), [0, 2]) && nearC(R.csqrt([3, 4]), [2, 1]), 'principal sqrt(-4) = 2i, sqrt(3+4i) = 2+i');
function cabs0(a) { return Math.hypot(a[0], a[1]); }
console.log(`riemann-surfaces: ${n} checks passed`);
{
  const S = sp({ p: 2, q: 3 }), w0 = R.rootW(2, 3, 1.5, 0), t3 = R.continueAlong(S, R.loop([0, 0], 1.5, 1, 600), w0);
  ok(nearC(t3[t3.length - 1], R.cmul(w0, [Math.cos(2 * R.TAU / 3), Math.sin(2 * R.TAU / 3)]), 1e-3), 'continuation: z^(2/3) one loop multiplies by e^(4 pi i/3)');
  console.log('riemann-surfaces: +1 check');
}
