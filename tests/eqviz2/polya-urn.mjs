// Checks for src/lib/sci/polya-urn.ts (node tests/eqviz2/polya-urn.mjs)
import assert from 'node:assert/strict';
import * as P from '../../src/lib/sci/polya-urn.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. special function values: Gamma(1/2) = sqrt(pi), Gamma(5) = 24, B(2,3) = 1/12
near(Math.exp(P.lgamma(0.5)), Math.sqrt(Math.PI), 1e-13, 'Gamma(1/2)'); near(Math.exp(P.lgamma(5)), 24, 1e-10, 'Gamma(5)'); near(Math.exp(P.lbeta(2, 3)), 1 / 12, 1e-14, 'B(2,3)');
// 2. Beta moments and density
near(P.betaMean(2, 3), 0.4, 1e-15, 'Beta(2,3) mean'); near(P.betaVar(2, 3), 0.04, 1e-15, 'Beta(2,3) variance'); near(P.betaPdf(0.5, 2, 2), 1.5, 1e-12, 'Beta(2,2) density at 1/2'); near(P.betaPdf(0.3, 1, 1), 1, 1e-12, 'Beta(1,1) is flat');
{ let s = 0; const N = 20000; for (let i = 0; i < N; i++) s += P.betaPdf((i + 0.5) / N, 2.5, 1.5) / N; near(s, 1, 1e-3, 'Beta(2.5, 1.5) density integrates to 1'); }
// 3. Laplace: from one red and one blue ball, the number of red draws in n draws is uniform on 0 .. n
for (let k = 0; k <= 10; k++) near(P.betaBinomPmf(10, k, 1, 1), 1 / 11, 1e-12, `beta-binomial uniform at k = ${k}`);
{ const N = 220000, cnt = new Array(11).fill(0), r = P.rng(1); for (let i = 0; i < N; i++) cnt[P.runUrn({ r0: 1, b0: 1, same: 1, other: 0, draws: 10 }, r).redDraws]++;
  ok(cnt.every((c) => Math.abs(c / N - 1 / 11) < 5 * Math.sqrt((1 / 11) * (10 / 11) / N)), 'simulated red-draw counts are uniform'); }
