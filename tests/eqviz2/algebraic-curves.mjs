// Checks for src/lib/sci/algebraic-curves.ts against published genus values, singularity types and Bezout's theorem.
import assert from 'node:assert/strict';
import * as A from '../../src/lib/sci/algebraic-curves.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
const ok = (m) => console.log('ok', m);
const rep = (s) => A.report(A.parsePoly(s));
// 1 typing: expansion, implicit multiplication, "=", errors
{
  const co = (s) => { const m = {}; for (const t of A.parsePoly(s)) m[`${t.i},${t.j}`] = t.c; return m; };
  assert.deepEqual(co('(x+y)^2'), { '2,0': 1, '1,1': 2, '0,2': 1 });
  assert.deepEqual(co('x^3+y^3=3xy'), { '3,0': 1, '0,3': 1, '1,1': -3 });
  assert.deepEqual(co('2x y - x/4 + 1'), { '1,1': 2, '1,0': -0.25, '0,0': 1 });
  assert.deepEqual(co('(x^2+y^2)^2 = 2(x^2-y^2)'), { '4,0': 1, '2,2': 2, '0,4': 1, '2,0': -2, '0,2': 2 });
  assert.deepEqual(co('y²=x³'), { '0,2': 1, '3,0': -1 });
  for (const bad of ['', 'x^y', 'x/y', 'sin(x)', 'x^2.5', 'x^9+y', '(x+1', 'x=y=1', '7', 'x-x']) assert.throws(() => A.parsePoly(bad), A.CurveError, bad);
  assert.equal(A.polyText(A.parsePoly('x^3+y^3-3xy')), 'x^3 + y^3 - 3xy');
}
ok('typing: (x+y)^2, x^3+y^3=3xy, 2x y - x/4 + 1, a quartic with =, y²=x³; ten bad inputs give a message');
// 2 smooth curves: genus = (d-1)(d-2)/2 (conic 0, cubic 1, Fermat quartic 3, quintic 6, degree 8 gives 21)
for (const [s, g] of [['x^2+y^2=1', 0], ['y^2=x^3-x', 1], ['y^2=x^3-3x+3', 1], ['x^4+y^4=1', 3], ['x^5+y^5=1', 6], ['x^8+y^8=1', 21]]) { const r = rep(s); assert.equal(r.singular.length, 0, s); assert.equal(r.genus, g, s); assert.equal(r.pa, g); }
ok('smooth curves have no singular points and genus (d-1)(d-2)/2: 0, 1, 1, 3, 6, 21');
// 3 classification of the usual singular points at the origin
{
  const kinds = { 'y^2=x^2(x+1)': 'node', 'y^2=x^3': 'cusp', 'y^2=x^2(x-1)': 'isolated point (acnode)', 'x^3+y^3=3xy': 'node' };
  for (const [s, k] of Object.entries(kinds)) { const a = rep(s).realSingular[0]; assert.equal(a.kind, k, s); assert.equal(a.x, 0); assert.equal(a.y, 0); assert.equal(a.delta, 1, s); }
  const t = rep('(x^2+y^2)^2 = 4x^2').realSingular[0]; assert.equal(t.kind, 'tacnode'); assert.equal(t.delta, 2); assert.equal(t.branches, 2);
  const tr = rep('(x^2+y^2)^2 = x^3-3xy^2').realSingular[0]; assert.equal(tr.kind, 'ordinary 3-fold point'); assert.equal(tr.delta, 3); assert.equal(tr.branches, 3); assert.equal(tr.tangents.length, 3);
  const a4 = rep('y^2=x^5').realSingular[0]; assert.equal(a4.delta, 2); assert.equal(a4.branches, 1); assert.ok(a4.kind.includes('A4'));
}
ok('node, cusp, isolated point, tacnode (delta 2), ordinary triple point (delta 3, three tangents), A4 (delta 2, one branch)');
// 4 genus of famous rational curves: p_a - sum delta = 0, counting complex and infinite singular points (published: all are rational curves)
for (const [s, name] of [['x^3+y^3=3xy', 'folium of Descartes'], ['(x^2+y^2)^2=2(x^2-y^2)', 'lemniscate of Bernoulli'], ['(x^2+y^2-x)^2=x^2+y^2', 'cardioid'], ['(x^2+y^2-1)^3+27x^2y^2=0', 'astroid'], ['(x^2+y^2)^2=x^3-3xy^2', 'trifolium'], ['y^2(1-x)=x^3', 'cissoid of Diocles'], ['x(x^2+y^2)=x^2-y^2', 'strophoid'], ['(x^2+y^2-2x)^2=x^2+y^2', 'limacon'], ['x^3+3x^2=y^2', 'Tschirnhausen cubic'], ['(x^2+y^2)^3=4x^2y^2', 'four-leaved rose']]) { const r = rep(s); assert.equal(r.genus, 0, name); assert.ok(r.singular.length >= 1, name); }
{ const l = rep('(x^2+y^2)^2=2(x^2-y^2)'); assert.equal(l.singular.length, 3); assert.equal(l.realSingular.length, 1); assert.equal(l.singular.filter((a) => a.atInfinity).length, 2); assert.ok(l.singular.every((a) => a.kind.endsWith('node'))); }
{ const a = rep('(x^2+y^2-1)^3+27x^2y^2=0'); assert.equal(a.pa, 10); assert.equal(a.deltaTotal, 10); assert.equal(a.realSingular.length, 4); assert.ok(a.realSingular.every((p) => p.kind === 'cusp')); assert.deepEqual(a.realSingular.map((p) => `${p.x},${p.y}`).sort(), ['-1,0', '0,-1', '0,1', '1,0']); assert.equal(a.singular.length, 10); }
ok('genus 0 for folium, lemniscate (node + 2 complex nodes at infinity), cardioid, astroid (4 real cusps, 2 at infinity, 4 complex nodes: delta 10 = p_a), trifolium, cissoid, strophoid, limacon, Tschirnhausen, rose');
// 5 genus 1 for a Cassini oval (bicircular quartic with two complex nodes); reducible curves go negative: two lines, two circles
assert.equal(rep('(x^2+y^2)^2-2(x^2-y^2)-0.5').genus, 1);
assert.equal(rep('(x-y)(x+y)').genus, -1); assert.equal(rep('x*y*(x-y)').genus, -2); assert.equal(rep('(x^2+y^2)^2=4x^2').genus, -1);
ok('Cassini oval genus 1; two lines -1, three concurrent lines -2, two touching circles -1 (g = sum of genera - (pieces - 1))');
// 6 higher singularities: y^2 = x^n has delta floor(n/2) at the origin and total (n-1)(n-2)... at infinity
for (const [n, d0] of [[3, 1], [4, 2], [5, 2], [6, 3]]) { const r = rep(`y^2=x^${n}`); assert.equal(r.realSingular.find((a) => a.x === 0 && a.y === 0).delta, d0, `y^2=x^${n}`); }
{ const r = rep('y^2=x^5'); assert.equal(r.genus, 0); const inf = r.singular.find((a) => a.atInfinity); assert.equal(inf.multiplicity, 3); assert.equal(inf.delta, 4); }
ok('y^2 = x^n: delta at the origin floor(n/2); y^2 = x^5 has a triple point of delta 4 at infinity, so genus 6 - 2 - 4 = 0');
// 7 Newton polygon and Puiseux leading terms
{
  const e = (s) => rep(s).realSingular.find((a) => a.x === 0 && a.y === 0).polygon.edges;
  let ed = e('y^2=x^3'); assert.deepEqual(ed[0].exponent, [3, 2]); near(ed[0].roots[0][0], 1, 1e-9, 'coeff');
  ed = e('y^3=x^4'); assert.deepEqual(ed[0].exponent, [4, 3]);
  ed = e('y^2=x^5'); assert.deepEqual(ed[0].exponent, [5, 2]);
  ed = e('(x^2+y^2)^2=4x^2'); assert.deepEqual(ed[0].exponent, [2, 1]); assert.deepEqual(ed[0].roots.map((z) => Math.round(z[0] * 100) / 100).sort(), [-0.5, 0.5]);
  ed = e('y^2=x^2(x-1)'); assert.deepEqual(ed[0].exponent, [1, 1]); assert.ok(ed[0].roots.every((z) => Math.abs(z[0]) < 1e-9 && Math.abs(Math.abs(z[1]) - 1) < 1e-9));
}
ok('Newton polygon exponents: y^2=x^3 -> y ~ x^(3/2); y^3=x^4 -> x^(4/3); y^2=x^5 -> x^(5/2); touching circles -> x = +-y^2/2; acnode y = +-i x');
// 8 Bezout: total with multiplicity = d1*d2, with the real ones seen
{
  const B = (a, b) => A.bezout(A.parsePoly(a), A.parsePoly(b));
  let r = B('x^2/4+y^2=1', 'x^2+y^2/4=1'); assert.equal(r.counted, 4); assert.equal(r.realFinite, 4);
  r = B('x^2+y^2=1', 'y=x'); assert.equal(r.counted, 2); assert.equal(r.realFinite, 2); near(Math.abs(r.points[0].x), Math.SQRT1_2, 1e-9, 'x');
  r = B('x^2+y^2=1', 'x^2+y^2=4'); assert.equal(r.counted, 4); assert.equal(r.real, 0); assert.equal(r.atInfinity, 4); assert.deepEqual(r.points.map((p) => p.multiplicity), [2, 2]);
  r = B('(x-1)^2+y^2=1', '(x+1)^2+y^2=1'); assert.equal(r.counted, 4); assert.equal(r.realFinite, 2); assert.equal(r.points.find((p) => p.real).multiplicity, 2);
  r = B('x^2+y^2=1', 'y=x^2'); assert.equal(r.counted, 4); assert.equal(r.realFinite, 2); assert.equal(r.complex, 2);
  r = B('x^3+y^3=3xy', 'y^2=x^3-x'); assert.equal(r.counted, 9); assert.equal(r.realFinite, 7); assert.equal(r.complex, 2);
  r = B('y^2=x^3', 'y=0'); assert.equal(r.counted, 3); assert.equal(r.points.length, 1);
  r = B('y=0', 'y=1'); assert.equal(r.counted, 1); assert.equal(r.atInfinity, 1);
  r = B('x^4+y^4=1', 'x^2+y^2=1.5'); assert.equal(r.counted, 8); assert.equal(r.real, 0);
  r = B('y^2=x^2(x+1)', 'y=x'); assert.equal(r.counted, 3);
}
ok("Bezout: d1*d2 points with multiplicity every time (ellipses 4/4 real, circle+line 2, concentric circles 0 real: 4 at the circular points, tangent circles 2+1+1, two cubics 9 with 7 real, cubic+tangent line 3, parallel lines 1 at infinity, quartics 8 complex)");
// 9 repeated or shared pieces are detected instead of counted wrongly
assert.ok(A.hasRepeatedFactor(A.parsePoly('(x-y)^2'))); assert.ok(A.hasRepeatedFactor(A.parsePoly('x^2*y^2'))); assert.ok(!A.hasRepeatedFactor(A.parsePoly('x^3+y^3=3xy')));
assert.ok(rep('(x-y)^2').many);
assert.ok(A.bezout(A.parsePoly('x^2+y^2=1'), A.parsePoly('x^2+y^2=1')).shared); assert.ok(A.bezout(A.parsePoly('x*(y-1)'), A.parsePoly('x*(y+1)')).shared); assert.ok(!A.shareComponent(A.parsePoly('x^2+y^2=1'), A.parsePoly('y=x')));
ok('repeated factors and shared components are detected (no false counts)');
// 10 root finder
{ const r = A.polyRoots([[-6, 0], [11, 0], [-6, 0], [1, 0]]).map((z) => z[0]).sort(); near(r[0], 1, 1e-9, 'r1'); near(r[1], 2, 1e-9, 'r2'); near(r[2], 3, 1e-9, 'r3'); }
near(A.evalReal(A.parsePoly('x^3+y^3-3xy'), 1.5, 1.5), 2 * 3.375 - 6.75, 1e-12, 'eval');
ok('polynomial root finder: (z-1)(z-2)(z-3); evaluation of the folium at (1.5, 1.5)');
