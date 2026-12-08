// Checks for src/lib/sci/pi-estimators.ts (node tests/eqviz2/pi-estimators.mjs)
import assert from 'node:assert/strict';
import * as P from '../../src/lib/sci/pi-estimators.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);

// 1. Reference digits of pi: 3.14159265358979323846264338327950288419716939937510 (known to 50 places)
ok(P.piDigits(50) === '3.14159265358979323846264338327950288419716939937510', 'reference pi to 50 places');
// 2. Leibniz: partial sums are 4, 8/3, 52/15; after 5 000 000 terms the error is about 1/n and 7 digits agree
near(P.leibniz(1), 4, 1e-15, 'Leibniz 1 term'); near(P.leibniz(2), 8 / 3, 1e-14, 'Leibniz 2 terms'); near(P.leibniz(3), 52 / 15, 1e-14, 'Leibniz 3 terms');
near(Math.abs(P.leibniz(5e6) - Math.PI), 1 / 5e6, 1e-9, 'Leibniz error at 5 million terms is 1/n'); ok(P.matchingDigits(P.estimateText('leibniz', 5e6)) === 7, 'Leibniz 5 million terms: 7 digits');
// 3. Wallis: 2 * (2/1)(2/3)(4/3)(4/5)... first partial products 2 * 4/3 = 8/3 (n = 1), 2 * 4/3 * 16/15 = 128/45 (n = 2); error near pi/(4n)
near(P.wallis(1), 8 / 3, 1e-14, 'Wallis 1 factor pair'); near(P.wallis(2), 128 / 45, 1e-14, 'Wallis 2 pairs'); near(P.wallis(10000) - Math.PI, -Math.PI / 40000, 1e-8, 'Wallis error about pi/(4n)');
// 4. Machin: 16 atan(1/5) - 4 atan(1/239) with 8 terms gives 11 digits; 80 terms gives about 110
ok(P.accuracy(P.machinText(1)) > 1.2 && P.accuracy(P.machinText(1)) < 1.6, 'Machin one term gives 1.4 digits (error 0.0417)'); ok(P.machinText(1).startsWith('3.183'), 'Machin 1 term is 3.18326...');
near(P.accuracy(P.machinText(8)), 11.9, 0.3, 'Machin 8 terms: about 12 digits'); ok(P.machinText(80).slice(0, 100) === P.piDigits(98).slice(0, 100) || P.accuracy(P.machinText(80)) > 100, 'Machin 80 terms: over 100 digits');
// 5. Ramanujan: one term 3.14159273 (7 digits, 1/pi = 2 sqrt2 1103 / 9801), then about 8 more digits per term
ok(P.ramanujanText(1).startsWith('3.1415927300133'), 'Ramanujan first term 3.14159273001...'); near(P.accuracy(P.ramanujanText(1)), 7.1, 0.1, 'Ramanujan 1 term'); near(P.accuracy(P.ramanujanText(2)), 15.2, 0.2, 'Ramanujan 2 terms'); near(P.accuracy(P.ramanujanText(3)), 23.2, 0.2, 'Ramanujan 3 terms');
// 6. Archimedes: hexagon 3 < pi < 2 sqrt3; 12-gon 3.1058 < pi < 3.2154; 96-gon 3.14103195 < pi < 3.14271460
near(P.archimedes(0).lo, 3, 1e-14, 'hexagon lower'); near(P.archimedes(0).hi, 2 * Math.sqrt(3), 1e-14, 'hexagon upper'); near(P.archimedes(1).lo, 3.1058285412, 1e-9, '12-gon lower'); near(P.archimedes(1).hi, 3.2153903092, 1e-9, '12-gon upper');
near(P.archimedes(4).lo, 3.14103195089, 1e-9, '96-gon lower'); near(P.archimedes(4).hi, 3.14271459965, 1e-9, '96-gon upper'); ok(P.archimedes(4).sides === 96, '96 sides');
// 7. The obvious Archimedes formula collapses: fine at 10 doublings, and exactly 0 by 30
near(P.archimedesNaive(10), Math.PI, 1e-6, 'naive formula fine early'); ok(P.archimedesNaive(30) === 0, 'naive formula gives 0 after 30 doublings'); near(P.archimedes(30).lo, Math.PI, 1e-14, 'stable formula still right at 30');
// 8. Darts: standard error is 4 sqrt(p(1-p)/n), p = pi/4: 1.6422/sqrt(n); the mean of many runs sits at pi, spread matches
near(P.Darts.sd(10000), 0.016422, 1e-5, 'darts sd at 10000');
{ const r = P.rng(7); const ests = []; for (let i = 0; i < 400; i++) { const d = new P.Darts(); d.throw(1000, r); ests.push(d.est); }
  const mean = ests.reduce((a, b) => a + b, 0) / 400, sd = Math.sqrt(ests.reduce((a, b) => a + (b - mean) ** 2, 0) / 399);
  near(mean, Math.PI, 0.02, 'mean of 400 runs of 1000 darts'); near(sd, P.Darts.sd(1000), 0.1 * P.Darts.sd(1000), 'spread of darts estimates'); }
// 9. Buffon: crossing chance is 2l/(pi d); needle l = d gives 0.6366; estimate converges; noodle gives the same average
near(new P.Buffon(1, 1).expected, 2 / Math.PI, 1e-14, 'Buffon expectation');
{ const r = P.rng(11); const b = new P.Buffon(1, 1); b.throw(400000, r); near(b.count / b.n, 2 / Math.PI, 0.003, 'Buffon needle crossing rate'); near(b.est, Math.PI, 5 * b.sd, 'Buffon estimate within 5 sd'); }
{ const r = P.rng(5); const b = new P.Buffon(1, 1.5, 6, 0.5); b.throw(300000, r); near(b.count / b.n, 3 / Math.PI, 0.006, 'noodle of length 1.5 crosses 2L/(pi d) lines on average'); }
// 10. Long needle counted as touch/no-touch is biased; the exact touching chance for l = 2d is 0.8373; check against the formula and the simulation
near(P.buffonTouchProbability(0.5, 1), 1 / Math.PI, 1e-14, 'short needle touch chance'); near(P.buffonTouchProbability(2, 1), (2 / Math.PI) * (Math.PI / 3 + 2 * (1 - Math.sqrt(3) / 2)), 1e-14, 'l = 2d formula (0.8373)'); near(P.buffonTouchProbability(1, 1), 2 / Math.PI, 1e-14, 'continuous at l = d');
{ const r = P.rng(3); const b = new P.Buffon(1, 2, 1, 0, 'touch'); b.throw(200000, r); near(b.count / b.n, P.buffonTouchProbability(2, 1), 0.004, 'long needle touch rate matches exact formula'); ok(Math.abs(b.est - Math.PI) > 0.3, 'touch-counting a long needle misses pi (' + b.est + ')'); }
// 11. BBP digit extraction: first hex digits of pi are 243F6A8885A3; position 1,000,000 gives 26C65E52CB4593 (Bailey)
ok(P.bbpHex(1, 12) === '243F6A8885A3', 'BBP position 1'); ok(P.bbpHex(100, 8) === P.piHex(100, 8), 'BBP position 100 matches BigInt pi'); ok(P.bbpHex(200, 8) === P.piHex(200, 8), 'BBP position 200 matches BigInt pi');
ok(P.bbpHex(1000000, 10) === '26C65E52CB', 'BBP at position one million: 26C65E52CB');
console.log(`pi-estimators: ${n} checks passed`);
