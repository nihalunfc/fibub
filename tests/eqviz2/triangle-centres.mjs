// Checks for src/lib/sci/triangle-centres.ts against closed-form values (3-4-5, equilateral, Euler's formula, Torricelli, Morley, Napoleon).
import assert from 'node:assert/strict';
import * as T from '../../src/lib/sci/triangle-centres.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
const nearP = (p, q, tol, m) => { near(p[0], q[0], tol, m + ' x'); near(p[1], q[1], tol, m + ' y'); };
const ok = (m) => console.log('ok', m);
// 1: the 3-4-5 right triangle has hand-checkable centres
{
  const t = T.analyse([0, 0], [4, 0], [0, 3]), c = t.centres;
  near(t.a, 5, 1e-12, 'a'); near(t.area, 6, 1e-12, 'area'); near(t.R, 2.5, 1e-12, 'R'); near(t.r, 1, 1e-12, 'r');
  nearP(c.G.p, [4 / 3, 1], 1e-12, 'G'); nearP(c.O.p, [2, 1.5], 1e-12, 'O'); nearP(c.H.p, [0, 0], 1e-12, 'H'); nearP(c.I.p, [1, 1], 1e-12, 'I');
  nearP(c.N.p, [1, 0.75], 1e-12, 'N'); nearP(c.Na.p, [2, 1], 1e-12, 'Nagel'); nearP(c.Sp.p, [1.5, 1], 1e-12, 'Spieker');
  assert.equal(t.kind, 'right');
}
ok('3-4-5 triangle: G, O, H, I, N, Nagel and Spieker points match hand values');
// 2: Euler line: G divides OH 1:2 and N is the midpoint; works on a scalene triangle
{
  const t = T.analyse([-1.3, 0.2], [3.1, 0.9], [0.4, 2.7]), c = t.centres;
  const O = c.O.p, G = c.G.p, H = c.H.p;
  near(T.dist(O, G) * 2, T.dist(G, H), 1e-12, 'OG:GH = 1:2');
  nearP([(O[0] + H[0]) / 2, (O[1] + H[1]) / 2], c.N.p, 1e-12, 'N is midpoint');
  near((H[0] - O[0]) * (G[1] - O[1]) - (H[1] - O[1]) * (G[0] - O[0]), 0, 1e-12, 'collinear');
}
ok('Euler line: O, G, H collinear with OG : GH = 1 : 2, nine-point centre at the midpoint of OH');
// 3: Euler's theorem OI^2 = R(R - 2r) and Feuerbach's tangencies
{
  for (const P of [[[0, 0], [5, 0], [1, 3]], [[0, 0], [7, 1], [2, 6]], [[0, 0], [10, 0], [9, 1]]]) {
    const t = T.analyse(...P);
    near(t.oi2, t.oi2formula, 1e-9 * (1 + t.R * t.R), 'OI^2');
    near(T.dist(t.nine.c, t.inc.c), t.R / 2 - t.r, 1e-9, 'nine-point circle inside-tangent to incircle');
    t.excentres.forEach((J, i) => near(T.dist(t.nine.c, J), t.R / 2 + [t.ra, t.rb, t.rc][i], 1e-9, 'outside-tangent to excircle'));
    near(T.dist(t.feuerbach, t.nine.c), t.R / 2, 1e-9, 'Feuerbach on nine-point circle'); near(T.dist(t.feuerbach, t.inc.c), t.r, 1e-9, 'Feuerbach on incircle');
  }
}
ok("Euler's OI^2 = R(R - 2r) and Feuerbach tangency (incircle inside, three excircles outside) on three triangles");
// 4: equilateral triangle: all centres coincide, R = 2r
{
  const t = T.analyse([0, 0], [2, 0], [1, Math.sqrt(3)]);
  for (const k of ['I', 'O', 'H', 'N', 'K', 'Ge', 'Na', 'Sp', 'F', 'Mo']) nearP(t.centres[k].p, t.centres.G.p, 1e-9, k);
  near(t.R, 2 * t.r, 1e-12, 'R = 2r'); assert.equal(t.eulerOK, false); assert.equal(t.feuerbach, null);
  near(t.oi2, 0, 1e-12, 'OI = 0');
}
ok('equilateral triangle: ten centres coincide, R = 2r, Euler line undefined');
// 5: Fermat point: 120 degree angles, Torricelli total, beats nearby points; vertex once an angle >= 120
{
  const A = [0, 0], B = [6, 0], C = [1.5, 3.2], t = T.analyse(A, B, C), f = t.fermat;
  assert.equal(f.atVertex, -1); f.angles.forEach((x) => near(x, (2 * Math.PI) / 3, 1e-9, '120 degrees'));
  let best = Infinity; for (let i = -40; i <= 40; i++) for (let j = -40; j <= 40; j++) best = Math.min(best, T.sumDist([f.p[0] + i * 0.01, f.p[1] + j * 0.01], A, B, C));
  assert.ok(f.sum <= best + 1e-9, 'minimum total distance');
  const t2 = T.analyse([0, 0], [4, 0], [2, 0.5]); // apex angle > 120
  assert.equal(t2.fermat.atVertex, 2); nearP(t2.fermat.p, [2, 0.5], 1e-12, 'at vertex');
  const t3 = T.analyse([0, 0], [2, 0], [1 , Math.tan(Math.PI / 6)]); // exactly 120 at C
  assert.equal(t3.fermat.atVertex, 2);
}
ok('Fermat point: 120 degrees between corners, minimal total distance, jumps to the corner at 120 degrees or more');
// 6: Morley (side 8R sin(A/3) sin(B/3) sin(C/3), equilateral) and Napoleon (side formula, centre = centroid)
{
  for (const P of [[[0, 0], [5, 0], [1, 3]], [[0, 0], [5, 0], [1, -3]], [[0, 0], [9, 1], [-3, 2]]]) {
    const t = T.analyse(...P);
    const s = [T.dist(t.morley[0], t.morley[1]), T.dist(t.morley[1], t.morley[2]), T.dist(t.morley[2], t.morley[0])];
    s.forEach((x) => near(x, t.morleySideFormula, 1e-9, 'Morley side'));
    const n = [T.dist(t.napoleon[0], t.napoleon[1]), T.dist(t.napoleon[1], t.napoleon[2]), T.dist(t.napoleon[2], t.napoleon[0])];
    n.forEach((x) => near(x, t.napoleonSideFormula, 1e-9, 'Napoleon side'));
    const g = [(t.napoleon[0][0] + t.napoleon[1][0] + t.napoleon[2][0]) / 3, (t.napoleon[0][1] + t.napoleon[1][1] + t.napoleon[2][1]) / 3];
    nearP(g, t.centres.G.p, 1e-9, 'Napoleon centre is the centroid');
  }
}
ok("Morley's and Napoleon's theorems: both triangles equilateral, sides match closed forms, Napoleon centre = centroid, either orientation");
// 7: barycentric/trilinear round trip, degenerate triangle, obtuse centres outside
{
  const t = T.analyse([0, 0], [6, 0], [-1, 1]);
  assert.equal(t.kind, 'obtuse');
  const b = T.toBary(t.A, t.B, t.C, t.centres.O.p); assert.ok(b.some((x) => x < 0), 'circumcentre has a negative barycentric: outside');
  const hb = T.toBary(t.A, t.B, t.C, t.centres.H.p); assert.ok(hb.some((x) => x < 0), 'orthocentre outside');
  const ib = T.toBary(t.A, t.B, t.C, t.centres.I.p); assert.ok(ib.every((x) => x > 0), 'incentre inside');
  const tr = T.trilinear(t, t.centres.I.p); tr.forEach((x) => near(x, t.r, 1e-9, 'incentre trilinear = r'));
  assert.equal(T.analyse([0, 0], [1, 1], [2, 2]).degenerate, true);
}
ok('obtuse triangle: O and H outside, I inside; incentre trilinear distances all r; collinear points flagged degenerate');
