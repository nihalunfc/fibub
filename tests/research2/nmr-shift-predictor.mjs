// Checks for src/lib/sci/nmr-shift-predictor.ts: symmetry classes and hydrogen counts against RDKit (canonical ranks without tie
// breaking), the benzene increment arithmetic against an independent python implementation that takes ring distances from RDKit,
// multiplet intensities against scipy.stats.binom, the shift comparison against scipy.optimize.linear_sum_assignment (all in
// nmr-shift-predictor.ref.json), and the typical error against well-known measured shifts of simple compounds. Run with
// `node tests/research2/nmr-shift-predictor.mjs`.
import { readFileSync } from 'node:fs';
import * as N from '../../src/lib/sci/nmr-shift-predictor.ts';
const REF = JSON.parse(readFileSync(new URL('./nmr-shift-predictor.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
for (const [k, g] of Object.entries(REF.graph)) {
  const p = N.predict(N.parseStructure(g.smiles));
  ok(p.c.length === g.nCsig && p.c.reduce((s, x) => s + x.atoms.length, 0) === g.nC, `${k}: ${g.nCsig} distinct carbons like RDKit`);
  ok(p.h.reduce((s, x) => s + x.n, 0) === g.nH, `${k}: ${g.nH} hydrogens in the signals`);
}
for (const [k, b] of Object.entries(REF.benz)) {
  const p = N.predict(N.parseStructure(b.smiles)), cOf = (a) => p.c.find((x) => x.atoms.includes(a)).delta, hOf = (a) => p.h.find((x) => x.atoms.includes(a))?.delta;
  for (const [a, c, h] of b.atoms) { near(cOf(a), c, 1e-6, `${k}: 13C of ring atom ${a}`); if (h !== null) near(hOf(a), h, 1e-6, `${k}: 1H of ring atom ${a}`); }
}
for (const [n, pm] of Object.entries(REF.binom)) { const l = N.lineList(0, 1, [{ n: Number(n), J: 7, lo: 6, hi: 8, type: 't' }], 400); const tot = l.reduce((s, x) => s + x.y, 0); near(tot, 1, 1e-12, `multiplet n=${n}: total intensity`); l.forEach((x, i) => near(x.y, pm[i], 1e-12, `n=${n} line ${i}`)); near(l[l.length - 1].x - l[0].x, Number(n) * 7 / 400, 1e-12, `n=${n}: width n J / field`); }
for (const [i, c] of REF.cmp.entries()) { const r = N.compare(c.p, c.m, 100); near(r.mae, c.mae, 1e-9, `comparison ${i + 1}: mean error equals the optimal assignment`); }
{ const r = N.compare([10, 5, 1], [5.2, 1.1], 3); ok(r.n === 2 && r.pairs.some((p) => p.pred === 10 && p.meas === null), 'an unmatched predicted peak is reported'); }
// multiplicity
{ const p = N.predict(N.parseStructure('CCO')); const ch2 = p.h.find((x) => x.n === 2), ch3 = p.h.find((x) => x.n === 3); ok(ch2.mult === 'q' && ch3.mult === 't', 'ethanol: CH2 is a quartet, CH3 a triplet (OH exchanges, no coupling)'); ok(p.h.find((x) => x.exch).mult.includes('s'), 'ethanol OH is a singlet'); }
{ const p = N.predict(N.parseStructure('CC(C)O')); ok(p.h.find((x) => x.n === 6).mult === 'd' && p.h.find((x) => x.n === 1 && !x.exch).mult === 'sept', 'isopropanol: doublet 6H and septet 1H'); }
{ const p = N.predict(N.parseStructure('CC(C)=O')); ok(p.h.length === 1 && p.h[0].mult === 's' && p.h[0].n === 6, 'acetone: one 6H singlet'); }
{ const p = N.predict(N.parseStructure('C=CC')); ok(p.h.length === 4 && p.h.filter((x) => x.n === 1).length === 3, 'propene: separate cis and trans =CH2 protons'); }
// accuracy against well-known measured shifts (CDCl3, ppm); the tool claims a few ppm for carbon and a few tenths for hydrogen
const MEAS = [['CCO', [58.3, 18.2], [3.69, 1.22]], ['Cc1ccccc1', [137.8, 129.1, 128.3, 125.4, 21.4], [7.2, 2.34]], ['CC(C)=O', [206.7, 30.7], [2.17]], ['CC(=O)c1ccccc1', [198.1, 137.1, 133.0, 128.5, 128.3, 26.5], [7.95, 7.55, 7.45, 2.6]],
  ['O=Cc1ccccc1', [192.3, 136.4, 134.5, 129.7, 129.0], [10.0, 7.88, 7.62, 7.52]], ['COc1ccccc1', [159.9, 129.5, 120.7, 114.0, 55.1], [7.28, 6.93, 6.88, 3.78]], ['CCOC(C)=O', [171.1, 60.4, 21.0, 14.2], [4.12, 2.04, 1.26]],
  ['Clc1ccccc1', [134.3, 129.7, 128.7, 126.4], [7.3, 7.25, 7.2]], ['Nc1ccccc1', [146.5, 129.3, 118.6, 115.1], [7.18, 6.78, 6.68]], ['c1ccncc1', [149.9, 135.9, 123.8], [8.6, 7.64, 7.25]], ['CC(C)O', [64.0, 25.3], [4.0, 1.2]], ['C=Cc1ccccc1', [137.6, 136.9, 128.5, 127.8, 126.2, 113.8], [6.72, 5.75, 5.23]]];
let sc = 0, nc = 0, sh = 0, nh = 0;
for (const [smi, cm, hm] of MEAS) { const p = N.predict(N.parseStructure(smi)); const rc = N.compare(p.c.map((x) => x.delta), cm, 15), rh = N.compare(p.h.filter((x) => !x.exch).map((x) => x.delta), hm, 1.5); sc += rc.mae * rc.n; nc += rc.n; sh += rh.mae * rh.n; nh += rh.n; }
console.log(`info  mean absolute error over ${nc} carbons: ${(sc / nc).toFixed(2)} ppm; over ${nh} proton signals: ${(sh / nh).toFixed(2)} ppm`);
ok(sc / nc < 3.5, 'mean 13C error on simple compounds is below 3.5 ppm'); ok(sh / nh < 0.4, 'mean 1H error on simple compounds is below 0.4 ppm');
// simulation
{ const s = N.simulate([{ delta: 5, n: 2, J: [] }], { mhz: 400, lw: 1, lo: 0, hi: 10, points: 4001 }); const mx = Math.max(...s.y), i = s.y.indexOf(mx); near(s.x[i], 5, 0.003, 'a singlet peaks at its shift'); near(mx, 2, 1e-6, 'peak height is the number of protons'); }
try { N.parseStructure('C(C'); ok(false, 'bad SMILES'); } catch (e) { ok(e instanceof N.NmrError, 'a bad SMILES gives a friendly error'); }
try { N.parseStructure('  '); ok(false, 'empty'); } catch (e) { ok(e instanceof N.NmrError, 'an empty input gives a friendly error'); }
process.exit(fails ? 1 : 0);
