// Checks for src/lib/sci/continued-fractions.ts against published values.
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/continued-fractions.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
const S = (t) => t.map(String).join(',');
// 1 rationals: 415/93 = [4;2,6,7] (Wikipedia); 355/113 = [3;7,16]; 3/1 = [3]; -7/3 = [-3;1,2]; the two forms
assert.equal(S(C.cfRational(415n, 93n)), '4,2,6,7'); assert.equal(S(C.cfRational(355n, 113n)), '3,7,16'); assert.equal(S(C.cfRational(3n, 1n)), '3'); assert.equal(S(C.cfRational(-7n, 3n)), '-3,1,2');
assert.equal(S(C.altForm([4n, 2n, 6n, 7n])), '4,2,6,6,1'); const e = C.evalCF([4n, 2n, 6n, 6n, 1n]); assert.deepEqual([e.p, e.q], [415n, 93n]);
ok('415/93 = [4;2,6,7] = [4;2,6,6,1], 355/113 = [3;7,16], -7/3 = [-3;1,2]');
// 2 sqrt: sqrt2=[1;2 repeating], sqrt3=[1;1,2], sqrt7=[2;1,1,1,4], sqrt13=[3;1,1,1,1,6], sqrt61 period 11
assert.equal(S(C.cfSqrt(2n).period), '2'); assert.equal(S(C.cfSqrt(3n).period), '1,2'); assert.equal(S(C.cfSqrt(7n).period), '1,1,1,4'); assert.equal(S(C.cfSqrt(13n).period), '1,1,1,1,6'); assert.equal(C.cfSqrt(61n).period.length, 11); assert.ok(C.cfSqrt(49n).square);
assert.equal(S(C.sqrtTerms(2n, 6)), '1,2,2,2,2,2');
ok('sqrt(2), sqrt(3), sqrt(7), sqrt(13) periods; sqrt(61) has period 11; squares have none');
// 3 Pell: x^2-ny^2=1 smallest solutions
const P = { 2: [3, 2], 3: [2, 1], 7: [8, 3], 13: [649, 180], 61: ['1766319049', '226153980'], 109: ['158070671986249', '15140424455100'] };
for (const [k, [x, y]] of Object.entries(P)) { const r = C.pell(BigInt(k)); assert.equal(r.x.toString(), String(x), 'pell x ' + k); assert.equal(r.y.toString(), String(y)); assert.equal(r.x * r.x - BigInt(k) * r.y * r.y, 1n); }
ok('Pell: (3,2), (2,1), (8,3), (649,180), (1766319049, 226153980), n = 109 too');
// 4 constants: e = [2;1,2,1,1,4,1,1,6,...], pi = [3;7,15,1,292,1,1,1,2,1,3,1,14,2,1,1,2,2,2,2,1,84], phi all ones, cube root 2 = [1;3,1,5,1,1,4,1,1,8,1,14,1,10,2,1,4,12,2,3,2,1,3,4,1,1,2,14,3]
const ee = C.constantTerms('e', 100).terms.slice(0, 20).map(Number); assert.deepEqual(ee, [2, 1, 2, 1, 1, 4, 1, 1, 6, 1, 1, 8, 1, 1, 10, 1, 1, 12, 1, 1]);
const pi = C.constantTerms('pi', 100).terms.slice(0, 22).map(Number); assert.deepEqual(pi, [3, 7, 15, 1, 292, 1, 1, 1, 2, 1, 3, 1, 14, 2, 1, 1, 2, 2, 2, 2, 1, 84]);
assert.ok(C.constantTerms('phi', 100).terms.slice(0, 40).every((a) => a === 1n));
assert.deepEqual(C.constantTerms('cbrt2', 100).terms.slice(0, 12).map(Number), [1, 3, 1, 5, 1, 1, 4, 1, 1, 8, 1, 14]);
assert.deepEqual(C.constantTerms('ln2', 100).terms.slice(0, 12).map(Number), [0, 1, 2, 3, 1, 6, 3, 1, 1, 2, 1, 1]);
ok('e, pi, golden ratio, cube root of 2, ln 2 expansions (computed, not typed in)');
// 5 convergents of pi: 3, 22/7, 333/106, 355/113, 103993/33102 ; error of 355/113 = 2.667e-7
const cp = C.convergents(C.constantTerms('pi', 100).terms); assert.deepEqual(cp.slice(0, 5).map((c) => `${c.p}/${c.q}`), ['3/1', '22/7', '333/106', '355/113', '103993/33102']);
const x = C.parseNumber('3.14159265358979323846264338327950288419716939937510'); near(C.approxError(x, 355n, 113n), 2.667e-7, 1e-9, 'err');
ok('convergents of pi: 22/7, 333/106, 355/113, 103993/33102; |pi - 355/113| = 2.667e-7');
// 6 best approximation with denominator <= 100 of pi: 311/99 (semiconvergent, not a convergent); <=113: 355/113; <= 10: 22/7
assert.equal(String(C.bestApprox(x, 10n).p), '22'); const b100 = C.bestApprox(x, 100n); assert.equal(`${b100.p}/${b100.q}`, '311/99'); assert.equal(String(C.bestApprox(x, 113n).p), '355');
// brute-force check for q <= 200
let best = null, be = Infinity; for (let q = 1n; q <= 200n; q++) { const p = (x.p * q * 2n + x.q) / (2n * x.q); const er = C.approxError(x, p, q); if (er < be) { be = er; best = [p, q]; } }
const b200 = C.bestApprox(x, 200n); assert.ok(C.approxError(x, b200.p, b200.q) <= be * (1 + 1e-9));
ok('best approximations of pi: 22/7 (q<=10), 311/99 (q<=100), 355/113 (q<=113); matches brute force to q<=200');
// 7 Farey / Stern-Brocot: |F_n| = 1 + sum phi; F_5 = 0/1 1/5 1/4 1/3 2/5 1/2 3/5 2/3 3/4 4/5 1/1; neighbours ad-bc = 1
assert.equal(C.farey(5).map((f) => f.join('/')).join(' '), '0/1 1/5 1/4 1/3 2/5 1/2 3/5 2/3 3/4 4/5 1/1'); assert.equal(C.farey(10).length, 33); assert.equal(C.farey(30).length, 1 + Array.from({ length: 30 }, (_, i) => C.eulerPhi(i + 1)).reduce((a, b) => a + b));
const f = C.farey(12); for (let i = 0; i + 1 < f.length; i++) assert.equal(f[i + 1][0] * f[i][1] - f[i][0] * f[i + 1][1], 1);
assert.equal(C.sternBrocotPath(5n, 3n), 'RLR'); assert.deepEqual(C.pathRuns(C.sternBrocotPath(415n + 0n, 93n)), [4, 2, 6, 6]);
ok('Farey F_5, |F_10| = 33, neighbours have determinant 1; Stern-Brocot path of 5/3 is RLR, runs = continued fraction');
// 8 Gauss-Kuzmin: P(1)=0.41504, P(2)=0.16993, P(3)=0.09311; sums to 1
near(C.gaussKuzmin(1), 0.4150375, 1e-6, 'GK1'); near(C.gaussKuzmin(2), 0.1699250, 1e-6, 'GK2'); near(C.gaussKuzmin(3), 0.0931094, 1e-6, 'GK3');
let tot = 0; for (let m = 1; m < 200000; m++) tot += C.gaussKuzmin(m); near(tot, 1, 1e-5, 'sum');
ok('Gauss-Kuzmin 41.50%, 16.99%, 9.31%, total 1');
// 9 Khinchin 2.6854520010653064 and Levy 3.2758229187218
near(C.KHINCHIN, 2.6854520010653064, 1e-15, 'K'); near(C.khinchinSeries(2e5), 2.685452, 2e-5, 'K series'); near(C.LEVY, 3.2758229187218, 1e-9, 'Levy');
ok('Khinchin 2.685452 (series agrees) and Levy 3.275823');
// 10 statistics from digits: pi's first terms: geometric mean near Khinchin, q^(1/n) near Levy (many terms from 400 digits)
const pt = C.constantTerms('pi', 600).terms; assert.ok(pt.length > 200); near(C.geometricMean(pt), 2.68, 0.35, 'GM'); near(C.levyEstimate(pt), 3.2758, 0.2, 'Levy est');
const h = C.histogram(pt, 5); assert.ok(h.counts[0] / h.total > 0.3 && h.counts[0] / h.total < 0.5);
const rt = C.cfRational(...(() => { const r = C.randomDecimal(7, 800); return [r.p, r.q]; })()); near(C.levyEstimate(rt), 3.2758, 0.25, 'rand levy');
ok('statistics of pi and a random decimal match Khinchin, Levy and Gauss-Kuzmin');
// 11 parsing and edge cases
assert.deepEqual(Object.values(C.parseNumber('0.75')), [3n, 4n]); assert.deepEqual(Object.values(C.parseNumber('-2.5e-1')), [-1n, 4n]); assert.deepEqual(Object.values(C.parseNumber('6/4')), [3n, 2n]);
assert.throws(() => C.parseNumber('abc')); assert.throws(() => C.parseNumber('1/0')); assert.equal(S(C.cfRational(0n, 5n)), '0');
ok('exact parsing of decimals and fractions; errors for junk and 1/0');
console.log(n + ' groups passed');
// 12 large inputs: 150-digit square roots and a 2000-digit integer root
assert.equal(C.isqrt(10n ** 400n), 10n ** 200n); assert.equal(C.isqrt(10n ** 400n - 1n), 10n ** 200n - 1n); assert.deepEqual(C.constantTerms('sqrt2', 150).terms.slice(0, 5).map(Number), [1, 2, 2, 2, 2]);
console.log('ok large isqrt');
// 13 (#159) bestApprox says whether it returned a convergent or a semiconvergent; (#160) Legendre bound regression: 2 q |x.p q - p x.q| < x.q, i.e. q^2 |x - p/q| < 1/2
{ const pi = C.parseNumber('3.14159265358979323846264338327950288');
  const a = C.bestApprox(pi, 100n); assert.equal(`${a.p}/${a.q}`, '311/99'); assert.equal(a.kind, 'semiconvergent');
  const b = C.bestApprox(pi, 100n, { convergentsOnly: true }); assert.equal(`${b.p}/${b.q}`, '22/7'); assert.equal(b.kind, 'convergent');
  assert.ok(C.approxError(pi, a.p, a.q) < C.approxError(pi, b.p, b.q));
  assert.equal(C.bestApprox(pi, 113n).kind, 'convergent'); assert.equal(`${C.bestApprox(pi, 113n).p}`, '355');
  assert.equal(C.bestApprox(pi, 10n).kind, 'convergent');
  const X = C.parseNumber('0.584962500721156181453738943947816508'); // log2(3/2)
  for (const [p, q] of [[1n, 2n], [3n, 5n], [7n, 12n], [31n, 53n]]) assert.equal(C.legendre(X, p, q), true, `Legendre certifies ${p}/${q}`);
  for (const [p, q] of [[2n, 3n], [4n, 7n], [10n, 17n]]) assert.equal(C.legendre(X, p, q), false, `Legendre must not certify ${p}/${q}`);
  assert.equal(C.legendre(pi, 22n, 7n), true); assert.equal(C.legendre(pi, 11n, 4n), false); }
console.log('ok bestApprox kind and legendre regression');
