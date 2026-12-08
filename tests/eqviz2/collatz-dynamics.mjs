// Checks for src/lib/sci/collatz-dynamics.ts against published Collatz facts (Wikipedia, OEIS A006577, A005186, A008908).
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/collatz-dynamics.ts';
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
// 1 classic orbits: 27 takes 111 steps and peaks at 9232; 97 takes 118; 871 takes 178 (peak 190996)
assert.equal(C.totalSteps(27n), 111); assert.equal(C.orbit(27n).peak, 9232n); assert.equal(C.totalSteps(97n), 118); assert.equal(C.totalSteps(871n), 178); assert.equal(C.orbit(871n).peak, 190996n); assert.equal(C.orbit(27n).end, 'one'); assert.equal(C.orbit(27n).steps, 111);
ok('27: 111 steps, peak 9232; 97: 118 steps; 871: 178 steps, peak 190996');
// 2 longest below 1000, 100000 and 1000000 (OEIS A006877): 871, 77031, 837799 with 178, 350, 524 steps
assert.deepEqual(C.longest(1000), { n: 871, steps: 178 }); assert.deepEqual(C.longest(100000), { n: 77031, steps: 350 }); assert.deepEqual(C.longest(1000000), { n: 837799, steps: 524 });
ok('longest orbit below 10^3, 10^5, 10^6: 871 (178), 77031 (350), 837799 (524)');
// 3 the table agrees with plain walking, for steps and peak
const t = C.table(5000); for (const m of [2, 3, 6, 7, 27, 97, 703, 871, 4999]) { assert.equal(t.steps[m], C.totalSteps(BigInt(m))); assert.equal(BigInt(t.peak[m]), C.orbit(BigInt(m)).peak); }
ok('memoised table of steps and peaks matches walking each orbit');
// 4 stopping time (first drop below the start): 3 -> 6, 7 -> 11, 27 -> 96; 1 -> 0; and a huge start with BigInt
assert.equal(C.stoppingTime(3n), 6); assert.equal(C.stoppingTime(7n), 11); assert.equal(C.stoppingTime(27n), 96); assert.equal(C.stoppingTime(1n), 0);
assert.equal(C.totalSteps(2n ** 100n), 100); assert.equal(C.totalSteps(989345275647n), 1348);
ok('stopping times 3 -> 6, 7 -> 11, 27 -> 96; 2^100 takes 100 steps; 989345275647 takes 1348 steps (BigInt)');
// 5 tree of reverse paths: A005186 counts of numbers that take exactly d steps
assert.equal(C.treeLevels(20).map((l) => l.length).join(), '1,1,1,1,1,2,2,4,4,6,6,8,10,14,18,24,29,36,44,58,72');
assert.deepEqual(C.treeLevels(7)[7].map(Number).sort((a, b) => a - b), [3, 20, 21, 128]); assert.deepEqual(C.parents(16n).map(Number), [32, 5]); assert.deepEqual(C.parents(5n).map(Number), [10]);
ok('tree level sizes 1,1,1,1,1,2,2,4,4,6,6,8,10,14,18,24,29,36,44,58,72; 16 has parents 32 and 5');
// 6 3x-1 has three cycles among 1..100: through 1, 5 and 17 (lengths 2, 5, 18)
const m1 = C.findCycles({ a: 3n, b: -1n }, 100); assert.deepEqual(m1.cycles.map((c) => c.cycle.length), [2, 5, 18]); assert.deepEqual(m1.cycles.map((c) => Number(c.min)), [1, 5, 17]); assert.equal(m1.unsettled.length, 0);
ok('3x-1: exactly three cycles below 100, lengths 2, 5 and 18, starting at 1, 5 and 17');
// 7 5x+1: cycles from 1, 13 and 17 (lengths 7, 10, 10) and many starts that never settle
const p1 = C.findCycles({ a: 5n, b: 1n }, 100); assert.deepEqual(p1.cycles.map((c) => Number(c.min)), [1, 13, 17]); assert.deepEqual(p1.cycles.map((c) => c.cycle.length), [7, 10, 10]); assert.ok(p1.unsettled.includes(7) && p1.unsettled.length > 30);
const o7 = C.orbit(7n, { a: 5n, b: 1n }, 3000, 60); assert.ok(o7.end === 'big' || o7.end === 'limit'); assert.ok(o7.peak > 10n ** 20n);
ok('5x+1: cycles through 1, 13, 17; 7 and dozens of others have no cycle in sight (grow past 10^20)');
// 8 classic rule has only the 1-4-2 loop below 100
const c1 = C.findCycles({ a: 3n, b: 1n }, 100); assert.equal(c1.cycles.length, 1); assert.deepEqual(c1.cycles[0].cycle, [1n, 4n, 2n]); assert.equal(c1.unsettled.length, 0);
ok('3x+1: only the 1, 4, 2 loop for every start below 100');
// 9 smooth extension: matches the Collatz map on whole numbers (even n -> n/2, odd n -> 3n+1), is not integer between them
for (let k = 0; k < 40; k++) { const e = k % 2 === 0 ? k / 2 : 3 * k + 1; assert.ok(Math.abs(C.smooth(k) - e) < 1e-12, `f(${k})`); const [re, im] = C.smoothC(k, 0); assert.ok(Math.abs(re - e) < 1e-9 && Math.abs(im) < 1e-9); }
assert.ok(Math.abs(C.smooth(1.5) - 1.5) > 0.1); assert.ok(Math.abs(C.smooth(0.5) - 0.5) > 0.1);
const z = C.smoothC(2.3, 0.4); assert.ok(Number.isFinite(z[0]) && Number.isFinite(z[1]));
ok('f(z) = (2+7z-(2+5z)cos(pi z))/4 gives n/2 and 3n+1 at 40 whole numbers, real and complex form agree');
// 10 smooth map escape: points on the real line near integers stay; far off the line they blow up
assert.equal(C.smoothEscape(2, 0), -1); assert.ok(C.smoothEscape(1, 2.5) > 0 && C.smoothEscape(0.3, 3) > 0 && C.smoothEscape(0.3, 3) < 10);
ok('smooth extension: integers stay put, points far above the real axis escape quickly');
console.log(`collatz-dynamics: ${n} checks passed`);
