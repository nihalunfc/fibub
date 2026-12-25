// Checks for src/lib/sci/power-laws.ts (node tests/eqviz2/power-laws.mjs)
import assert from 'node:assert/strict';
import * as L from '../../src/lib/sci/power-laws.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);

// 1. Hurwitz zeta: zeta(2,1) = pi^2/6, zeta(3,1) = 1.2020569031596 (Apery), zeta(2,2) = pi^2/6 - 1, zeta(4,1) = pi^4/90, zeta(1.5,1) = 2.6123753486854883
near(L.zetaH(2, 1), Math.PI ** 2 / 6, 1e-13, 'zeta(2)'); near(L.zetaH(3, 1), 1.2020569031595942, 1e-13, 'zeta(3)'); near(L.zetaH(2, 2), Math.PI ** 2 / 6 - 1, 1e-13, 'zeta(2,2)'); near(L.zetaH(4, 1), Math.PI ** 4 / 90, 1e-13, 'zeta(4)'); near(L.zetaH(1.5, 1), 2.6123753486854883, 1e-12, 'zeta(1.5)');
// 2. Continuous MLE by hand: x = 1, 2, 4 with xmin = 1: alpha = 1 + 3 / (3 ln 2) = 1 + 1/ln 2 = 2.442695; se = (alpha - 1)/sqrt(3)
{ const f = L.fitTail(Float64Array.from([1, 2, 4]), 1, false); near(f.alpha, 1 + 1 / Math.LN2, 1e-12, 'MLE'); near(f.se, (1 / Math.LN2) / Math.sqrt(3), 1e-12, 'standard error'); ok(f.n === 3, 'tail size'); }
// 3. Simulated power law alpha = 2.5, xmin = 1, n = 5000: the scan recovers alpha within 3 standard errors and xmin near 1
{ const d = L.simPowerLaw(5000, 2.5, 1, false, 21), s = L.scan(d, false); ok(Math.abs(s.best.alpha - 2.5) < 3 * s.best.se, `alpha ${s.best.alpha} +- ${s.best.se}`); ok(s.best.xmin < 1.5, 'xmin near 1'); ok(s.best.D < 0.03, 'small KS distance'); near(s.best.se, 1.5 / Math.sqrt(s.best.n), 0.01, 'se about (a-1)/sqrt(n)'); }
// 4. Discrete power law alpha = 2.5 from xmin = 5: exact discrete MLE within 3 se, and CSN's approximation 1 + n / sum ln(x / (xmin - 1/2)) is close
{ const d = L.simPowerLaw(4000, 2.5, 5, true, 5), f = L.fitTail(d, 5, true); ok(Math.abs(f.alpha - 2.5) < 3 * f.se, `discrete alpha ${f.alpha} +- ${f.se}`); let s = 0; for (const x of d) s += Math.log(x / 4.5); near(1 + d.length / s, f.alpha, 0.05, 'approximation'); ok(d.every((x) => Number.isInteger(x) && x >= 5), 'whole numbers from 5'); }
// 5. 80/20: the tail exponent with the top 20% holding 80% is 2.161; its Gini is 1/(2a - 3) = 0.756; check the top-share law on a big sample (a = 3: top 20% hold 0.2^(1/2) = 0.447)
{ near(L.paretoAlphaFor(0.2, 0.8), 2.16096, 1e-4, '80/20 exponent'); near(L.paretoTopShare(0.2, L.paretoAlphaFor(0.2, 0.8)), 0.8, 1e-12, 'top 20% hold 80%'); near(L.paretoGini(2.161), 0.7564, 1e-3, 'Gini');
  const d = L.simPowerLaw(300000, 3, 1, false, 7); near(L.topShare(d, 0.2), Math.sqrt(0.2), 0.03, 'sample top share'); near(L.gini(d), L.paretoGini(3), 0.03, 'Gini a = 3 is 1/3'); }
