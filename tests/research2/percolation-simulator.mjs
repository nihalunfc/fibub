// Checks for src/lib/sci/percolation-simulator.ts: exact thresholds, exact enumeration of small lattices (reference values from an independent
// Python enumeration), Newman-Ziff convolution, scaling exponents. Run with `node tests/research2/percolation-simulator.mjs`.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/percolation-simulator.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const grid = Array.from({ length: 1001 }, (_, i) => i / 1000);
const est = (k, m, Ls, runs, seed) => P.crossing(Ls.map((L, i) => { const lat = P.buildLattice(k, m, L); return P.curveOf(lat, P.nzSweep(lat, runs, seed + i), grid); }));
// 1 exact thresholds from the crossing of spanning probabilities
for (const [k, m, tol] of [['square', 'bond', 0.012], ['triangular', 'site', 0.015], ['triangular', 'bond', 0.02], ['honeycomb', 'bond', 0.012]]) { const c = est(k, m, [16, 32, 64], 400, 3), t = P.threshold(k, m); near(c.mean, t.pc, tol, `${k} ${m}: crossing estimate of p_c (${t.text})`); }
near(P.threshold('triangular', 'bond').pc, 2 * Math.sin(Math.PI / 18), 1e-15, 'triangular bond threshold is 2 sin(pi/18)'); near(P.threshold('honeycomb', 'bond').pc, 1 - 2 * Math.sin(Math.PI / 18), 1e-15, 'honeycomb bond threshold is 1 - 2 sin(pi/18)');
// 2 site square, 3D cubic
near(est('square', 'site', [16, 32, 64], 400, 5).mean, 0.5927, 0.02, 'square site: p_c about 0.5927'); near(est('cubic', 'bond', [8, 12, 16], 200, 7).mean, 0.2488, 0.03, 'cubic bond: p_c about 0.2488');
// 3 exact enumeration against the Newman-Ziff estimate
{ const lat = P.buildLattice('square', 'bond', 3); near(P.exactSpan(lat, 0.5), 0.671875, 1e-12, 'exact enumeration, 3x3 square bond, p = 1/2 (python)'); near(P.exactSpan(lat, 0.3), 0.29680884, 1e-8, 'exact enumeration, 3x3 square bond, p = 0.3 (python)');
  const sw = P.nzSweep(lat, 40000, 1); near(P.convolve(sw.span, sw.M, 0.3), 0.29680884, 0.01, 'Newman-Ziff estimate agrees with the exact value at p = 0.3'); near(P.convolve(sw.span, sw.M, 0.5), 0.671875, 0.012, 'Newman-Ziff estimate agrees at p = 0.5'); }
{ const lat = P.buildLattice('triangular', 'site', 3); near(P.exactSpan(lat, 0.5), 0.5, 1e-12, 'triangular site 3x3 at p = 1/2 is exactly 1/2 (self-dual, python)'); const l4 = P.buildLattice('square', 'site', 4); near(P.exactSpan(l4, 0.6), 0.57307718, 1e-7, 'exact enumeration, 4x4 square site, p = 0.6 (python)'); const sw = P.nzSweep(l4, 40000, 2); near(P.convolve(sw.span, sw.M, 0.6), 0.57307718, 0.012, 'Newman-Ziff estimate, 4x4 square site'); }
// 4 limits of the sweep
{ const lat = P.buildLattice('square', 'site', 20), sw = P.nzSweep(lat, 20, 4); ok(sw.span[0] === 0 && sw.span[lat.items] === 1, 'spanning probability is 0 with nothing occupied and 1 with everything'); near(sw.pinf[lat.items], 1, 1e-12, 'the whole lattice is one cluster at p = 1'); near(P.convolve(new Float64Array(11).fill(1), 10, 0.37), 1, 1e-12, 'binomial weights sum to 1'); }
// 5 cluster statistics at the threshold
{ const lat = P.buildLattice('square', 'bond', 200), cd = P.clusterDistribution(lat, 0.5, 3, 30), f = P.fitPower(cd.bins.map((b) => b.s), cd.bins.map((b) => b.n), 2, cd.maxS / 10); near(-f.slope, 187 / 91, 0.12, 'cluster-size exponent tau at p_c is 187/91 = 2.055'); }
{ const lat = P.buildLattice('square', 'site', 256), f = P.fractalDimension(lat, 0.592746, 5, 12); near(f.d, 91 / 48, 0.1, 'box-counting dimension of the spanning cluster is 91/48 = 1.896'); }
// 6 collapse exponent
{ const lat = [16, 32, 64].map((L) => P.buildLattice('square', 'bond', L)), cs = lat.map((l, i) => P.curveOf(l, P.nzSweep(l, 600, 11 + i), grid)); near(P.bestNu(cs, 0.5), 4 / 3, 0.25, 'best collapse exponent nu is 4/3'); ok(P.collapseSpread(cs, 0.5, 4 / 3) < P.collapseSpread(cs, 0.5, 2.5), 'nu = 4/3 collapses better than nu = 2.5'); }
// 7 edge cases
ok(P.checkSettings('square', [3, 16], 10) !== '', 'a size below 4 gives a message'); ok(P.checkSettings('cubic', [100], 10) !== '', 'a cubic size above the limit gives a message'); ok(P.checkSettings('square', [512, 512, 512], 5000) !== '', 'far too much work gives a message');
// mass-radius fractal dimension: box sums against numpy slicing, then 91/48 within 0.03 on three lattices (universality), averaged over runs and 300 centres each
{ const R = JSON.parse(readFileSync(new URL('./percolation-simulator.box.ref.json', import.meta.url), 'utf8')), mask = Uint8Array.from(R.mask, (c) => +c), S = P.summedArea(mask, R.L);
  for (const [want, r] of R.sums) { const got = R.cen.filter(([cx, cy]) => cx - r >= 0 && cy - r >= 0 && cx + r < R.L && cy + r < R.L).map(([cx, cy]) => P.boxSum(S, R.L, cx, cy, r)); ok(want.length === got.length && want.every((v, i) => v === got[i]), `summed-area box sums for r = ${r} equal numpy slicing (${got.join(', ')})`); } }
for (const [kind, mode, L, pc] of [['square', 'site', 512, 0.592746], ['square', 'bond', 512, 0.5], ['triangular', 'site', 512, 0.5]]) { const t0 = Date.now(), r = P.massRadius(P.buildLattice(kind, mode, L), pc, 11, 60, 300);
  near(r.d, 91 / 48, 0.03, `mass-radius dimension of the spanning cluster, ${kind} ${mode} L = ${L} (${r.used} spanning runs, se ${r.se.toFixed(3)}, ${Date.now() - t0} ms) is 91/48 = 1.896`); ok(r.se < 0.012 && r.used >= 15, `... and its error bar is small (${r.se.toFixed(4)})`); }
{ let bad = 0; for (const f of [() => P.massRadius(P.buildLattice('cubic', 'site', 12), 0.3116, 1, 2), () => P.massRadius(P.buildLattice('square', 'site', 16), 0.59, 1, 2), () => P.massRadius(P.buildLattice('square', 'site', 64), 0.2, 1, 3)]) { try { f(); } catch { bad++; } } ok(bad === 3, 'mass-radius: 3D, a tiny lattice and a p far below p_c (no spanning cluster) give messages'); }
process.exit(fails ? 1 : 0);
