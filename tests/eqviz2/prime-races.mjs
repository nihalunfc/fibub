// Checks for src/lib/sci/prime-races.ts (node tests/eqviz2/prime-races.mjs)
import assert from 'node:assert/strict';
import * as P from '../../src/lib/sci/prime-races.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.equal(String(a), String(b), m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const at = (r, c) => r.counts.map((x) => x[x.length - 1])[c];

// 1. Prime counts pi(10^k): 4, 25, 168, 1229, 9592, 78498, 664579, 5761455 (segmented sieve = published values)
const r7 = new P.Race(1e7, 4, 1, 3).all();
eq(r7.piN, 664579, 'pi(10^7)'); eq(new P.Race(1e6, 4, 1, 3).all().piN, 78498, 'pi(10^6)'); eq(new P.Race(1e4, 4, 1, 3).all().piN, 1229, 'pi(10^4)'); eq(new P.Race(1e3, 4, 1, 3).all().piN, 168, 'pi(10^3)');
// the same through many small segments of a tiny N (edge: N = 2, 10)
eq(new P.Race(10, 4, 1, 3).all().piN, 4, 'pi(10)');
// 2. Mod 4 race below 10^6: 39175 primes = 1 mod 4 and 39322 primes = 3 mod 4 (the well-known counts), together pi - 1 (the prime 2)
const r6 = new P.Race(1e6, 4, 1, 3).all(); eq(at(r6, 0), 39175, 'pi(10^6; 4, 1)'); eq(at(r6, 1), 39322, 'pi(10^6; 4, 3)');
// 3. The first time 1 mod 4 takes the lead is 26861 (Leech 1957); before that 3 mod 4 leads (or ties) throughout
eq(r6.changes[0], 26861, 'first lead change'); eq(r6.firstLead, 3, '3 mod 4 leads from the prime 3');
const small = new P.Race(26860, 4, 1, 3).all(); eq(small.nChanges, 0, 'no lead change below 26861');
// 4. Cross-check the race against a plain full sieve with its own counting
{ const s = P.sieve(1e6); let d = 0, lead = 0, ch = [], first = 0; for (let i = 3; i <= 1e6; i++) if (s[i]) { d += i % 4 === 1 ? 1 : i % 4 === 3 ? -1 : 0; const nl = Math.sign(d); if (nl && nl !== lead) { if (lead) ch.push(i); lead = nl; } }
  eq(ch.slice(0, 6).join(','), r6.changes.slice(0, 6).join(','), 'lead changes agree with a plain sieve'); eq(ch.length, r6.nChanges, 'number of lead changes below 10^6'); }
