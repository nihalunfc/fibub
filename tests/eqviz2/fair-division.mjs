// #T1805 Fair division: pure-maths checks. Run with `node tests/eqviz2/fair-division.mjs`.
import assert from 'node:assert/strict';
import * as F from '../../src/lib/sci/fair-division.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  fair-division: ' + m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b})`);
let seed = 11; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rd = () => F.normalise(Array.from({ length: 20 }, () => rnd() ** 3 + 0.01));
const names = ['a', 'b', 'c', 'd', 'e', 'f'];
const covers = (ps) => { const s = ps.slice().sort((p, q) => p.a - q.a); let x = 0; for (const p of s) { if (Math.abs(p.a - x) > 1e-9) return false; x = p.b; } return Math.abs(x - 1) < 1e-9; };
// 1 value and cut are inverse
{ const d = rd(); near(F.val(d, 0, 1), 1, 1e-12, 'a density adds up to 1'); const x = F.cutAt(d, 0.2, 0.3); near(F.val(d, 0.2, x), 0.3, 1e-9, 'cutAt finds the point worth 0.3 from 0.2'); }
// 2 divide and choose: uniform divider cuts at 1/2, chooser takes the side with more value
{ const U = Array(20).fill(1 / 20), R = F.normalise(Array.from({ length: 20 }, (_, i) => (i >= 10 ? 3 : 1))), r = F.divideAndChoose([U, R], names); near(r.cuts[0], 0.5, 1e-12, 'divide and choose: a uniform divider cuts at 1/2'); ok(r.pieces.find((p) => p.owner === 1).a === 0.5, 'the chooser who likes the right half takes it'); const e = F.envyMatrix([U, R], r.pieces); ok(F.envyPairs(e).length === 0 && e[0][0] === 0.5, 'divide and choose is envy-free and the divider gets exactly 1/2'); near(e[1][1], 0.75, 1e-9, 'the chooser gets 3/4 of what they care about'); }
// 3 Selfridge-Conway: envy-free and a partition, 500 random 3-person instances
{ let bad = 0; for (let t = 0; t < 500; t++) { const d = [rd(), rd(), rd()], r = F.selfridgeConway(d, names); if (F.envyPairs(F.envyMatrix(d, r.pieces)).length || !covers(r.pieces)) bad++; } ok(bad === 0, 'Selfridge-Conway is envy-free and uses the whole cake in 500 random instances'); }
// 4 last diminisher: proportional and a partition for n = 2..6
{ let bad = 0; for (let t = 0; t < 300; t++) { const k = 2 + (t % 5), d = Array.from({ length: k }, rd), r = F.lastDiminisher(d, names), m = F.envyMatrix(d, r.pieces); if (!covers(r.pieces) || m.some((row, i) => row[i] < 1 / k - 1e-9)) bad++; } ok(bad === 0, 'last diminisher: everyone gets at least 1/n, n = 2 to 6, 300 instances'); }
// 5 lone divider: proportional for 3 people; and it is not always envy-free
{ let bad = 0, fallback = 0; for (let t = 0; t < 400; t++) { const d = [rd(), rd(), rd()], r = F.loneDivider(d, names), m = F.envyMatrix(d, r.pieces); if (r.log.some((l) => l.includes('only like piece'))) fallback++; if (!covers(r.pieces) || m.some((row, i) => row[i] < 1 / 3 - 1e-9)) bad++; } ok(bad === 0, `Steinhaus lone divider: everyone gets at least 1/3 in 400 instances (${fallback} needed the divide-and-choose fallback)`); }
// 6 proportional but not envy-free: last diminisher with 3 people can leave envy
{ let envy = 0; for (let t = 0; t < 400; t++) { const d = [rd(), rd(), rd()], r = F.lastDiminisher(d, names); if (F.envyPairs(F.envyMatrix(d, r.pieces)).length) envy++; } ok(envy > 0, `last diminisher left someone envious in ${envy} of 400 instances: proportional is weaker than envy-free`); }
// 7 round robin is EF1
{ let bad = 0; for (let t = 0; t < 600; t++) { const p = 2 + (t % 3), g = 3 + (t % 6), v = Array.from({ length: p }, () => Array.from({ length: g }, () => Math.floor(rnd() * 20))), r = F.roundRobin(v); if (!F.isEF1(v, r.alloc)) bad++; } ok(bad === 0, 'round-robin is envy-free up to one good in 600 random instances'); }
// 8 one good, two people: no envy-free split but EF1 (the one good can be removed)
{ const v = [[10], [7]]; ok(!F.isEF(v, [[0], []]) && !F.isEF(v, [[], [0]]) && F.isEF1(v, [[0], []]), 'one good for two people: neither allocation is envy-free, but each is EF1'); }
// 9 maximum Nash welfare: EF1 and Pareto optimal (checked by search), and its product beats round-robin
{ let bad = 0, better = true; for (let t = 0; t < 40; t++) { const v = Array.from({ length: 3 }, () => Array.from({ length: 6 }, () => 1 + Math.floor(rnd() * 20))), M = F.maxNash(v), rr = F.roundRobin(v), prod = (a) => a.reduce((p, b, i) => p * F.bundleVal(v[i], b), 1); if (!F.isEF1(v, M.alloc) || F.paretoDominated(v, M.alloc)) bad++; if (prod(M.alloc) < prod(rr.alloc) - 1e-9) better = false; } ok(bad === 0, 'maximum Nash welfare is EF1 and Pareto optimal (checked by search over 729 allocations), 40 instances'); ok(better, 'its Nash product is never below round-robin\'s'); }
// 10 adjusted winner: worked example, equitable, envy-free, at most one split good
{ const r = F.adjustedWinner([60, 30, 10], [20, 30, 50]); near(r.totalA, 70, 1e-9, 'adjusted winner example: person 1 ends with 70 points'); near(r.totalB, 70, 1e-9, 'and person 2 with 70 points'); near(r.shareA[1], 1 / 3, 1e-9, 'the tied good is split: person 1 keeps 1/3 of it and hands over 2/3');
  let bad = 0; for (let t = 0; t < 300; t++) { const g = 3 + (t % 6), a = Array.from({ length: g }, () => 1 + Math.floor(rnd() * 30)), b = Array.from({ length: g }, () => 1 + Math.floor(rnd() * 30)), q = F.adjustedWinner(a, b), split = q.shareA.filter((x) => x > 1e-9 && x < 1 - 1e-9).length; if (Math.abs(q.totalA - q.totalB) > 1e-6 || q.totalA < 50 - 1e-6 || split > 1) bad++; } ok(bad === 0, 'adjusted winner: equal points, at least 50 each (so envy-free), at most one good split, 300 instances'); }
// 11 fair rent
{ const r = F.fairRent([[600, 400], [500, 500]], 1000); near(r.price[0], 550, 1e-6, 'fair rent, two rooms: room 1 costs 550'); near(r.price[1], 450, 1e-6, 'and room 2 costs 450, both people get 50 of surplus');
  let bad = 0, neg = 0; for (let t = 0; t < 300; t++) { const k = 2 + (t % 4), R = 1000, bids = Array.from({ length: k }, () => { const x = Array.from({ length: k }, () => rnd() ** 2 + 0.01), s = x.reduce((a, b) => a + b); return x.map((v) => v / s * R); }), q = F.fairRent(bids, R), env = F.rentEnvy(bids, q.assignment, q.price); if (Math.abs(q.price.reduce((a, b) => a + b) - R) > 1e-6 || env.some((row) => row.some((e) => e > 1e-6))) bad++; if (Math.min(...q.price) < 0) neg++; } ok(bad === 0, `fair rent: prices add to the rent and nobody envies a room, 300 instances (negative prices in ${neg})`); }
{ const bids = [[745, 165, 90], [820, 58, 123], [80, 866, 54]], q = F.fairRent(bids, 1000); ok(Math.min(...q.price) < 0, 'broken: a room nobody values can end up with a negative price (the tenant is paid)'); }
// 12 two people, one cut: an envy-free AND equal-value cut always exists (F0 + F1 crosses 1), but each orientation has one equal-value cut and one of the two can be envious
{ let allBoth = true, notEf = 0; for (let t = 0; t < 200; t++) { const s = F.oneCutScan(rd(), rd(), 1500); if (s.both < 1 || s.eq !== 2) allBoth = false; if (s.both < s.eq) notEf++; } ok(allBoth, 'two people, one cut: there are two equal-value cuts and at least one of them is also envy-free (200 instances)'); ok(notEf > 0, `but in ${notEf} of 200 instances the other equal-value cut (pieces swapped) is not envy-free: equal values do not mean no envy`); }
// 13 divide and choose is envy-free but not equitable: 1/2 against 3/4 in the example above, and the equal-value cut costs the chooser
{ const U = Array(20).fill(1 / 20), R = F.normalise(Array.from({ length: 20 }, (_, i) => (i >= 10 ? 3 : 1))), s = F.oneCutScan(U, R, 4000); near(s.bestEq.u0, s.bestEq.u1, 0.002, 'the equal-value cut gives both people the same value'); ok(s.bestEq.u1 < 0.75, 'which is less than the 3/4 the chooser gets in divide and choose'); }
console.log(`${n} checks passed`);
