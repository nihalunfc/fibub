// Checks for src/lib/sci/apportionment.ts (node tests/eqviz2/apportionment.mjs)
import assert from 'node:assert/strict';
import * as A from '../../src/lib/sci/apportionment.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => ok(a.join() === b.join(), `${m}: got ${a.join()}, want ${b.join()}`);
// 1. Alabama paradox (Balinski-Young textbook shape): Hamilton gives the third state 2 of 10 but 1 of 11
{ const p = [6040, 5810, 1980]; eq(A.hamilton(p, 10).seats, [4, 4, 2], 'Hamilton 10'); eq(A.hamilton(p, 11).seats, [5, 5, 1], 'Hamilton 11');
  const ev = A.alabamaScan(p, 'hamilton', 9, 11); ok(ev.length === 1 && ev[0].h === 10 && ev[0].state === 2 && ev[0].before === 2 && ev[0].after === 1, 'Alabama scan finds Cedar 2 -> 1');
  for (const m of ['jefferson', 'webster', 'adams', 'hill']) ok(A.alabamaScan(p, m, 3, 60).length === 0, `${m} never has the Alabama paradox`); }
// 2. Wikipedia-style example 6, 6, 2 with 10 and 11 seats under Hamilton
eq(A.hamilton([6, 6, 2], 10).seats, [4, 4, 2], '6,6,2 with 10'); eq(A.hamilton([6, 6, 2], 11).seats, [5, 5, 1], '6,6,2 with 11');
// 3. D'Hondt textbook: votes 100000, 80000, 30000, 20000 for 8 seats -> 4, 3, 1, 0 (Jefferson); Sainte-Lague gives 3, 3, 1, 1
eq(A.apportion([100000, 80000, 30000, 20000], 8, 'jefferson').seats, [4, 3, 1, 0], "D'Hondt"); eq(A.apportion([100000, 80000, 30000, 20000], 8, 'webster').seats, [3, 3, 1, 1], 'Sainte-Lague');
// 4. quota-breaking examples
{ const J = A.apportion([17070, 630, 690, 970, 630, 930], 9, 'jefferson'); eq(J.seats, [9, 0, 0, 0, 0, 0], 'Jefferson takes all'); ok(A.quotaFlags(J.seats, J.quotas)[0].high, 'Jefferson breaks the upper quota');
  const Ad = A.apportion([17060, 50, 690, 930, 550], 23, 'adams'); ok(A.quotaFlags(Ad.seats, Ad.quotas)[0].low && Ad.seats[0] === 19, 'Adams breaks the lower quota');
  const W = A.apportion([17120, 650, 810, 630], 10, 'webster'); ok(W.seats[0] === 10 && A.quotaFlags(W.seats, W.quotas)[0].high, 'Webster breaks the upper quota');
  const H = A.apportion([5900, 440, 480], 6, 'hill'); eq(H.seats, [4, 1, 1], 'Huntington-Hill gives each a seat'); ok(A.quotaFlags(H.seats, H.quotas)[0].low, 'Huntington-Hill breaks the lower quota');
  ok(!A.breaksQuota(A.hamilton([17070, 630, 690, 970, 630, 930], 9).seats, A.quotas([17070, 630, 690, 970, 630, 930], 9)), 'Hamilton keeps the quota rule on the same numbers'); }
// 5. Hamilton always satisfies the quota rule, divisor methods always sum to the house size
{ const r = A.mulberry32(5); for (let t = 0; t < 400; t++) { const k = 2 + Math.floor(r() * 7), p = Array.from({ length: k }, () => 1 + Math.floor(r() * 5000)), h = k + Math.floor(r() * 60);
  const x = A.hamilton(p, h); ok(!A.breaksQuota(x.seats, x.quotas) && x.seats.reduce((a, b) => a + b, 0) === h, 'Hamilton random');
  for (const m of ['jefferson', 'webster', 'adams', 'hill']) { const y = A.apportion(p, h, m); ok(y.seats.reduce((a, b) => a + b, 0) === h, `${m} total`); if (!y.tie) { const lam = (y.lo + Math.min(y.hi, y.lo * 1.01 + 1e-9)) / 2; ok(p.map((v) => A.seatsAtDivisor(v, m, Math.min(lam, y.hi))).join() === y.seats.join(), `${m} divisor reproduces the seats`); } } } }
// 6. divisor closed forms: Jefferson floors, Adams ceils, Webster rounds, Hill uses sqrt(n(n+1))
ok(A.seatsAtDivisor(10, 'jefferson', 3) === 3 && A.seatsAtDivisor(10, 'adams', 3) === 4 && A.seatsAtDivisor(10.4, 'webster', 3) === 3 && A.seatsAtDivisor(10.6, 'webster', 3) === 4, 'rounding rules');
ok(A.seatsAtDivisor(1.41, 'hill', 1) === 1 && A.seatsAtDivisor(1.42, 'hill', 1) === 2 && A.seatsAtDivisor(2.44, 'hill', 1) === 2 && A.seatsAtDivisor(2.45, 'hill', 1) === 3, 'Huntington-Hill cuts at sqrt(2) = 1.4142 and sqrt(6) = 2.4495');
ok(A.seatsAtDivisor(0.001, 'hill', 1) === 1 && A.seatsAtDivisor(0, 'hill', 1) === 0, 'Huntington-Hill gives any positive count one seat');
// 7. population paradox and new-states paradox under Hamilton
{ const pp = A.populationParadox([880, 160, 330, 710], [980, 160, 370, 720], 15, 'hamilton'); ok(pp.length === 1 && pp[0].lose === 2 && pp[0].gain === 0 && pp[0].loseGrowth > pp[0].gainGrowth, 'population paradox found');
  for (const m of ['jefferson', 'webster', 'adams', 'hill']) ok(A.populationParadox([880, 160, 330, 710], [980, 160, 370, 720], 15, m).length === 0, `${m}: no population paradox here`);
  const ns = A.newStateEffect([430, 1060, 1110], 33, 'hamilton', 120); ok(ns.paradox && ns.extra === 2 && ns.newSeats === 2 && ns.changed.length === 2, 'new-states paradox found');
  eq(ns.before, [6, 13, 14], 'before new state'); eq(ns.after, [5, 14, 14], 'after new state'); }
// 8. edges: zero population gets no seat; tie flag; equal states
{ eq(A.apportion([100, 0, 100], 4, 'webster').seats, [2, 0, 2], 'zero population'); ok(A.apportion([100, 100, 100, 100], 10, 'hamilton').tie && A.apportion([100, 100, 100, 100], 10, 'jefferson').tie, 'equal states tie'); ok(!A.apportion([6040, 5810, 1980], 10, 'jefferson').tie, 'no tie'); }
console.log(`apportionment: ${n} checks passed`);