// 5. Mod 3: 2 mod 3 leads, no lead change below 10^7 (first change is 608,981,813,029, Bays and Hudson 1978); mod 4 share of integers where 3 mod 4 leads is above 99%
const m3 = new P.Race(1e7, 3, 1, 2).all(); eq(m3.nChanges, 0, 'mod 3 never changes below 10^7'); ok(m3.share[0] / 1e7 > 0.999, 'mod 3: 2 mod 3 leads');
ok(r6.share[0] / 1e6 > 0.99, 'mod 4: 3 mod 4 leads for more than 99% of the integers (limit 0.9959)');
// 6. Mod 8: classes 1, 3, 5, 7 add up to pi - 1 and each is close to a quarter
const m8 = new P.Race(1e6, 8, 3, 5).all(); eq(m8.classes.join(','), '1,3,5,7', 'mod 8 classes'); eq([0, 1, 2, 3].reduce((a, c) => a + at(m8, c), 0), 78497, 'mod 8 classes add up'); ok([0, 1, 2, 3].every((c) => Math.abs(at(m8, c) - 78497 / 4) < 400), 'each class near a quarter');
// 7. Twin primes: pi2(10^k) = 35, 205, 1224, 8169, 58980 and the Hardy-Littlewood estimate is within 3%
[[1e3, 35], [1e4, 205], [1e5, 1224], [1e6, 8169], [1e7, 58980]].forEach(([x, v]) => { const r = new P.Race(x, 4, 1, 3).all(); eq(r.twinN, v, `twin primes below ${x}`); if (x >= 1e5) ok(Math.abs(P.twinHL(x) - v) / v < 0.03, `HL within 3% at ${x}`); });
near(P.C2, 0.6601618158, 1e-9, 'twin prime constant');
// 8. Record gaps (OEIS A002386 / A005250): first primes of each record 2, 3, 7, 23, 89, 113, 523, 887, 1129, 1327, 9551, 15683, 19609, 31397, 155921, 360653, 370261, 492113, 1349533, 1357201, 2010733, 4652353
const R = new P.Race(5e6, 4, 1, 3).all().records; eq(R.map((x) => x.p).join(','), '2,3,7,23,89,113,523,887,1129,1327,9551,15683,19609,31397,155921,360653,370261,492113,1349533,1357201,2010733,4652353', 'record gap primes'); eq(R.map((x) => x.gap).join(','), '1,2,4,6,8,14,18,20,22,34,36,44,52,72,86,96,112,114,118,132,148,154', 'record gap sizes');
// 9. Gap histogram sums to pi - 1 and the mean gap tends to ln N: 10^7 / 664579 = 15.05 versus ln 10^7 = 16.1
eq(r7.gapHist.reduce((a, b) => a + b, 0) + 0, 664578, 'gaps counted'); near(r7.sumGaps / 664578, 15.05, 0.01, 'mean gap');
// 10. li and Li: li(10^6) - pi(10^6) = 129.5, li(10^3) = 177.6097, Li(10^3) = 176.5645; Skewes: li(x) > pi(x) at every power of ten up to 10^8
near(P.li(1e6) - 78498, 129.549, 0.01, 'li(10^6) - pi'); near(P.li(1000), 177.6097, 0.001, 'li(1000)'); near(P.Li(1e3), 176.5645, 0.001, 'Li(1000)'); ok(P.li(1e8) > 5761455 && P.li(1e7) > 664579 && P.li(1e5) > 9592, 'li above pi at 10^5, 10^7 and 10^8');
// 11. Goldbach: g(10) = 2, g(100) = 6, g(1000) = 28; every even number from 4 to 2000 has at least one pair
const G = P.goldbach(2000); eq(G.g[5], 2, 'g(10)'); eq(G.g[50], 6, 'g(100)'); eq(G.g[500], 28, 'g(1000)'); ok(Array.from(G.g).slice(2).every((v) => v >= 1), 'Goldbach holds to 2000'); eq(P.goldbachOne(100, G.isP), 6, 'direct count of 100');
// 12. Singular series: S(30) = 2 * 4/3, S(2^k) = 1; Hardy-Littlewood at 1000 is 26.8 against 28
near(P.singular(30), 8 / 3, 1e-12, 'S(30)'); near(P.singular(1024), 1, 1e-12, 'S(1024)'); ok(Math.abs(P.goldbachHL(1000) - 28) < 3, 'HL Goldbach near 28');
// 13. |pi(x) - li(x)| < sqrt(x) ln x / (8 pi) from x = 2657 on (Johnston 2022, Ramanujan J. 59, 1307): fails just below 2657, holds on both sides of every prime to 10^6
{ const lim = (x) => (Math.sqrt(x) * Math.log(x)) / (8 * Math.PI); let c = 0, bad = 0, low = 0; for (const p of P.primesUpTo(1e6)) { const l = P.li(p), b = lim(p); if (Math.abs(c - l) >= b) p <= 2657 ? (low = p) : bad++; c++; if (Math.abs(c - l) >= b && p >= 2657) bad++; }
  eq(low, 2657, 'the limit fails just below 2657'); eq(bad, 0, 'the limit holds from 2657 to 10^6'); }
console.log(`prime-races: ${n} checks passed`);
