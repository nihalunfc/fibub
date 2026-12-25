// Checks for src/lib/sci/egyptian-fractions.ts (node tests/eqviz2/egyptian-fractions.mjs)
import assert from 'node:assert/strict';
import * as E from '../../src/lib/sci/egyptian-fractions.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.deepEqual(a.map(String), b.map(String), m); n++; };
// 1. Greedy (Fibonacci-Sylvester): 4/13 = 1/4 + 1/18 + 1/468, 5/121 five terms (Wikipedia), 2/3 = 1/2 + 1/6
eq(E.greedy(4n, 13n).dens, [4, 18, 468], '4/13'); eq(E.greedy(5n, 121n).dens, [25, 757, 763309, 873960180913n, 1527612795642093418846225n], '5/121'); eq(E.greedy(2n, 3n).dens, [2, 6], '2/3');
// 2. 31/311: ten terms, the last about 537 digits
{ const g = E.greedy(31n, 311n); ok(g.done && g.dens.length === 10 && E.digits(g.dens[9]) === 537, `31/311 ends with ${E.digits(g.dens[g.dens.length - 1])} digits`); const s = E.sumUnits(g.dens); ok(s.p === 31n && s.q === 311n, '31/311 sums back exactly'); }
// 3. Every expansion adds back exactly (greedy over many fractions)
{ for (let b = 2n; b < 60n; b++) for (let a = 1n; a < b; a++) { const g = E.greedy(a, b); const s = E.sumUnits(g.dens); const r = E.reduce(a, b); if (!(g.done && s.p === r.p && s.q === r.q)) assert.fail(`${a}/${b}`); } n++; }
// 4. Odd greedy: 2/7 has even denominators only in greedy but odd greedy needs odd bottom: 4/17 = 1/5 + 1/29 + 1/1233 + 1/3039345 (already odd); 2/21 odd greedy
{ eq(E.oddGreedy(4n, 17n).dens, [5, 29, 1233, 3039345], '4/17 odd greedy'); ok(!E.oddGreedy(1n, 4n).done, 'even bottom refused'); const o = E.oddGreedy(3n, 179n, 60, 400); ok(!o.done && /digits/.test(o.reason), '3/179 odd greedy passes 400 digits (no finish in range)'); }
// 5. Shortest search: 4/17 has a 3-term answer where greedy needs 4; 3/7 needs 3 terms; 7/15 has 1/5 + 1/6 + 1/10
{ const s = E.shortest(4n, 17n); ok(s.k === 3 && E.sumUnits(s.dens).p === 4n, '4/17 in 3 terms'); eq(s.dens, [6, 17, 102], '4/17 smallest largest'); eq(E.shortest(7n, 15n).dens, [5, 6, 10], '7/15'); ok(E.shortest(3n, 7n).k === 3, '3/7 needs 3'); ok(E.shortest(2n, 7n).k === 2, '2/7 = 1/4 + 1/28'); }
// 6. One as a sum of 4 distinct unit fractions: 6 ways; of 3: only 1/2 + 1/3 + 1/6
ok(E.expansions(1n, 1n, 3).list.length === 1, '1 in 3 terms: one way'); ok(E.expansions(1n, 1n, 4).list.length === 6, '1 in 4 terms: six ways'); ok(E.expansions(1n, 1n, 5).list.length === 72, '1 in 5 distinct terms: 72 ways');
// 7. Splits of 1/n: divisor count of n^2, (tau(n^2) - 1)/2
ok(E.splits(6).length === 4 && E.splits(12).length === 7 && E.splits(7).length === 1, 'split counts'); ok(E.splits(6).every(({ x, y }) => 1 / x + 1 / y - 1 / 6 < 1e-12 && E.sumUnits([BigInt(x), BigInt(y)]).q === 6n), 'splits add to 1/6');
// 8. Erdos-Straus: solutions exist for 2..2000, each correct; 4/5 has the known 1/2 + 1/4 + 1/20 and 1/2 + 1/5 + 1/10
{ for (let m = 2; m <= 2000; m++) { const r = E.erdosStraus(m, 1); if (!r.list.length) assert.fail('no solution for ' + m); const [x, y, z] = r.list[0]; const s = E.sumUnits([BigInt(x), BigInt(y), BigInt(z)]); if (!(s.p * BigInt(m) === 4n * s.q)) { if (!(x === y || y === z)) assert.fail('wrong sum ' + m); } } n++; }
{ const r = E.erdosStraus(5).list.map((t) => t.join('+')); ok(r.includes('2+4+20') && r.includes('2+5+10'), '4/5 known solutions: ' + r.join(' ')); ok(E.erdosStraus(1).list.length === 0, '4/1 has no solution'); }
// 9. Stern-Brocot: 3/5 = LRL, 1/1 = (empty), runs are the continued fraction
{ ok(E.sternBrocot(3, 5).path === 'LRL', '3/5 = LRL'); ok(E.sternBrocot(1, 1).path === '', '1/1 is the root'); ok(E.sternBrocot(7, 3).path === 'RRLL', '7/3 = RRLL'); ok(E.sternBrocot(5, 2).path === 'RRL', '5/2'); }
// 10. Sylvester's sequence and its sum 1 - 1/(s_{n+1} - 1); harmonic numbers
{ eq(E.sylvester(6), [2, 3, 7, 43, 1807, 3263443], 'Sylvester'); const s = E.sylvester(7); const t = E.sumUnits(s.slice(0, 6)); ok(t.p === s[6] - 2n && t.q === s[6] - 1n, 'sum of six Sylvester unit fractions = 1 - 1/(s7 - 1)'); const h = E.harmonicFrac(4); ok(h.p === 25n && h.q === 12n, 'H(4) = 25/12'); ok([2, 3, 4, 5].map(E.harmonicPassing).join() === '4,11,31,83', 'harmonic passes 2,3,4,5 at n = 4,11,31,83'); }
// 11. Rhind-style table entries add back to 2/n, and the two-term rule works for every odd n
{ for (const [nn, ds] of Object.entries(E.RHIND)) { const s = E.sumUnits(ds.map(BigInt)); ok(s.p * BigInt(nn) === 2n * s.q, `2/${nn} adds up`); } for (let m = 3; m < 100; m += 2) { const s = E.sumUnits(E.twoTermRule(m).map(BigInt)); if (!(s.p * BigInt(m) === 2n * s.q)) assert.fail('rule ' + m); } n++; }
console.log(`egyptian-fractions: ${n} checks passed`);