// 6. Gini by hand: equal values 0; 1,2,3,4 -> 0.25; Lorenz curve ends at (1, 1)
{ near(L.gini(Float64Array.from([5, 5, 5, 5])), 0, 1e-15, 'equal'); near(L.gini(Float64Array.from([1, 2, 3, 4])), 0.25, 1e-15, '1,2,3,4'); const lz = L.lorenz(Float64Array.from([1, 2, 3, 4]), 10); ok(lz[0][0] === 0 && Math.abs(lz[lz.length - 1][1] - 1) < 1e-12, 'Lorenz ends at (1, 1)'); }
// 7. Straight-line methods are biased, the MLE is not: over 40 samples of n = 300, alpha = 2.5
{ let m = 0, h = 0, c = 0; const R = 40; for (let i = 0; i < R; i++) { const x = L.simPowerLaw(300, 2.5, 1, false, 100 + i); m += L.fitTail(x, 1, false).alpha; const l = L.lsAlpha(x, 1); h += l.hist; c += l.ccdf; } near(m / R, 2.5, 0.04, 'MLE unbiased'); ok(2.5 - h / R > 0.12, `histogram least squares too low: ${h / R}`); ok(Math.abs(c / R - 2.5) > 0.02 && c / R < 2.5, `CCDF least squares too low: ${c / R}`); }
// 8. Likelihood ratio: on power-law data the exponential is rejected (R > 0, p < 0.001); on exponential data the exponential wins (R < 0)
{ const d = L.simPowerLaw(2000, 2.5, 1, false, 4), s = L.scan(d, false), c = L.compare(d, s.best, false); ok(c.exp.R > 0 && c.exp.p < 1e-3, `exp rejected: R ${c.exp.R} p ${c.exp.p}`);
  const e = L.simExponential(2000, 1, 3), s2 = L.scan(e, false), c2 = L.compare(e, s2.best, false); ok(c2.exp.R < 0 || c2.exp.p > 0.05, `exponential data: R ${c2.exp.R} p ${c2.exp.p}`); ok(s2.best.xmin > 1.5, 'the scan pushes xmin into the tail on exponential data'); }
// 9. A log-normal can look straight: for log-normal data (sigma 1.8) the power law is not rejected against the log-normal (p > 0.05), though the data are not a power law
{ const d = L.simLogNormal(2000, 0, 1.8, 2), s = L.scan(d, false), c = L.compare(d, s.best, false); ok(c.logn.p > 0.05, `lognormal p ${c.logn.p}`); ok(c.exp.p < 0.01 && c.exp.R > 0, 'but the exponential is rejected'); ok(s.best.alpha > 1.8 && s.best.alpha < 3, `a plausible-looking alpha ${s.best.alpha} from log-normal data`); }
// 10. Reading data: separators, thousands commas, money signs, bad words, zeros and negatives; word counts
{ const r = L.parseNumbers('1,234 5 x -3 0 $7.5'); ok(r.values.length === 3 && r.values[0] === 1234 && r.skipped === 1 && r.nonpositive === 2, 'parse'); const w = L.wordCounts("The cat and the dog. The END, and don't"); ok(w.words[0] === 'the' && w.counts[0] === 3 && w.counts[1] === 2 && w.words.includes("don't"), 'word counts'); }
// 11. Bootstrap goodness of fit: true power-law data are not rejected (p > 0.1 with 60 replicates)
{ const d = L.simPowerLaw(400, 2.5, 1, false, 5), s = L.scan(d, false), b = L.bootstrapChunk(d, s.best, false, 60, 9), p = b.filter((x) => x >= s.best.D).length / 60; ok(p > 0.1, `bootstrap p ${p}`); }
// 12. Zipf counts: a text with word probability 1/rank gives a count tail with exponent about 1 + 1/s = 2
{ const w = L.simZipf(20000, 3000, 1, 1), f = L.scan(w, true).best; ok(Math.abs(f.alpha - 2) < 0.35, `Zipf count exponent ${f.alpha}`); }
console.log(`power-laws: ${n} checks passed`);
