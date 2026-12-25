// #T1340 Conformal maps. Reference values are exact: the worked examples of Demir (2023), Open Mathematics 21:
// 20230117 (CC BY 4.0), where words in the Moebius generators a(z) = 1 - 1/z and b(z) = z + 2 must compose to
// integer matrices of determinant 1; the closed form 1/|d^2 - c^2| for the radius of the image of the unit circle;
// cross-ratio invariance; and the thin-plate limit of the Joukowski airfoil, C_L = 2 pi sin alpha.
// Added with /blog/discoveries/mobius-word-continued-fraction-minus-eleven-over-97/.
import { mobCompose, mobApply, mobInverse, mobDet, mobPole, mobFixed, mobCircle, crossRatio, mobFromThree, foil, chordOf, circulation, liftCoefficient, joukowski, imageAngle } from '../../src/lib/sci/conformal-maps.ts';

export default async (check, h) => {
  const re = (x) => [x, 0];
  const mob = (a, b, c, d) => ({ a: re(a), b: re(b), c: re(c), d: re(d) });
  const A = mob(1, -1, 1, 0), B = mob(1, 2, 0, 1), ID = mob(1, 0, 0, 1);
  const ent = (m) => [m.a[0], m.b[0], m.c[0], m.d[0]];
  const same = (m, w) => ent(m).every((v, i) => v === w[i]);
  const word = (s) => { let m = ID; for (const ch of s) m = mobCompose(m, ch === 'a' ? A : B); return m; };
  const pow = (m, k) => { let r = ID; for (let i = 0; i < k; i++) r = mobCompose(r, m); return r; };

  // ---- Demir (2023), Example 1: the word a^2 b^5 a^2 b^3 a b a^2.
  {
    const W = word('aabbbbbaabbbabaa');
    check(`conformal-maps: Demir 2023 Example 1 composes left to right to [-11 17; 97 -150] (got ${ent(W).join(' ')})`, same(W, [-11, 17, 97, -150]));
    h.near('conformal-maps: and its determinant is exactly 1', mobDet(W)[0], 1, 1e-12);
    h.near('conformal-maps: its value at infinity is exactly -11/97', W.a[0] / W.c[0], -11 / 97, 1e-15);
    h.near('conformal-maps: its trace is -161', W.a[0] + W.d[0], -161, 0);
    // the other composition order gives a different element, so the convention is pinned rather than assumed
    let rev = ID; for (const ch of 'aabbbbbaabbbabaa') rev = mobCompose(ch === 'a' ? A : B, rev);
    check(`conformal-maps: composing right to left instead gives [-53 59; 97 -108] (got ${ent(rev).join(' ')})`, same(rev, [-53, 59, 97, -108]));

    // the pole is exactly -d/c = 150/97, and the fixed points solve c z^2 + (d-a) z - b = 0
    h.near('conformal-maps: the pole of Example 1 is -d/c = 150/97', mobPole(W)[0], 150 / 97, 1e-12);
    const fx = mobFixed(W);
    check('conformal-maps: Example 1 is hyperbolic, so both fixed points are real', fx.length === 2 && Math.abs(fx[0][1]) < 1e-12 && Math.abs(fx[1][1]) < 1e-12);
    let worst = 0;
    for (const [x] of fx) worst = Math.max(worst, Math.abs(97 * x * x + (-150 - -11) * x - 17));
    check(`conformal-maps: both satisfy 97 z^2 - 139 z - 17 = 0 (worst residual ${worst.toExponential(1)})`, worst < 1e-10);
    h.near('conformal-maps: the attracting fixed point is -0.1133380', fx[1][0], -0.11333803, 1e-7);

    // the image of the unit circle has radius exactly 1/|d^2 - c^2| = 1/13091
    const im = mobCircle(W, [0, 0], 1);
    check('conformal-maps: the image of the unit circle is a circle', im.kind === 'circle');
    h.rel('conformal-maps: its radius is exactly 1/|150^2 - 97^2| = 1/13091', im.r, 1 / 13091, 1e-9);
  }

  // ---- the two Section 2 words must equal the matrices of their printed minus-continued-fraction forms.
  {
    // [0, 8, 2+z] means z -> 0 - 1/(8 - 1/(2 + z)); build it from the same primitives.
    const minusMob = (t) => { let m = mob(1, t[t.length - 1], 0, 1); for (let i = t.length - 2; i >= 0; i--) m = mobCompose(mob(t[i], -1, 1, 0), m); return m; };
    const w1 = word('aabbbbab'), f1 = minusMob([0, 8, 2]);
    const w2 = word('bbaabbba'), f2 = minusMob([4, 6, 0]);
    check(`conformal-maps: a^2 b^4 a b = the map [0, 8, 2+z] = [-1 -2; 8 15] (got ${ent(w1).join(' ')})`, same(w1, [-1, -2, 8, 15]) && same(f1, [-1, -2, 8, 15]));
    check(`conformal-maps: b^2 a^2 b^3 a = the map [4, 6, z] = [23 -4; 6 -1] (got ${ent(w2).join(' ')})`, same(w2, [23, -4, 6, -1]) && same(f2, [23, -4, 6, -1]));
    // the minus continued fraction [0, 9, 6, 2] is exactly -11/97, in integers
    let p1 = 1n, p2 = 0n, q1 = 0n, q2 = -1n, last = '';
    const conv = [];
    for (const a of [0n, 9n, 6n, 2n]) { const p = a * p1 - p2, q = a * q1 - q2; conv.push(`${p}/${q}`); [p2, p1] = [p1, p]; [q2, q1] = [q1, q]; last = `${p}/${q}`; }
    check(`conformal-maps: the minus convergents of [0, 9, 6, 2] are 0/1, -1/9, -6/53, -11/97 (got ${conv.join(' ')})`, conv.join(' ') === '0/1 -1/9 -6/53 -11/97');
    check('conformal-maps: so the last one is -11/97', last === '-11/97');
  }

  // ---- the generators: a has order 3 as a Moebius map, b is parabolic, and a^-1 b has order 3 too.
  {
    check('conformal-maps: a^3 = -I, so a has order 3 in PSL(2)', same(pow(A, 3), [-1, 0, 0, -1]) || same(pow(A, 3), [-1, -0, 0, -1]));
    const fa = mobFixed(A);
    h.near('conformal-maps: a has fixed points 1/2 +- i sqrt(3)/2 (real part)', fa[0][0], 0.5, 1e-12);
    h.near('conformal-maps: a has fixed points 1/2 +- i sqrt(3)/2 (imaginary part)', Math.abs(fa[0][1]), Math.sqrt(3) / 2, 1e-12);
    check('conformal-maps: b = z + 2 has no finite fixed point, so it is parabolic', mobFixed(B).length === 0 && mobPole(B) === null);
    const c = mobCompose(mobInverse(A), B);
    check(`conformal-maps: a^-1 b = [0 1; -1 -1] (got ${ent(c).join(' ')})`, same(c, [0, 1, -1, -1]));
    check('conformal-maps: and (a^-1 b)^3 = I exactly, so the group has two generators of order 3', same(pow(c, 3), [1, 0, 0, 1]));
    const X = mob(0, -1, 1, -1), Y = mob(0, -1, 1, 1);
    check('conformal-maps: x = -1/(z-1) has x^3 = I', same(pow(X, 3), [1, 0, 0, 1]));
    check('conformal-maps: y = -1/(z+1) has y^3 = -I, so it is also of order 3 in PSL(2)', same(pow(Y, 3), [-1, 0, 0, -1]) || same(pow(Y, 3), [-1, -0, -0, -1]));
  }

  // ---- the cross ratio is what every Moebius transformation preserves.
  {
    const P = [[0, 0], [1, 0], [2, 1], [-1, 2]];
    h.near('conformal-maps: the cross ratio of 0, 1, 2+i, -1+2i is exactly 2', crossRatio(...P)[0], 2, 1e-12);
    h.near('conformal-maps: and its imaginary part is 0', crossRatio(...P)[1], 0, 1e-12);
    for (const [name, m] of [['b', B], ['the Example 1 word', word('aabbbbbaabbbabaa')]]) {
      const q = crossRatio(...P.map((p) => mobApply(m, p)));
      h.near(`conformal-maps: ${name} leaves that cross ratio at 2`, q[0], 2, 1e-9);
      h.near(`conformal-maps: ${name} leaves its imaginary part at 0`, q[1], 0, 1e-9);
    }
    // a has its pole at 0, so test it on a quadruple that avoids the pole, against that quadruple's own value.
    {
      const Q = [[1, 0], [2, 0], [1, 1], [-1, 1]];
      const before = crossRatio(...Q), after = crossRatio(...Q.map((p) => mobApply(A, p)));
      h.near('conformal-maps: a leaves the cross ratio of 1, 2, 1+i, -1+i unchanged (real)', after[0], before[0], 1e-9);
      h.near('conformal-maps: a leaves the cross ratio of 1, 2, 1+i, -1+i unchanged (imaginary)', after[1], before[1], 1e-9);
    }
    // mobFromThree sends three given points to three given points
    const m = mobFromThree([[0, 0], [1, 0], [-1, 0]], [[1, 0], [0, 1], [3, -2]]);
    h.near('conformal-maps: mobFromThree sends 0 to 1 (real)', mobApply(m, [0, 0])[0], 1, 1e-9);
    h.near('conformal-maps: mobFromThree sends 1 to i (imaginary)', mobApply(m, [1, 0])[1], 1, 1e-9);
    h.near('conformal-maps: mobFromThree sends -1 to 3-2i (real)', mobApply(m, [-1, 0])[0], 3, 1e-9);
  }

  // ---- the other half of the tool: the Joukowski airfoil, pinned to the textbook thin-plate limit.
  {
    const flat = foil(0, 0);
    h.near('conformal-maps: the flat plate has chord exactly 4 (the Joukowski map of the unit circle)', chordOf(flat), 4, 1e-9);
    for (const deg of [2, 5, 10, 15]) {
      const al = (deg * Math.PI) / 180;
      h.rel(`conformal-maps: flat plate C_L at ${deg} degrees = 2 pi sin alpha`, liftCoefficient(flat, al), 2 * Math.PI * Math.sin(al), 1e-9);
      h.rel(`conformal-maps: flat plate circulation at ${deg} degrees = 4 pi sin alpha`, circulation(flat, 1, al), 4 * Math.PI * Math.sin(al), 1e-9);
    }
    // the Joukowski map sends 1 and -1 to the two sharp ends, 2 and -2
    h.near('conformal-maps: joukowski(1) = 2', joukowski([1, 0])[0], 2, 1e-12);
    h.near('conformal-maps: joukowski(-1) = -2', joukowski([-1, 0])[0], -2, 1e-12);
    // z^2 doubles the angle at the origin and is conformal away from it
    const a = imageAngle((z) => [z[0] * z[0] - z[1] * z[1], 2 * z[0] * z[1]], [1, 0], [1, 0], [0, 1]);
    h.near('conformal-maps: z^2 preserves a right angle away from the origin (degrees)', a.angle, 90, 1e-3);
  }
};
