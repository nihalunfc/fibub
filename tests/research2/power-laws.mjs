// Power laws: the Vuong p-value of compare() no longer underflows to 0 (item 185), and the display never prints "p = 0".
// Reference: scipy.stats.norm.sf, p = 2 * sf(|z|), for the z values compare() reports on simulated power-law data.
import * as L from '../../src/lib/sci/power-laws.ts';
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.abs(b);
const d1 = L.simPowerLaw(100000, 1.8, 1, false, 5), c1 = L.compare(d1, L.scan(d1, false, 1).best, false);
check(c1.exp.z > 12.9 && c1.exp.p > 0, `strong rejection (z = ${c1.exp.z.toFixed(3)}) gives a tiny p above 0, not exactly 0`);
check(rel(c1.exp.p, 1.7897602064291882e-38, 1e-4), 'p for z = 12.97087 matches scipy 2 * norm.sf (1.79e-38)');
const d2 = L.simPowerLaw(20000, 2.2, 1, false, 5), c2 = L.compare(d2, L.scan(d2, false, 1).best, false);
check(rel(c2.exp.p, 5.091370507445158e-15, 1e-4), 'p for z = 7.8246 matches scipy 2 * norm.sf (5.09e-15)');
check(L.pText(0) === '< 1e-16' && L.pText(1.8e-38) === '< 1e-16' && L.pText(5e-17) === '< 1e-16', 'p of 0 or below 1e-16 reads "< 1e-16"');
check(L.pText(5.09e-15) === '5.1e−15' && L.pText(0.0314159) === '0.0314' && L.pText(0.5) === '0.5', 'ordinary and small p-values are shown as numbers, never rounded to 0');
check(!['0', '0.00', 'NaN'].includes(L.pText(1e-300)) && L.pText(NaN) === 'n/a', 'no display string is "0" or "NaN"');
check(L.mcP(0, 100) === '< 0.01' && L.mcP(12, 100) === '= 0.12' && L.mcP(1000, 1000) === '= 1', 'bootstrap p with no hits reads "< 0.01", never "= 0"');
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`); process.exit(fails ? 1 : 0);
