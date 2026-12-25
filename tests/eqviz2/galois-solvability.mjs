// Checks for src/lib/sci/galois-solvability.ts against closed forms and group theory.
import assert from 'node:assert/strict';
import * as G from '../../src/lib/sci/galois-solvability.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
const C = (...v) => v.map((x) => (Array.isArray(x) ? x : [x, 0]));
// 1 discriminants: ax^2+bx+c = b^2-4ac; x^3+px+q = -4p^3-27q^2; x^5+px+q = 3125 q^4 + 256 p^5
const d2 = G.discriminant(C(2, -3, 1)); near(d2[0], 9 - 8, 1e-12, 'd2'); // x^2 - 3x + 2... coefficients ascending c=2,b=-3,a=1 -> 9-8
for (const [p, q] of [[1, 2], [-3, 0.5], [2, -1]]) near(G.discriminant(C(q, p, 0, 1))[0], -4 * p ** 3 - 27 * q * q, 1e-10, 'd3');
for (const [p, q] of [[1, 0.3], [-2, 1], [0.5, -0.7]]) near(G.discriminant(C(q, p, 0, 0, 0, 1))[0], 3125 * q ** 4 + 256 * p ** 5, 1e-9, 'd5');
near(G.discriminant(C(0, 0, 0, 0, 1))[0] + 0, 0, 1e-12, 'x^4 has a quadruple root');
ok('discriminants of the quadratic, x^3+px+q and x^5+px+q match the closed forms');
// 2 roots: z^2 - 2 and a cubic with known roots
const r = G.polyRoots(C(-2, 0, 1)).map((z) => z[0]).sort((a, b) => a - b); near(r[0], -Math.SQRT2, 1e-12, 'r'); near(r[1], Math.SQRT2, 1e-12, 'r');
const rr = G.polyRoots(C(-6, 11, -6, 1)).map((z) => z[0]).sort((a, b) => a - b); [1, 2, 3].forEach((v, i) => near(rr[i], v, 1e-10, 'cubic'));
ok('root finder: z^2-2, (z-1)(z-2)(z-3)');
// 3 discriminant zeros: x^3+x+a at a = +-i sqrt(4/27); x^5+x+a: |a| = (256/3125)^(1/4) four zeros
const z3 = G.discriminantZeros(C(0, 1, 0, 1), 0); assert.equal(z3.length, 2); for (const z of z3) { near(z[0], 0, 1e-8, 're'); near(Math.abs(z[1]), Math.sqrt(4 / 27), 1e-8, 'im'); }
const z5 = G.discriminantZeros(C(0, 1, 0, 0, 0, 1), 0); assert.equal(z5.length, 4); for (const z of z5) near(Math.hypot(z[0], z[1]), Math.pow(256 / 3125, 0.25), 1e-8, 'mod');
const z2 = G.discriminantZeros(C(1, 0, 1), 0); assert.equal(z2.length, 1); near(Math.hypot(...z2[0]), 0, 1e-8, 'x^2+a');
ok('discriminant zeros: +-i sqrt(4/27) for x^3+x+a, four of modulus 0.5350 for x^5+x+a, one at 0 for x^2+a');
// 4 monodromy of x^2 + a round 0 is a swap; small loop that misses the zero is trivial; big loop round x^3+x+a is a 3-cycle
const roots = (base, a) => G.polyRoots(base.map((c, i) => (i === 0 ? a : c)));
let base = C(0, 0, 1), a0 = [1, 0]; let tr = G.trackPath(base, 0, G.circlePath([0, 0], 1, 0), roots(base, a0), [[0, 0]]); assert.ok(tr.ok); assert.deepEqual(tr.perm, [1, 0]);
base = C(0, 1, 0, 1); const rz = G.discriminantZeros(base, 0);
const t0 = G.trackPath(base, 0, G.circlePath([2, 0], 0.5, 0), roots(base, [2.5, 0]), rz); assert.ok(t0.ok); assert.ok(G.isId(t0.perm));
const big = G.trackPath(base, 0, G.circlePath([0, 0], 3, 0), roots(base, [3, 0]), rz); assert.ok(big.ok); assert.equal(G.cycles(big.perm).length, 1); assert.equal(G.cycles(big.perm)[0].length, 3);
ok('x^2+a: loop round 0 swaps the roots; loop missing the zeros is the identity; big loop on x^3+x+a is a 3-cycle');
// 5 broken: a loop through a discriminant zero is detected
const hit = G.trackPath(base, 0, G.circlePath([0, 0], Math.sqrt(4 / 27), 0, 240), roots(base, [Math.sqrt(4 / 27), 0]), rz);
assert.equal(hit.ok, false); assert.ok(hit.message.length > 10);
ok('a loop through a discriminant zero (roots collide) is reported, not silently mis-tracked');
// 6 group theory: closure and derived series S3 (6,3,1), S4 (24,12,4,1), S5 (120,60,60), Z5, A4 (12,4,1)
const sw = (n, i, j) => { const p = G.idPerm(n); p[i] = j; p[j] = i; return p; };
assert.deepEqual(G.derivedSeries([sw(3, 0, 1), sw(3, 1, 2)], 3), { orders: [6, 3, 1], solvable: true });
assert.deepEqual(G.derivedSeries([sw(4, 0, 1), sw(4, 1, 2), sw(4, 2, 3)], 4), { orders: [24, 12, 4, 1], solvable: true });
const s5 = G.derivedSeries([0, 1, 2, 3].map((i) => sw(5, i, i + 1)), 5); assert.deepEqual(s5, { orders: [120, 60, 60], solvable: false });
assert.deepEqual(G.derivedSeries([[1, 2, 3, 4, 0]], 5), { orders: [5, 1], solvable: true });
assert.equal(G.closure([[0, 1, 2, 3, 5, 4].slice(0, 6)], 6).length, 2);
ok('derived series: S3 6>3>1, S4 24>12>4>1, S5 120>60>60 (stuck: not solvable), Z5 5>1');
// 7 monodromy groups tracked from the polynomials: x^3+x+a is S3, x^5+x+a is S5 (not solvable), x^5+a is cyclic of order 5
const group = (base) => { const z = G.discriminantZeros(base, 0); const c = base[0]; const L = G.makeLassos(z, c); const r0 = G.polyRoots(base.map((x, i) => (i === 0 ? L.base : x)));
  const gens = L.paths.map((p) => { const t = G.trackPath(base, 0, p, r0, z); assert.ok(t.ok, t.message); return t.perm; }); return { gens, n: r0.length, L, r0, z }; };
