// Checks for src/lib/sci/pseudorandom-numbers.ts (node tests/eqviz2/pseudorandom-numbers.mjs)
import assert from 'node:assert/strict';
import * as P from '../../src/lib/sci/pseudorandom-numbers.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const take = (g, k) => Array.from({ length: k }, () => g.next());
// 1. published reference values: PCG32 demo (seed 42, stream 54), xorshift32 from seed 1, MINSTD 10,000th value (Park and Miller's check: 1043618065)
ok(take(P.makeGen('pcg', { seed: 42, seq: 54 }), 6).join() === [0xa15c02b7, 0x7b47f409, 0xba1d3330, 0x83d2f293, 0xbfa4784b, 0xcbed606e].join(), 'PCG32 reference outputs');
ok(take(P.makeGen('xorshift', { seed: 1 }), 6).join() === '270369,67634689,2647435461,307599695,2398689233,745495504', 'xorshift32 from seed 1');
{ const g = P.makeGen('minstd', { seed: 1 }); let x = 0; for (let i = 0; i < 10000; i++) x = g.next(); ok(x === 1043618065, 'MINSTD 10000th value is 1043618065'); }
// 2. middle-square: 2100 -> 4100 -> 8100 -> 6100 -> 2100; 0 stays 0; 100 is a fixed point; seed 6239 runs 107 steps then falls into a 4-cycle (111 distinct values, the longest for 4 digits)
ok([2100, 4100, 8100, 6100].map((v) => P.middleStep(v, 4)).join() === '4100,8100,6100,2100', 'middle-square cycle'); ok(P.middleStep(0, 4) === 0 && P.middleStep(100, 4) === 100, 'zero and 100 are fixed');
{ const st = (v) => P.middleStep(v, 4); const a = P.brent(st, 2100), b = P.brent(st, 6239); ok(a.mu === 0 && a.lam === 4, '2100 cycles at once with length 4'); ok(b.mu === 107 && b.lam === 4, `6239: tail ${b.mu}, cycle ${b.lam}`);
  let best = 0; for (let s = 0; s < 10000; s++) { const r = P.brent(st, s); best = Math.max(best, r.mu + r.lam); } ok(best === 111, `longest 4-digit run is 111 (got ${best})`); }
// 3. Hull-Dobell: Numerical Recipes values and a = 5, c = 3, m = 16 are full; RANDU (c = 0) and a = 4, c = 1, m = 16 are not; full-period claims agree with brute force for every small (a, c, m) case
ok(P.hullDobell(1664525, 1013904223, 2 ** 32).full && P.hullDobell(5, 3, 16).full, 'full-period examples'); ok(!P.hullDobell(65539, 0, 2 ** 31).full && !P.hullDobell(4, 1, 16).full, 'not full-period examples');
{ let bad = 0, cases = 0; for (const m of [6, 8, 9, 10, 12, 15, 16, 18, 20]) for (let a = 0; a < m; a++) for (let c = 0; c < m; c++) { let x = 0, len = 0; do { x = (a * x + c) % m; len++; } while (x !== 0 && len <= m); const full = x === 0 && len === m; cases++; if (full !== P.hullDobell(a, c, m).full) bad++; } ok(bad === 0 && cases > 500, `Hull-Dobell matches brute force on ${cases} cases (${bad} wrong)`); }
// 4. cycles: a = 5, c = 3, m = 16 has period 16; a = 4, c = 1, m = 16 ends in the fixed point 5; ZX81 (75, 74, 65537) has period 65536 = m - 1
ok(P.brent((v) => P.lcgStep(v, 5, 3, 16), 0).lam === 16, 'period 16'); { const r = P.brent((v) => P.lcgStep(v, 4, 1, 16), 1); ok(r.mu === 1 && r.lam === 1, 'fixed point'); } ok(P.brent((v) => P.lcgStep(v, 75, 74, 65537), 1).lam === 65536, 'ZX81 period');
// 5. RANDU: x(n+2) = 6 x(n+1) - 9 x(n) mod 2^31, so 9x - 6y + z is a multiple of 2^31 and the triples lie on 15 planes (Marsaglia bound for any LCG with this modulus is 2344)
{ const g = P.makeGen('randu', { seed: 1 }), raw = take(g, 60000), M = 2 ** 31; let rel = true; for (let i = 0; i + 2 < raw.length; i++) { const v = 9 * raw[i] - 6 * raw[i + 1] + raw[i + 2]; if (((v % M) + M) % M !== 0) rel = false; } ok(rel, '9x - 6y + z = 0 mod 2^31 for every triple');
  ok(P.planesCount(raw, [9, -6, 1], M) === 15, `RANDU triples fall on 15 planes (got ${P.planesCount(raw, [9, -6, 1], M)})`); near(P.planesBound(3, M), 2344.37, 0.01, 'Marsaglia bound'); }
