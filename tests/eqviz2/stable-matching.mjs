// #T1804 Stable matching: pure-maths checks. Run with `node tests/eqviz2/stable-matching.mjs`.
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/stable-matching.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  stable-matching: ' + m); };
const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; console.log('PASS  stable-matching: ' + m); };
const R = (pp, rr) => [S.strictRanks(pp, rr.length), S.strictRanks(rr, pp.length)];
// 1 the 3x3 cyclic instance has exactly 3 stable matchings: everyone gets their first choice (proposers), second, or third
const pp3 = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], rr3 = [[1, 2, 0], [2, 0, 1], [0, 1, 2]];
eq(S.galeShapley(pp3, rr3).match, [0, 1, 2], 'cyclic 3x3: proposer-proposing gives every proposer their first choice');
{ const g = S.galeShapley(rr3, pp3).match; ok(g.every((p, r) => rr3[r][0] === p), 'receiver-proposing: every receiver gets their first choice'); }
ok(S.allStable(pp3, rr3).length === 3, 'cyclic 3x3 has exactly 3 stable matchings');
// 2 Gale-Shapley output is stable for 300 random instances of mixed sizes
{ let bad = 0; for (let s = 1; s <= 300; s++) { const k = 2 + (s % 9), { pp, rr } = S.randomInstance(k, k, s), [rp, rrk] = R(pp, rr); if (S.blocking(rp, rrk, S.galeShapley(pp, rr).match).length) bad++; } ok(bad === 0, 'deferred acceptance output is stable for 300 random instances (n = 2 to 10)'); }
// 3 proposer-optimal: every proposer does at least as well as in any stable matching; receivers do worst (n = 5)
{ let good = true; for (let s = 1; s <= 60; s++) { const { pp, rr } = S.randomInstance(5, 5, s), rp = S.strictRanks(pp, 5), rrk = S.strictRanks(rr, 5), g = S.galeShapley(pp, rr).match, all = S.allStable(pp, rr);
  for (const m of all) for (let p = 0; p < 5; p++) if (rp[p][g[p]] > rp[p][m[p]]) good = false;
  for (let r = 0; r < 5; r++) { const worst = Math.max(...all.map((m) => rrk[r][m.indexOf(r)])); if (rrk[r][g.indexOf(r)] !== worst) good = false; } } ok(good, 'proposer-optimal for proposers and receiver-pessimal, 60 random instances (n = 5)'); }
// 4 lattice: join of two stable matchings (each proposer takes the better partner) is stable (Conway); n = 6, seed 167 has 6
{ const { pp, rr } = S.randomInstance(6, 6, 167), all = S.allStable(pp, rr), rp = S.strictRanks(pp, 6), rrk = S.strictRanks(rr, 6); ok(all.length === 6, 'a random 6x6 instance with 6 stable matchings');
  let good = true; for (const a of all) for (const b of all) { const j = a.map((r, p) => (rp[p][r] <= rp[p][b[p]] ? r : b[p])); if (new Set(j).size !== 6 || S.blocking(rp, rrk, j).length) good = false; } ok(good, 'the best-of-two matching of any two stable matchings is stable (lattice join)');
  const L = S.lattice(pp, all); ok(L.covers.length >= 5, `lattice of 6 stable matchings has ${L.covers.length} cover edges`); }
// 5 truthfulness: no proposer gains by lying (n = 4, all permutations, 40 instances); a receiver can
{ let gain = false; for (let s = 1; s <= 40 && !gain; s++) { const { pp, rr } = S.randomInstance(4, 4, s); for (let p = 0; p < 4; p++) if (S.lieSearch(pp, rr, 'proposer', p).gain) gain = true; } ok(!gain, 'no proposer can gain by lying (Dubins-Freedman / Roth), 40 instances x 4 proposers');
  const { pp, rr } = S.randomInstance(4, 4, 96), o = S.lieSearch(pp, rr, 'receiver', 1); ok(o.gain && o.bestRank < o.honestRank, 'a receiver can do better by lying (seed 96: rank 1 becomes rank 0)'); }
// 6 stable roommates: the 4-person example has no stable matching
{ const pref = [[1, 2, 3], [2, 0, 3], [0, 1, 3], [0, 1, 2]], r = S.roommates(pref); ok(r.all.length === 3 && r.stable.length === 0, 'stable roommates: A:BCD, B:CAD, C:ABD, D:any has no stable matching (3 pairings, all blocked)'); }
{ const pref = S.randomRoommates(6, 13), r = S.roommates(pref); ok(r.stable.length === 2, 'a 6-person roommates instance with exactly 2 stable matchings'); }
// 7 hospitals/residents: capacities respected and stable
{ const { pp, rr } = S.randomInstance(9, 3, 4), cap = [3, 3, 3], g = S.galeShapley(pp, rr, cap), rp = S.strictRanks(pp, 3), rrk = S.strictRanks(rr, 9); ok(g.holds.every((h, i) => h.length <= cap[i]) && S.blocking(rp, rrk, g.match, cap).length === 0 && g.match.every((m) => m >= 0), '9 residents, 3 hospitals with 3 seats each: all placed, within capacity, stable'); }
{ const { pp, rr } = S.randomInstance(9, 3, 5), cap = [2, 2, 2], g = S.galeShapley(pp, rr, cap), rp = S.strictRanks(pp, 3), rrk = S.strictRanks(rr, 9); ok(g.match.filter((m) => m < 0).length === 3 && S.blocking(rp, rrk, g.match, cap).length === 0, '9 residents for 6 seats: exactly 3 left out, still stable'); }
// 8 proposals: average number is below n H_n (coupon-collector bound) and above n
{ let tot = 0, N = 200, k = 60; for (let s = 1; s <= N; s++) { const { pp, rr } = S.randomInstance(k, k, 900 + s); tot += S.galeShapley(pp, rr).proposals; } const avg = tot / N, H = Array.from({ length: k }, (_, i) => 1 / (i + 1)).reduce((a, b) => a + b); ok(avg > k && avg < k * H, `average proposals for n = 60 is ${avg.toFixed(1)}, between n and n H_n = ${(k * H).toFixed(1)}`); }
// 9 ties: weak stability is the weakest; strong and super add blocking pairs. Proposers A,B; receivers x,y. A: (x y); B: x y. x: A B; y: (A B)
{ const rp = [[0, 0], [0, 1]], rrk = [[0, 1], [0, 0]], m = [1, 0]; // A-y, B-x
  ok(S.blocking(rp, rrk, m, undefined, 'weak').length === 0, 'with ties: matching A-y, B-x has no weak blocking pair');
  ok(S.blocking(rp, rrk, m, undefined, 'strong').length === 1 && S.blocking(rp, rrk, m, undefined, 'super').length >= 1, 'but A and x form a strong blocking pair (A is indifferent, x strictly prefers A to B), so it is not strongly stable'); }
console.log(`${n} checks passed`);