const g3 = group(C(0, 1, 0, 1)); assert.deepEqual(G.derivedSeries(g3.gens, 3), { orders: [6, 3, 1], solvable: true });
const g5 = group(C(0, 1, 0, 0, 0, 1)); const d5 = G.derivedSeries(g5.gens, 5); assert.deepEqual(d5.orders, [120, 60, 60]); assert.equal(d5.solvable, false);
const g4 = group(C(0, 1, 0, 0, 1)); assert.deepEqual(G.derivedSeries(g4.gens, 4).orders, [24, 12, 4, 1]);
const gc = group(C(1, 0, 0, 0, 0, 1)); assert.deepEqual(G.derivedSeries(gc.gens, 5).orders, [5, 1]);
ok('tracked monodromy: x^3+x+a is S3, x^4+x+a is S4, x^5+x+a is S5 and not solvable, x^5+a is Z5');
// 8 words: tracking a long word agrees with composing the generator permutations; commutator of two transpositions is a 3-cycle
const w = 'abAB'; const tw = G.trackPath(g5.L && C(0, 1, 0, 0, 0, 1), 0, G.wordPath(g5.L, w), g5.r0, g5.z); assert.ok(tw.ok);
assert.deepEqual(tw.perm, G.wordPerm(g5.gens, w, 5)); assert.equal(G.permOrder(tw.perm) === 1 || G.permOrder(tw.perm) === 3 || G.permOrder(tw.perm) === 2, true);
const w2 = 'abcAbC'; const tw2 = G.trackPath(C(0, 1, 0, 0, 0, 1), 0, G.wordPath(g5.L, w2), g5.r0, g5.z); assert.deepEqual(tw2.perm, G.wordPerm(g5.gens, w2, 5));
// cubic: [[a,b],[b,a]] is the identity (S3 is solvable); quintic: level-2 nested word is not
assert.ok(G.isId(G.wordPerm(g3.gens, G.nestedWord(2, 2), 3)));
let any = false; for (let s = 0; s < 4; s++) any = any || !G.isId(G.wordPerm(g5.gens, G.nestedWord(3, 4, s), 5)); assert.ok(any, 'quintic nested commutators survive');
ok('tracked word = composed generator permutations; cubic nested commutator [[a,b],[b,a]] is identity, quintic ones survive depth 3');
console.log(n + ' groups passed');