// 6. spectral test: a = 1 gives lines x = y, nu2 = sqrt 2; a = 75, m = 65537 has nu2 = 75.0067; RANDU in 3-D has nu3^2 = 118 (vector (9, -6, 1) up to sign); nu2 cannot beat sqrt(m)
near(P.nu2(1, 100).nu, Math.SQRT2, 1e-12, 'nu2 for a = 1'); near(P.nu2(75, 65537).nu, 75.00667, 1e-4, 'nu2 for the ZX81'); { const r = P.nu3(65539, 2 ** 31, 20); near(r.nu * r.nu, 118, 1e-9, 'RANDU nu3 squared'); ok(r.exact && r.s.map(Math.abs).join() === '9,6,1', 'shortest vector (9, -6, 1)'); }
for (const [a, m] of [[65539, 2 ** 31], [16807, 2 ** 31 - 1], [1103515245, 2 ** 31]]) ok(P.nu2(a, m).nu <= Math.sqrt(m) * 1.1547 + 1e-6, `nu2 below the Hermite bound for a = ${a}`);
// 7. p-values against standard table values
near(P.chiP(3.841, 1), 0.05, 2e-4, 'chi-square 1 df'); near(P.chiP(18.307, 10), 0.05, 1e-4, 'chi-square 10 df'); near(P.chiP(124.342, 100), 0.05, 2e-4, 'chi-square 100 df'); near(P.normP2(1.96), 0.05, 1e-4, 'normal two-sided'); near(P.chiP(0, 5), 1, 0, 'chi-square 0'); near(P.gammaQ(1, 1), Math.exp(-1), 1e-12, 'Q(1, x) = e^-x');
// 8. good generators pass; the same generators over several seeds give p-values spread over (0, 1), not piled near 0
for (const [k, p] of [['pcg', { seed: 42 }], ['xorshift', { seed: 1 }], ['minstd', { seed: 1 }]]) { const s = P.stream(P.makeGen(k, p), 20000); for (const t of P.runAll(s.u)) ok(t.verdict === 'ok', `${k} ${t.id} p = ${t.p}`); }
{ let low = 0, tot = 0; for (let seed = 1; seed <= 40; seed++) for (const t of P.runAll(P.stream(P.makeGen('pcg', { seed }), 5000).u)) { tot++; if (t.p < 0.05) low++; } ok(low / tot > 0.005 && low / tot < 0.15, `about 5% of p-values below 0.05 (${low}/${tot})`); }
// 9. broken: middle-square from 0 fails everything; the low bit of a power-of-two LCG alternates (bit j has period 2^(j+1)) and fails the runs test while the whole number looks fine; xorshift stays at 0
{ const z = P.stream(P.makeGen('middle', { seed: 0, digits: 4 }), 5000); ok(z.raw.every((v) => v === 0), 'all zeros'); ok(P.runAll(z.u).filter((t) => t.verdict === 'fails').length >= 3, 'middle-square from 0 fails');
  const l = P.stream(P.makeGen('lcg', { seed: 1, a: 1103515245, c: 12345, m: 2 ** 31 }), 20000); ok(P.runAll(l.u).every((t) => t.verdict === 'ok'), 'glibc-style LCG looks fine on the whole number');
  ok([0, 1, 2, 3].map((j) => P.bitPeriod(l.raw, j)).join() === '2,4,8,16', 'bit j has period 2^(j+1)'); const r = P.runsTest(P.lowBits(l.raw, 1)); ok(r.verdict === 'fails' && P.serialPairs(P.lowBits(l.raw, 1)).verdict === 'fails', 'lowest bit fails runs and pairs');
  ok(P.stream(P.makeGen('xorshift', { seed: 0 }), 10).raw.every((v) => v === 0), 'xorshift32 stays at 0'); }
// 10. RANDU's pairs look fine (it only fails in 3-D), and every LCG with a = 1 is a counter
{ const s = P.stream(P.makeGen('randu', { seed: 1 }), 20000); ok(P.runAll(s.u).every((t) => t.verdict === 'ok'), 'RANDU passes the simple tests'); const c = P.stream(P.makeGen('lcg', { seed: 0, a: 1, c: 1, m: 1000 }), 6); ok(c.raw.join() === '1,2,3,4,5,6', 'a = 1 counts'); }
console.log(`pseudorandom-numbers: ${n} checks passed`);
