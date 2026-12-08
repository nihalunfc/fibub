// Circular statistics, group-summary mode (item 181): rows of direction, r, n pooled by their resultant vectors.
// Reference: numpy sums of n r cos and n r sin for the made-up table below (Rayleigh as in Zar 1999 / pingouin circ_rayleigh),
// and equivalence with the raw-angle results, which tests/sci-tools/circular-stats.mjs pins to pingouin and pycircstat.
import * as C from '../../src/lib/sci/circular-stats.ts';
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
const rad = (xs) => xs.map((v) => (v * Math.PI) / 180);
const tab = '10\t0.80\t12\n35\t0.55\t20\n350\t0.70\t9\n80\t0.40\t15\n20\t0.90\t6';
const sd = C.readSummary(tab, 'degrees', { angle: 0, r: 1, n: 2, group: -1 });
const pooled = C.poolDesc(sd.rows.map((r) => C.descFromSummary(r.mean, r.r, r.n)));
check(sd.rows.length === 5 && sd.bad === 0, 'five summary rows read, none left out');
check(near(C.toDeg(pooled.mean), 25.430637679416872) && near(pooled.r, 0.5498113535150898) && pooled.n === 62, 'pooled mean direction 25.4306 deg, r 0.549811, N 62 (numpy)');
const ray = C.rayleighFromDesc(pooled);
check(near(ray.z, 18.742136516153895) && near(ray.p, 1.6391980884081296e-09, 1e-7), 'pooled Rayleigh z 18.7421, p 1.639e-9 (numpy, Zar formula)');
// equivalence: summarise two raw groups, pool them, get the raw-angle answers
const a = rad([20, 35, 45, 10, 355, 30, 60, 15, 5, 40, 25, 50]), b = rad([60, 75, 90, 55, 80, 70, 100, 65, 85, 45]);
const da = C.describe(a), db = C.describe(b), all = C.describe([...a, ...b]);
const p2 = C.poolDesc([C.descFromSummary(da.mean, da.r, da.n), C.descFromSummary(db.mean, db.r, db.n)]);
check(near(p2.mean, all.mean) && near(p2.r, all.r) && near(p2.kappa, all.kappa), 'pooling two group summaries equals the raw-angle mean, r and kappa');
check(near(C.rayleighFromDesc(p2).p, C.rayleigh([...a, ...b]).p, 1e-9) && near(C.meanCIFromDesc(p2).lo, C.meanCI([...a, ...b]).lo), 'pooled Rayleigh p and confidence interval equal the raw-angle ones');
const ww = C.watsonWilliamsFromDesc([C.descFromSummary(da.mean, da.r, da.n), C.descFromSummary(db.mean, db.r, db.n)]), ww0 = C.watsonWilliams([a, b]);
check(near(ww.F, ww0.F) && near(ww.p, ww0.p, 1e-9) && ww.df2 === 20, 'Watson-Williams from two summaries equals the raw-angle test (F(1, 20) = 32.48)');
check(near(C.vTestFromDesc(p2, 0.5).V, C.vTest([...a, ...b], 0.5).V), 'V test from a pooled summary equals the raw-angle V');
// bad rows are counted, not silently used
const bad = C.readSummary('dir\tr\tn\n10\t1.4\t5\n20\t0.5\t0\n30\t0.5\t4\nx\t0.5\t4', 'degrees', { angle: 0, r: 1, n: 2, group: -1 });
check(bad.rows.length === 1 && bad.bad === 3, 'r above 1, n of 0 and a non-number are left out and counted');
// times of day work as the direction
const tm = C.readSummary('23:30\t0.9\t5\n00:30\t0.9\t5', 'time', { angle: 0, r: 1, n: 2, group: -1 });
const pt = C.poolDesc(tm.rows.map((r) => C.descFromSummary(r.mean, r.r, r.n)));
check(C.formatValue(pt.mean, 'time') === '00:00', 'times 23:30 and 00:30 pool to midnight');
let e = ''; try { C.descFromSummary(0, 1.2, 5); } catch (x) { e = x.message; }
check(/between 0 and 1/.test(e), 'r above 1 gives a plain message');
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`); process.exit(fails ? 1 : 0);
