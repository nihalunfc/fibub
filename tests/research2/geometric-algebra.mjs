// Checks for src/lib/sci/geometric-algebra.ts. References (geometric-algebra.ref.json) come from numpy/scipy made independently:
// the Pauli and Dirac matrix products of random multivectors (the algebra's product must match matrix multiplication),
// scipy Rotation for rotors, numpy cosh/sinh for a boost, plain vector algebra for CGA distances and PGA planes, and the matrix inverse.
// Exact identities cover the signatures, duals, reverse and null vectors.
import { readFileSync } from 'node:fs';
import * as G from '../../src/lib/sci/geometric-algebra.ts';
const REF = JSON.parse(readFileSync(new URL('./geometric-algebra.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const alg = (id) => { const p = G.PRESETS.find((x) => x.id === id); return G.makeAlgebra(p.p, p.q, p.r, p.labels, p.name); };
const mv = (A, c) => Float64Array.from(c);
const val = (A, t) => G.run(A, t).value;
const maxdiff = (m, ref) => { let w = 0; for (let i = 0; i < ref.length; i++) for (let j = 0; j < ref[i].length; j++) { w = Math.max(w, Math.abs(m.re[i][j] - ref[i][j][0]), Math.abs(m.im[i][j] - ref[i][j][1])); } return w; };

// 1. matrix representations vs numpy
{ const A = alg('cl30'), g = G.matrixGenerators(A); const a = mv(A, REF.pauli.a), b = mv(A, REF.pauli.b);
  close(maxdiff(G.toMatrix(A, G.gp(A, a, b), g.gens), REF.pauli.prod), 0, 1e-12, 'Cl(3,0): matrix of the geometric product equals the product of Pauli-matrix representations (numpy)'); }
{ const A = alg('cl13'), g = G.matrixGenerators(A); const a = mv(A, REF.dirac.a), b = mv(A, REF.dirac.b);
  close(maxdiff(G.toMatrix(A, G.gp(A, a, b), g.gens), REF.dirac.prod), 0, 1e-12, 'Cl(1,3): matrix of the geometric product equals the product of Dirac gamma matrices (numpy)'); }
// 2. rotors against scipy Rotation
for (const r of REF.rot) { const A = alg('cl30'); const [x, y, z] = r.axis; const B = mv(A, [0, 0, 0, z, 0, -y, x, 0]); // z e12 + (-y) e13 + x e23 ; e31 = -e13
  const R = G.rotor(A, B, r.theta); const v = mv(A, [0, r.v[0], r.v[1], 0, r.v[2], 0, 0, 0]); const w = G.sandwich(A, R, v);
  let worst = 0; [[1, 0], [2, 1], [4, 2]].forEach(([i, k]) => { worst = Math.max(worst, Math.abs(w[i] - r.out[k])); }); close(worst, 0, 1e-10, `rotor about a random axis by ${r.theta.toFixed(3)} rad matches scipy Rotation`); close(G.norm2(A, R), 1, 1e-12, 'a unit rotor has R R~ = 1'); }
{ const A = alg('cl30'); const c = REF.comp; const rb = (ax, th) => G.rotor(A, mv(A, [0, 0, 0, ax[2], 0, -ax[1], ax[0], 0]), th); const R = G.gp(A, rb(c.ax2, c.th2), rb(c.ax1, c.th1)); const v = mv(A, [0, c.v[0], c.v[1], 0, c.v[2], 0, 0, 0]); const w = G.sandwich(A, R, v);
  close(Math.max(Math.abs(w[1] - c.out[0]), Math.abs(w[2] - c.out[1]), Math.abs(w[4] - c.out[2])), 0, 1e-10, 'product of two rotors = composition of rotations (scipy)'); }
// 3. spacetime boost
{ const A = alg('cl13'); const B = G.exp(A, G.scale(val(A, 'e12'), -0.8 / 2)); const w = G.gp(A, G.gp(A, B, val(A, 'e1')), G.reverse(A, B)); close(w[1], REF.boost[0], 1e-12, 'boost of e1: cosh(rapidity)'); close(w[2], REF.boost[1], 1e-12, 'boost of e1: sinh(rapidity)'); }
// 4. inverse vs numpy
{ const A = alg('cl30'); const a = mv(A, REF.inv.a); const inv = G.inverse(A, a); let w = 0; REF.inv.inv.forEach((v, i) => { w = Math.max(w, Math.abs(inv[i] - v)); }); close(w, 0, 1e-9, 'Cl(3,0): inverse of a random multivector matches the numpy matrix inverse');
  const pr = G.gp(A, a, inv); close(pr[0], 1, 1e-10, 'a a^-1 = 1'); yes(G.coefNorm(pr.map((x, i) => (i ? x : 0))) < 1e-10, 'a a^-1 has no other parts');
  yes(G.inverse(A, val(A, '1 + e1')) === null, '1 + e1 has no inverse (it divides zero: (1 + e1)(1 - e1) = 0)'); }
// 5. exact signature identities
{ let A = alg('cl30'); yes(val(A, 'e12*e12')[0] === -1 && val(A, 'e1*e1')[0] === 1 && val(A, 'e123*e123')[0] === -1, 'Cl(3,0): e1^2 = 1, e12^2 = -1, e123^2 = -1');
  yes(G.format(A, val(A, 'e1*e2*e3')) === 'e123' && G.format(A, val(A, 'e123*e1')) === 'e23', 'Cl(3,0): e1 e2 e3 = e123, e123 e1 = e23');
  yes(G.format(A, val(A, 'e1 ^ e2 + e2 ^ e1')) === '0' && G.format(A, val(A, '(e1 * e2 - e2 * e1) / 2')) === 'e12', 'wedge is antisymmetric; the commutator half gives e12');
  A = alg('cl03'); yes(val(A, 'e1*e1')[0] === -1 && val(A, 'e2*e2')[0] === -1 && val(A, 'e12*e12')[0] === -1 && val(A, 'e1*e2*e12')[0] === -1, 'Cl(0,2) are the quaternions: i^2 = j^2 = k^2 = -1 and i j k = -1');
  A = alg('cl13'); yes(val(A, 'e1234*e1234')[0] === -1 && val(A, 'e1*e1')[0] === 1 && val(A, 'e2*e2')[0] === -1, 'Cl(1,3): pseudoscalar squares to -1, time +1, space -1');
  A = alg('pga3'); yes(val(A, 'e0*e0')[0] === 0 && G.isZero(val(A, 'e0*e1 + e1*e0')), 'PGA: e0 is null and anticommutes with e1'); }
// 6. grade operations
{ const A = alg('cl30'); const x = val(A, 'a = 1 + 2e1 + 3e12 + 4e123\na'); yes(G.gradesPresent(A, x).join() === '0,1,2,3', 'grades of a mixed multivector');
  const r = G.reverse(A, x); yes(r[0] === 1 && r[1] === 2 && r[3] === -3 && r[7] === -4, 'reverse flips grades 2 and 3');
  const b = val(A, '1e1 + 2e2 + 3e3'), c = val(A, '4e1 + 5e3');
  close(G.inner(A, b, c)[0], 4 + 15, 1e-12, 'inner product of vectors is the dot product'); yes(G.format(A, G.wedge(A, b, c)) === '−8e12 − 7e13 + 10e23', 'wedge of two vectors: (1,2,3) ^ (4,0,5)');
  const ab = G.gp(A, b, c), ba = G.gp(A, c, b); yes(G.isZero(G.sub(G.reverse(A, ab), ba)), 'reverse(a b) = b a for vectors');
  yes(G.format(A, G.dual(A, val(A, 'e12'))) === 'e3', 'dual of e12 is e3 in Cl(3,0)'); }
{ const A = alg('cl30'); const e = G.exp(A, G.scale(val(A, 'e12'), 0.5)); close(e[0], Math.cos(0.5), 1e-14, 'exp(0.5 e12): cos part'); close(e[3], Math.sin(0.5), 1e-14, 'exp(0.5 e12): e12 part'); const h = G.exp(alg('cl13'), G.scale(val(alg('cl13'), 'e12'), 0.5)); close(h[0], Math.cosh(0.5), 1e-14, 'exp of a squares-to-+1 bivector is cosh + sinh'); }
// 7. conformal geometry
{ const A = alg('cga3'); const [p, q] = REF.dist.p; const P = G.makePoint(A, p), Q = G.makePoint(A, q);
  close(G.inner(A, P, Q)[0], -(REF.dist.d ** 2) / 2, 1e-12, 'CGA: P . Q = -d^2 / 2 (numpy distance)'); close(G.gp(A, P, P)[0], 0, 1e-12, 'CGA: a point is a null vector');
  const S = G.makeSphere(A, [1, 2, 3, 2.5]); close(G.cgaRadius2(A, S), 6.25, 1e-12, 'CGA sphere radius^2 from the vector');
  close(G.inner(A, G.makePoint(A, [1 + 2.5, 2, 3]), S)[0], 0, 1e-12, 'a point on the sphere has P . S = 0'); yes(Math.abs(G.inner(A, G.makePoint(A, [0, 0, 0]), S)[0]) > 0.1, 'a point off the sphere does not');
  const pl = G.makePlane(A, [0, 0, 1, -2]); close(G.inner(A, G.makePoint(A, [5, 7, 2]), pl)[0], 0, 1e-12, 'a point on the plane z = 2 has P . plane = 0');
  const O = G.wedge(A, G.wedge(A, G.wedge(A, G.makePoint(A, [1, 0, 0]), G.makePoint(A, [-1, 0, 0])), G.makePoint(A, [0, 1, 0])), G.makePoint(A, [0, 0, 1])); yes(G.format(A, O) === '2e123m', 'sphere through four points, outer form: 2 e123m (the unit sphere)'); }
// 8. projective geometry
{ const A = alg('pga3'); const t = REF.plane3.pts; const P = t.map((c) => G.makePoint(A, c)); const plane = G.join(A, G.join(A, P[0], P[1]), P[2]);
  const n = REF.plane3.n, k = plane[1 << 0] / n[0]; close(plane[1 << 1] / k, n[1], 1e-9, 'PGA: plane through 3 points has the cross-product normal (y)'); close(plane[1 << 2] / k, n[2], 1e-9, 'PGA: plane normal (z)'); close(plane[1 << 3] / k, REF.plane3.d, 1e-9, 'PGA: plane offset');
  yes(G.isZero(G.wedge(A, plane, P[1])), 'PGA: the points lie on their plane (plane ^ point = 0)');
  const x = val(A, 'meet(meet(plane(1, 0, 0, -1), plane(0, 1, 0, -2)), plane(0, 0, 1, -3))'); yes(G.isZero(G.sub(x, G.makePoint(A, [1, 2, 3])), 1e-12) || G.isZero(G.add(x, G.makePoint(A, [1, 2, 3])), 1e-12), 'PGA: three planes meet at (1, 2, 3)'); }
// 9. parser behaviour and friendly errors
{ const A = alg('cl30'); yes(G.format(A, val(A, '2e12 + 3e1')) === '3e1 + 2e12', 'juxtaposition: 2e12'); yes(G.format(A, val(A, '-e1 * e2')) === '−e12', 'unary minus');
  let m = ''; try { val(A, 'e4'); } catch (e) { m = e.message; } yes(m.includes('not a blade'), 'unknown blade explained: ' + m.slice(0, 50));
  m = ''; try { val(A, 'x + 1'); } catch (e) { m = e.message; } yes(m.includes('not defined'), 'unknown name explained');
  m = ''; try { val(A, 'e1 / (1 + e1)'); } catch (e) { m = e.message; } yes(m.includes('no inverse'), 'division by a zero divisor explained');
  m = ''; try { G.makeAlgebra(4, 3, 1); } catch (e) { m = e.message; } yes(m.includes('1 to 6'), 'too many dimensions refused'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
