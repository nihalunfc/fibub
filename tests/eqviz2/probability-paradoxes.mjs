// Checks for src/lib/sci/probability-paradoxes.ts (node tests/eqviz2/probability-paradoxes.mjs)
import assert from 'node:assert/strict';
import * as P from '../../src/lib/sci/probability-paradoxes.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const run = (trial, N, seed) => { const u = P.rng(seed); let h = 0, c = 0; for (let i = 0; i < N; i++) { const [a, b] = trial(u); h += a; c += b; } return h / c; };

// 1. Monty Hall, 3 doors: stay 1/3, switch 2/3; with 100 doors and 98 opened, switch 99/100
{ const e = P.montyExact(3, 1, true); near(e.stay, 1 / 3, 1e-15, 'stay'); near(e.switch, 2 / 3, 1e-15, 'switch'); near(P.montyExact(100, 98, true).switch, 0.99, 1e-15, '100 doors'); near(P.montyExact(10, 1, true).switch, 0.9 / 8, 1e-15, '10 doors opening 1: 9/10 times 1/8');
  const u = P.rng(1); let st = 0, sw = 0; const N = 60000; for (let i = 0; i < N; i++) { const t = P.montyTrial(3, 1, true, u); st += t.stay; sw += t.switch; } near(st / N, 1 / 3, 0.01, 'sim stay'); near(sw / N, 2 / 3, 0.01, 'sim switch'); ok(P.montyExact(3, 2, true) === null, 'k too big'); }
// 2. A host who does not know: both 1/2 once rounds with the car revealed are thrown out; a third of rounds are void
{ const e = P.montyExact(3, 1, false); near(e.stay, 0.5, 1e-15, 'ignorant stay'); near(e.switch, 0.5, 1e-15, 'ignorant switch'); near(e.voidP, 1 / 3, 1e-15, 'void share');
  const u = P.rng(2); let st = 0, sw = 0, c = 0, v = 0; const N = 90000; for (let i = 0; i < N; i++) { const t = P.montyTrial(3, 1, false, u); if (t.void) { v++; continue; } c++; st += t.stay; sw += t.switch; } near(st / c, 0.5, 0.01, 'sim ignorant stay'); near(sw / c, 0.5, 0.01, 'sim ignorant switch'); near(v / N, 1 / 3, 0.01, 'void rate'); }
// 3. Birthday: 23 people 0.507297, 50 people 0.970374, 70 people 0.99916; 23 is the least n for a half; 253 for sharing with you
{ near(P.birthdayExact(23), 0.5072972343, 1e-9, 'n = 23'); near(P.birthdayExact(50), 0.9703735796, 1e-9, 'n = 50'); near(P.birthdayExact(70), 0.9991595760, 1e-9, 'n = 70'); ok(P.peopleForHalf() === 23 && P.peopleForHalf(365, true) === 253, 'half at 23 and 253'); near(P.sharedWithYou(253), 0.5005, 1e-3, 'shared 253'); near(P.birthdayExact(366), 1, 0, 'pigeonhole'); ok(P.birthdayExact(1) === 0, 'one person'); near(P.birthdayExact(2, 2), 0.5, 1e-15, 'two people two days'); }
// 4. Birthday simulation converges to the exact value
{ const u = P.rng(3); let a = 0, b = 0; const N = 40000; for (let i = 0; i < N; i++) { const t = P.birthdayTrial(23, 365, u); a += t.pair; } near(a / N, 0.5073, 0.01, 'sim pair'); const u2 = P.rng(4); for (let i = 0; i < N; i++) b += P.birthdayTrial(24, 365, u2).you; near(b / N, P.sharedWithYou(23), 0.006, 'sim shared with you (23 others)'); }
// 5. Boy or girl: 1/2, 1/3 and 13/27
for (const [c, want] of [['older', 1 / 2], ['atleast', 1 / 3], ['tuesday', 13 / 27]]) { near(P.boyGirlExact[c], want, 1e-15, c + ' exact'); near(run((u) => P.boyGirlTrial(c, u), 300000, 5), want, 0.01, c + ' sim'); }
// 6. Bertrand's box: 2/3
{ near(P.boxExact, 2 / 3, 0, 'box exact'); near(run(P.boxTrial, 200000, 6), 2 / 3, 0.01, 'box sim'); }
// 7. Bertrand's chord: three recipes give 1/3, 1/2, 1/4
for (const m of ['ends', 'radius', 'middle']) { near(run((u) => [P.chord(m, u).long ? 1 : 0, 1], 200000, 7), P.chordExact[m], 0.007, 'chord ' + m); }
{ const u = P.rng(9); for (let i = 0; i < 200; i++) { const c = P.chord('middle', u); near(Math.hypot(c.x1, c.y1), 1, 1e-9, 'chord ends on the circle'); } }
// 8. Simpson: made-up table where A wins in both groups and loses overall
{ const g = [{ a: { s: 9, n: 10 }, b: { s: 80, n: 100 } }, { a: { s: 40, n: 100 }, b: { s: 3, n: 10 } }], r = P.simpson(g);
  ok(r.winSub[0] === 'A' && r.winSub[1] === 'A' && r.winAll === 'B' && r.reversed, 'reversal'); near(r.rate(r.total.a), 49 / 110, 1e-15, 'A overall'); near(r.rate(r.total.b), 83 / 110, 1e-15, 'B overall');
  ok(!P.simpson([{ a: { s: 5, n: 10 }, b: { s: 4, n: 10 } }]).reversed, 'no reversal'); ok(P.simpson([{ a: { s: 5, n: 4 }, b: { s: 4, n: 10 } }]).error, 'successes above total refused'); }
