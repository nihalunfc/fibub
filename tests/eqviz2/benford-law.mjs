// Checks for src/lib/sci/benford-law.ts (node tests/eqviz2/benford-law.mjs)
import assert from 'node:assert/strict';
import * as B from '../../src/lib/sci/benford-law.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const sum = (a) => a.reduce((p, q) => p + q, 0);

// 1. First-digit law: P(1) = log10 2 = 0.30103, P(9) = 0.045757; the nine values sum to 1
near(B.benford1(1), 0.30102999566, 1e-10, 'P(1)'); near(B.benford1(9), 0.04575749056, 1e-10, 'P(9)'); near(sum(B.expected(1)), 1, 1e-14, 'first digits sum to 1');
// 2. Second-digit law (Nigrini's table): 0 -> 0.11968, 1 -> 0.11389, 5 -> 0.09668, 9 -> 0.08500; sums to 1
near(B.benford2(0), 0.11968, 5e-6, 'P2(0)'); near(B.benford2(1), 0.11389, 5e-6, 'P2(1)'); near(B.benford2(5), 0.09668, 5e-6, 'P2(5)'); near(B.benford2(9), 0.08500, 5e-6, 'P2(9)'); near(sum(B.expected(2)), 1, 1e-14, 'second digits sum to 1');
// 3. First-two-digit law: P(10) = log10(1.1) = 0.041393, P(99) = 0.004365; sums to 1
near(B.benford12(10), 0.04139268516, 1e-10, 'P(10)'); near(B.benford12(99), 0.00436480540, 1e-10, 'P(99)'); near(sum(B.expected(12)), 1, 1e-13, 'two-digit sum');
// 4. Leading-digit extraction is robust at powers of ten and agrees with the text: 1000 -> 1, 999.9 -> 9 and 9, 0.0314 -> 3, 1, 2^10 = 1024 -> 1, 0
ok(B.lead(Math.log10(1000), 1) === 1, '1000 starts with 1'); ok(B.lead(Math.log10(999.9), 1) === 9, '999.9'); ok(B.lead(Math.log10(0.0314), 12) === 31, '0.0314 -> 31'); ok(B.lead(10 * Math.log10(2), 12) === 10, '1024 -> 10'); ok(B.lead(Math.log10(1e-5), 1) === 1, '1e-5');
// 5. Chi-square critical values: df = 8, 15.507 gives p = 0.05 and 20.090 gives 0.01; df = 89, 112.02 gives 0.05
near(B.chiSquareP(15.507, 8), 0.05, 2e-4, 'chi2 8 df 5%'); near(B.chiSquareP(20.09, 8), 0.01, 2e-5, 'chi2 8 df 1%'); near(B.chiSquareP(112.02, 89), 0.05, 2e-4, 'chi2 89 df 5%');
// 6. Benford sequences conform: 2^n (n = 1..1000), Fibonacci, 1000 factorial terms, log-uniform data
for (const [name, v] of [['2^n', B.seq.powers(2, 1000)], ['Fibonacci', B.seq.fibonacci(1000)], ['n!', B.seq.factorial(1000)], ['log-uniform', B.seq.logUniform(5000, 5)]]) { const f = B.fit(v, 1); ok(f.mad < 0.006 && f.p > 0.05, `${name}: MAD ${f.mad}, p ${f.p}`); }
// 7. Known Fibonacci / power facts: the first 100 powers of 2 have leading digit 1 thirty times (2, ..., counted directly: 1, 1024, ...) -> 30 of 100 is the textbook count
{ const c = B.counts(B.seq.powers(2, 100), 1); ok(c[0] === 30, 'powers of 2 up to 2^100 with leading digit 1: ' + c[0]); ok(c.reduce((p, q) => p + q, 0) === 100, 'all counted'); }
// 8. Sequences that are NOT Benford: n^2, primes up to 1e6, uniform 1..999, heights ~ N(170, 10)
for (const [name, v] of [['squares', B.seq.squares(1000)], ['primes', B.seq.primes(1e6)], ['uniform', B.seq.uniform(1000, 1, 999)], ['heights', B.seq.normal(1000, 170, 10)]]) { const f = B.fit(v, 1); ok(f.mad > 0.015 && f.p < 0.001 && f.level === 'bad', `${name} fails: MAD ${f.mad}, p ${f.p}`); }
ok(B.seq.primes(100).length === 25 && B.seq.primes(1e6).length === 78498, 'prime counts pi(100) = 25 and pi(10^6) = 78498');
// 9. Scale invariance: multiplying 2^n by 2.7 or 0.001 keeps it conforming; multiplying the heights does not rescue them
{ const v = B.seq.powers(2, 1000); for (const k of [2.7, 0.001, 1234.5, Math.PI]) { const f = B.fit(B.scaled(v, k), 1); ok(f.mad < 0.006, `2^n times ${k}: MAD ${f.mad}`); } ok(B.fit(B.scaled(B.seq.normal(1000, 170, 10), 3.7), 1).level === 'bad', 'scaling does not fix capped data'); }
// 10. Second digit and first two digits of 2^n conform too
ok(B.fit(B.seq.powers(2, 1000), 2).mad < 0.008 && B.fit(B.seq.powers(2, 1000), 12).mad < 0.0012, 'second and first-two digits of 2^n');
// 11. Pasted text: separators, thousands commas, money signs, bad words and zeros
{ const r = B.parseNumbers('1,234.5 2 3;4\n5,6 abc 0 -7 $8'); ok(r.used === 8 && r.skipped === 1 && r.zeros === 1, `parse ${r.used}/${r.skipped}/${r.zeros}`); near(r.logs[0], Math.log10(1234.5), 1e-12, '1,234.5 is one number'); near(r.logs[6], Math.log10(7), 1e-12, 'sign dropped'); }
// 12. Constants of nature (39 values spanning more than 70 decades) fit by chi-square, and unit changes (x 1000, x 0.01) keep the first-digit shape
{ const v = Float64Array.from(B.CONSTANTS.map((c) => Math.log10(c[1]))); ok(B.decades(v) > 70, 'decades ' + B.decades(v)); const f = B.fit(v, 1); ok(f.p > 0.05, 'constants chi-square p ' + f.p); const g = B.fit(B.scaled(v, 1000), 1); ok(g.p > 0.01, 'constants in other units: p ' + g.p); }
// 13. Empty data never gives NaN verdicts
{ const f = B.fit(new Float64Array(0), 1); ok(f.n === 0 && f.verdict === 'no numbers' && f.observed.every((x) => x === 0), 'empty data'); }
console.log(`benford-law: ${n} checks passed`);
