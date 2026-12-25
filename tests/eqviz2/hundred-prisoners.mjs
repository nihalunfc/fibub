// Checks for src/lib/sci/hundred-prisoners.ts (node tests/eqviz2/hundred-prisoners.mjs)
import assert from 'node:assert/strict';
import * as H from '../../src/lib/sci/hundred-prisoners.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. loop strategy for 100 prisoners, 50 boxes: 1 - H(100) + H(50) = 0.31182782
near(H.loopChance(100, 50), 1 - H.harmonic(100) + H.harmonic(50), 1e-12, 'loop chance equals 1 - H(100) + H(50)');
near(H.loopChance(100, 50), 0.3118278207, 1e-9, 'loop chance 31.18%');
// 2. random guessing (1/2)^100
near(H.randomChance(100, 50), Math.pow(0.5, 100), 0, 'random chance 2^-100'); ok(H.randomChance(100, 50) < 1e-30, 'random chance is below 1e-30');
// 3. small exact cases: n = 4, k = 2 -> permutations of 4 with no cycle longer than 2: 1 + 6 + 3 = 10 of 24
near(H.loopChance(4, 2), 10 / 24, 1e-15, 'n=4 k=2 is 10/24'); near(H.loopChance(2, 1), 0.5, 1e-15, 'n=2 k=1 is 1/2'); near(H.loopChance(6, 3), 1 - (1 / 4 + 1 / 5 + 1 / 6), 1e-12, 'n=6 k=3');
// 4. brute force over all permutations of 6 agrees with the recurrence
{ const perms = []; const rec = (a, rest) => { if (!rest.length) perms.push(a); else rest.forEach((x, i) => rec([...a, x], rest.filter((_, j) => j !== i))); }; rec([], [0, 1, 2, 3, 4, 5]);
  for (const k of [1, 2, 3, 4, 5]) near(perms.filter((p) => H.longestCycle(p) <= k).length / 720, H.longestCycleCdf(6, k), 1e-12, `brute force n=6 k=${k}`); }
// 5. simulation of 100 prisoners lands near 31.2%
{ const r = H.rng(7); let w = 0; const T = 20000; for (let i = 0; i < T; i++) if (H.loopWins(H.randomPerm(100, r), 50)) w++; near(w / T, 0.3118, 0.012, 'simulated loop strategy'); }
// 6. followLoop finds the number within the cycle length
{ const p = Int32Array.from([1, 2, 0, 4, 3]); const a = H.followLoop(p, 0, 3); ok(a.found && a.opened.join() === '0,1,2', 'prisoner 0 in a 3-cycle finds it on the 3rd box'); ok(!H.followLoop(p, 0, 2).found, 'two boxes are not enough'); }
// 7. permutation facts: derangement fraction -> 1/e, fixed points ~ Poisson(1), E[cycles] = H(n)
near(Number(H.derangements(10)), 1334961, 0, 'D(10) = 1334961'); near(Number(H.derangements(10)) / 3628800, 1 / Math.E, 1e-7, 'D(10)/10! ~ 1/e');
near(H.fixedPointProb(100, 0), Math.exp(-1), 1e-12, 'no fixed point ~ 1/e'); near(H.fixedPointProb(100, 2), H.poisson1(2), 1e-12, 'two fixed points ~ Poisson');
{ const r = H.rng(3); let c = 0; const T = 5000; for (let i = 0; i < T; i++) c += H.cycles(H.randomPerm(100, r)).length; near(c / T, H.harmonic(100), 0.1, 'mean number of cycles H(100) = 5.187'); near(H.harmonic(100), Math.log(100) + H.EULER_GAMMA, 0.006, 'H(100) = ln 100 + gamma'); }
// 8. Golomb-Dickman: E[longest]/n exact small cases and the limit
near(H.expectedLongestFraction(2), 0.75, 1e-12, 'n=2'); near(H.expectedLongestFraction(3), 13 / 18, 1e-12, 'n=3'); near(H.expectedLongestFraction(400), H.GOLOMB_DICKMAN, 0.004, 'n=400 near 0.6243');
// 9. Josephus: J(41, 3) = 31, J(41, 2) = 19, binary rotation
ok(H.josephus(41, 3) === 31, 'J(41,3) = 31'); ok(H.josephus(41, 2) === 19 && H.josephus2(41) === 19, 'J(41,2) = 19'); ok(H.josephus2(100) === 73 && H.josephus(100, 2) === 73, 'J(100,2) = 73');
ok(H.josephusOrder(7, 3).join() === '3,6,2,7,5,1,4', 'order for n=7, k=3');
// 10. hats and the warden
{ const hats = [1, 0, 1, 1, 0, 0, 1, 0]; const r = H.hatsParity(hats); ok(r.right.slice(1).every(Boolean), 'parity strategy saves everyone but the first'); const q = H.hatsPair(1, 0); ok(q.right1 !== q.right2, 'pair: exactly one is right'); }
{ const p = H.adversarialPerm(100, 51); ok(H.longestCycle(p) === 51 && !H.loopWins(p, 50) && H.loopWins(p, 51), 'warden 51-cycle beats the 50-box loop strategy'); }
console.log(`hundred-prisoners: ${n} checks passed`);
