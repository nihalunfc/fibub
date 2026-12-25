// Checks for src/lib/sci/p-adic-numbers.ts against sympy (multiplicity, sqrt_mod, factorint), brute-force root counts
// modulo p^k, an independent Newton-polygon hull, and exact Fraction series for exp and log reduced mod p^N
// (numbers in p-adic-numbers.ref.json made by a script). Run with `node tests/research2/p-adic-numbers.mjs`.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/p-adic-numbers.ts';
const R = JSON.parse(readFileSync(new URL('./p-adic-numbers.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
// 1 valuations and expansions (40 digits) against python's modular arithmetic
for (const c of R.exp) { const x = P.parseRational(c.x), e = P.expand(x, c.p, 40); ok(P.val(x, c.p) === c.v && e.v === c.v && JSON.stringify(e.digits) === JSON.stringify(c.digits), `${c.x} in Q_${c.p}: valuation ${c.v} and 40 digits match`); }
// 2 periodicity: 1/3 in Q_5 has digits 2,3,1,3,1,3...; -1 in Z_7 is all sixes
{ const e = P.expand(P.parseRational('1/3'), 5, 30); ok(e.period === 2 && e.pre === 1 && e.digits.slice(0, 6).join('') === '231313', '1/3 in Z_5: 2 then the block 31 repeating (pre-period 1, period 2)'); }
{ const e = P.expand(P.parseRational('-1'), 7, 20); ok(e.digits.every((d) => d === 6) && e.period === 1 && P.expansionText(e, 7, 5).text === '…66666', '-1 in Z_7 is ...6666 (period 1)'); }
{ const e = P.expand(P.parseRational('1/7'), 7, 5); ok(e.v === -1 && P.absText(P.parseRational('1/7'), 7).text === '7', '|1/7|_7 = 7'); }
// 3 Hensel lifting of sqrt(2) in Z_7 against sympy.sqrt_mod
{ const f = P.parsePoly('x^2 - 2'), roots = P.rootsModP(f, 7), r3 = roots.find((r) => r.r === 3n), nl = P.newtonLift(f, 7, 3n, 40);
  ok(roots.length === 2 && nl.root === BigInt(R.sqrt2_7_3), 'sqrt(2) in Z_7 (root 3 mod 7) lifted by Newton to 40 digits equals sympy.sqrt_mod');
  ok(nl.steps.map((s) => s.k).join() === '1,2,4,8,16,32,40' && nl.steps.every((s) => s.vf >= s.k), 'Newton lifting doubles the number of correct digits: 1, 2, 4, 8, 16, 32, 40');
  ok(P.evalPoly(f, nl.root, 7n ** 40n) === 0n && !!r3, 'f(root) = 0 mod 7^40'); }
// 4 digit-by-digit root counts against brute force
for (const t of R.tree) { const got = P.liftTree(t.f.map(BigInt).reverse().reverse(), t.p, t.counts.length).map((l) => l.count); ok(JSON.stringify(got) === JSON.stringify(t.counts), `roots mod p^k of ${P.polyStr(t.f.map(BigInt))} for p = ${t.p}, k = 1..${t.counts.length}: ${got.join(', ')}`); }
// 5 Newton polygons against an independent hull
for (const t of R.np) { const np = P.newtonPolygon(t.f.map(BigInt), t.p), got = np.segments.map((s) => [s.x0, s.x1, s.slopeText.includes('/') ? s.slopeText : s.slopeText + '/1'].slice(0, 3)), want = t.segs.map((s) => [s[0], s[1], s[2].includes('/') ? s[2] : s[2] + '/1']); ok(JSON.stringify(got) === JSON.stringify(want), `Newton polygon of ${P.polyStr(t.f.map(BigInt))} at p = ${t.p}: ${np.segments.map((s) => `slope ${s.slopeText} over ${s.roots}`).join('; ')}`); }
// 6 exp, log and log of units against exact Fraction series
for (const c of R.expl) ok(P.expP(P.parseRational(c.x), c.p, c.N).residue === BigInt(c.exp), `exp(${c.x}) in Z_${c.p} to ${c.N} digits`);
for (const c of R.logl) ok(P.log1p(P.parseRational(c.x), c.p, c.N).residue === BigInt(c.log), `log(1 + ${c.x}) in Z_${c.p} to ${c.N} digits`);
for (const c of R.logu) ok(P.logUnit(P.parseRational(c.y), c.p, c.N).residue === BigInt(c.log), `log(${c.y}) in Z_${c.p} (unit) to ${c.N} digits`);
{ const x = P.parseRational('25'), y = P.expP(x, 5, 30).residue, l = P.log1p(x, 5, 30).residue, M = 5n ** 30n; ok(((P.expP(P.q(l, 1n), 5, 30).residue - (1n + 25n)) % M + M) % M === 0n, 'exp(log(1 + 25)) = 26 in Z_5'); void y; }
{ const a = P.parseRational('5'), b = P.parseRational('10'), ab = P.qsub(P.qmul(P.qadd(a, P.q(1n)), P.qadd(b, P.q(1n))), P.q(1n)), M = 5n ** 25n; ok((P.log1p(a, 5, 25).residue + P.log1p(b, 5, 25).residue - P.log1p(ab, 5, 25).residue) % M === 0n, 'log(ab) = log a + log b: log(6) + log(11) = log(66) in Z_5'); }
// 7 product formula, ultrametric tree, rational reconstruction
for (const c of R.pf) { const r = P.productFormula(P.parseRational(c.x)); ok(JSON.stringify(Object.fromEntries(r.rows.map((x) => [x.p, x.v]))) === JSON.stringify(c.v), `valuations of ${c.x} at every prime match sympy.factorint`); }
{ const xs = [1, 2, 3, 4, 10, 28].map((n) => P.q(BigInt(n))), t = P.distanceTree(xs, 3, 3); ok(t.ultrametric && t.dist[0][3] === 1 / 3 && t.dist[0][5] === 1 / 27 && t.dist[0][1] === 1, 'distance tree: |1-4|_3 = 1/3, |1-28|_3 = 1/27, |1-2|_3 = 1; ultrametric inequality holds'); }
{ const r = P.digitsToRational('…4444444', 5); ok(r.fraction && r.fraction.n === -1n && r.fraction.d === 1n, '...4444444 in base 5 is -1'); const e = P.expand(P.parseRational('-5/12'), 7, 40), M = 7n ** 40n; const rr = P.ratRecon(P.residue(P.parseRational('-5/12'), 7, 40), M); ok(rr && rr.n === -5n && rr.d === 12n, 'rational reconstruction recovers -5/12 from 40 digits'); void e; }
// 8 edge cases
{ let m = ''; try { P.expand(P.parseRational('1/3'), 9, 5); } catch (e) { m = e.message; } ok(/not a prime/.test(m), 'a non-prime p gives a friendly message'); }
{ let m = ''; try { P.expP(P.parseRational('3'), 5, 10); } catch (e) { m = e.message; } ok(/converges/.test(m), 'exp outside its disc of convergence gives a friendly message'); }
{ let m = ''; try { P.parseRational('1/0'); } catch (e) { m = e.message; } ok(/zero/i.test(m), 'division by zero gives a friendly message'); }
{ ok(P.val(P.parseRational('0'), 5) === Infinity && P.absText(P.parseRational('0'), 5).value === 0, 'valuation of 0 is infinity and |0|_p = 0'); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } else console.log('all PASS');