// 9. Base rate: 1% prevalence, 90% sensitivity, 9% false positives -> 9/(9 + 89.1) = 9.17%; 1 in 1000, perfect-ish 99%/1% -> 9.0%
{ near(P.baseRate(0.01, 0.9, 0.09).ppv, 9 / 98.1, 1e-12, 'PPV'); near(P.baseRate(0.001, 0.99, 0.01).ppv, 0.00099 / (0.00099 + 0.00999), 1e-12, 'PPV 1 in 1000'); near(P.baseRate(0.5, 0.9, 0.1).ppv, 0.9, 1e-12, 'even prior');
  near(run((u) => P.baseTrial(0.01, 0.9, 0.09, u), 1500000, 8), 9 / 98.1, 0.008, 'sim PPV'); }
// 10. St Petersburg: each term adds 1, so capped at 2^L the value is L + 1; simulation with a 2^10 cap gives 11; uncapped mean keeps growing
{ near(P.stPeteCappedEV(10), 11, 0, 'EV'); const u = P.rng(10); let s = 0; const N = 400000; for (let i = 0; i < N; i++) s += P.stPeteTrial(10, u); near(s / N, 11, 0.25, 'capped sim');
  const u2 = P.rng(11); let a = 0; for (let i = 0; i < 1000; i++) a += P.stPeteTrial(0, u2); let b = 0; for (let i = 0; i < 1000000; i++) b += P.stPeteTrial(0, u2); ok(b / 1e6 > 5, 'uncapped mean after a million plays is above 5 and keeps rising'); }
// 11. Runs: no HH in 3 flips = 5/8; heads-only avoiding runs of 2 is F(n+2)/2^n; any-side runs: no run of 2 in n flips = 2/2^n; 100 flips almost surely hold a run of 5
{ near(P.noRun(3, 2), 5 / 8, 1e-15, 'no HH in 3 flips'); const F = [1, 1]; for (let i = 2; i < 14; i++) F.push(F[i - 1] + F[i - 2]); near(P.noRun(10, 2), F[11] / 1024, 1e-15, 'F(12)/2^10 = 144/1024'); near(P.noRun(5, 2, true), 2 / 32, 1e-15, 'alternating only'); near(P.runProb(100, 5, true), 0.9717, 5e-4, 'a run of 5 on either side in 100 flips: 97%'); near(P.runProb(100, 6, true), 0.8068, 5e-4, 'a run of 6: 81%'); near(P.runProb(100, 8, true), 0.3148, 5e-4, 'a run of 8: 31%'); near(P.runProb(100, 6, false), 1 - P.noRun(100, 6, false), 0, 'consistent'); near(P.noRun(1, 5), 1, 1e-15, 'one flip'); }
// 12. The coin has no memory: after k heads in a row the next flip is still heads half the time
{ const u = P.rng(12), g = P.gamblerStream(5, u), h = new Array(6).fill(0), c = new Array(6).fill(0); for (let i = 0; i < 2000000; i++) g.step().forEach((p, k) => { h[k] += p[0]; c[k] += p[1]; }); for (let k = 0; k <= 5; k++) near(h[k] / c[k], 0.5, 0.012, `after ${k} heads`); ok(c[5] > 0.9 * 2000000 / 64 / 2, 'enough streaks seen'); }
console.log(`probability-paradoxes: ${n} checks passed`);