// 4. exchangeability: every order with the same number of reds is equally likely; RB and BR both have probability ab / ((a+b)(a+b+c))
near(P.seqProb(2, 3, 1, 'RB'), P.seqProb(2, 3, 1, 'BR'), 1e-15, 'P(RB) = P(BR)'); near(P.seqProb(2, 3, 1, 'RB'), (2 * 3) / (5 * 6), 1e-15, 'P(RB) = 6/30');
{ const seqs = ['RRBB', 'RBRB', 'RBBR', 'BRRB', 'BRBR', 'BBRR']; const ps = seqs.map((s) => P.seqProb(4, 7, 3, s)); ok(ps.every((p) => Math.abs(p - ps[0]) < 1e-15), 'all 6 orders of 2 reds and 2 blues have the same probability'); }
{ let tot = 0; const g = (s) => { if (s.length === 6) { tot += P.seqProb(2, 3, 2, s); return; } g(s + 'R'); g(s + 'B'); }; g(''); near(tot, 1, 1e-12, 'probabilities of all 64 sequences sum to 1'); }
// 5. the limit fraction is Beta(r0/c, b0/c): mean and variance of 4000-draw runs
{ const p = { r0: 2, b0: 3, same: 1, other: 0, draws: 4000 }, m = P.runMany(p, 6000, P.rng(3)), t = P.theory(p);
  ok(t.kind === 'beta' && t.a === 2 && t.b === 3, 'theory says Beta(2, 3)'); near(m.mean, 0.4, 0.01, 'mean of the final fraction'); near(m.sd, 0.2, 0.012, 'sd of the final fraction (sqrt 0.04)'); }
{ const p = { r0: 1, b0: 1, same: 2, other: 0, draws: 3000 }, m = P.runMany(p, 5000, P.rng(4)); near(m.sd ** 2, P.betaVar(0.5, 0.5), 0.006, 'Beta(1/2, 1/2) variance 1/8 when adding 2 balls'); }
// 6. broken: adding balls of the OTHER colour pulls to 1/2 with no random limit (Friedman / Ehrenfest-like)
{ const p = { r0: 9, b0: 1, same: 0, other: 1, draws: 3000 }, m = P.runMany(p, 600, P.rng(5)); ok(P.theory(p).kind === 'half', 'theory: tends to 1/2'); near(m.mean, 0.5, 0.01, 'mean final fraction is 1/2'); ok(m.sd < 0.02, `spread of the final fraction is tiny (${m.sd.toFixed(4)})`); }
{ const p = { r0: 3, b0: 1, same: 2, other: 1, draws: 4000 }, m = P.runMany(p, 600, P.rng(6)); near(m.mean, 0.5, 0.01, 'Friedman urn (add 2 same, 1 other) tends to 1/2'); ok(m.sd < 0.05, 'Friedman urn: not a random limit'); }
ok(P.theory({ r0: 1, b0: 1, same: 0, other: 0, draws: 5 }).kind === 'frozen', 'nothing added: fraction frozen');
ok(P.checkUrn({ r0: 0, b0: 0, same: 1, other: 0, draws: 5 }) !== null && P.checkUrn({ r0: 1, b0: 1, same: 1, other: 0, draws: 5 }) === null, 'empty urn is refused');
// 7. Chinese restaurant process: E[tables] = sum alpha/(alpha + i), about alpha ln(1 + n/alpha); alpha = 0 seats everyone at one table
near(P.expectedTables(1, 100), 5.187377517639621, 1e-12, 'H_100 for alpha = 1'); near(P.expectedTables(0, 50), 1, 0, 'alpha = 0 gives one table'); ok(Math.abs(P.approxTables(1, 100) - 4.6151) < 1e-3, 'approximation alpha ln(1 + n/alpha)');
{ const r = P.rng(7); let tot = 0; const R = 20000; for (let i = 0; i < R; i++) tot += P.runCRP(2, 60, r).sizes.length; near(tot / R, P.expectedTables(2, 60), 0.05, 'simulated mean number of tables, alpha = 2, n = 60'); }
{ const c = P.runCRP(0, 200, P.rng(8)); ok(c.sizes.length === 1 && c.sizes[0] === 200, 'alpha = 0: one table of 200'); const d = P.runCRP(5, 300, P.rng(9)); ok(d.sizes.reduce((p, v) => p + v, 0) === 300 && d.tablesAt[300] === d.sizes.length, 'table sizes add up to the customers'); }
// 8. Ewens sampling formula: for 3 customers and alpha = 1 the seating probabilities are 1/3 (one table), 1/2 (sizes 2 + 1: three ways, each 1/6), 1/6 (three singles)
{ const a = 1; near(P.seatingProb(a, [3]), 2 / 6, 1e-12, 'P(one table of three) = 2!/ (1*2*3) = 1/3'); near(P.seatingProb(a, [2, 1]) * 3, 1 / 2, 1e-12, 'sizes 2 + 1: three seatings share 1/2'); near(P.seatingProb(a, [1, 1, 1]), 1 / 6, 1e-12, 'all apart: 1/6'); }
// 9. broken: with balls added to the other colour the order matters (not exchangeable)
ok(Math.abs(P.seqProb(2, 1, 0, 'RB', 1) - P.seqProb(2, 1, 0, 'BR', 1)) > 0.05, 'other-colour urn: P(RB) differs from P(BR)');
near(P.seqProb(2, 1, 0, 'RB', 1), (2 / 3) * (2 / 4), 1e-15, 'P(RB) = 2/3 * 2/4 when adding one other-colour ball');
console.log(`polya-urn: ${n} checks passed`);
