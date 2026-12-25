// Checks for src/lib/sci/polymer-chains.ts against numpy/python values (closed forms evaluated by a script),
// exact limits and Monte Carlo sampling. Run with `node tests/research2/polymer-chains.mjs`.
import * as P from '../../src/lib/sci/polymer-chains.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
rel(P.meanR2(100, 0.154, Math.cos(68 * Math.PI / 180)), 5.167316288642851, 1e-12, 'FRC <R^2>, 100 bonds of 0.154 nm at 68 degrees (python)');
rel(P.meanRg2(50, 1, 0.3), 15.18940669505097, 1e-12, 'FRC Rg^2 by exact double sum');
rel(P.wlcR2(1000, 50), 95000.00001030577, 1e-12, 'WLC <R^2> Kratky-Porod, Lc 1000 P 50');
rel(P.wlcRg2(1000, 50), 14404.166666692432, 1e-12, 'WLC Rg^2 Benoit-Doty');
rel(P.kT(298.15), 4.116404993500001, 1e-12, 'kT at 298.15 K in pN nm');
rel(P.forceMS(0.8, 50, 298.15), 0.5598310791160004, 1e-12, 'Marko-Siggia force at x/L = 0.8');
rel(P.forceMS(0.8, 50, 298.15, true), 0.5182306529261048, 1e-12, 'Bouchiat force at x/L = 0.8');
const p = { L: 1000, P: 50, K: 1200, T: 298.15 };
rel(P.extOf('fjc', 5, { ...p, P: 50 }), 0.991767190013, 1e-9, 'FJC Langevin at 5 pN, Kuhn 100 nm');
rel(P.extOf('odijk', 5, p), 0.9400074506996678, 1e-12, 'Odijk eWLC at 5 pN');
// ideal chain limits
const fjc = P.chainFromKind('fjc', { n: 400, l: 2 }); const s = P.sizes(fjc);
rel(s.R2, 400 * 4, 1e-12, 'FJC R^2 = N b^2'); rel(s.Rg2 / (400 * 4 / 6), 1, 0.01, 'FJC Rg^2 -> N b^2 / 6');
// WLC cut into many bonds approaches the continuous formulas
const w = P.chainFromKind('wlc', { n: 4000, Lc: 1000, P: 50 }), sw = P.sizes(w);
rel(sw.R2, P.wlcR2(1000, 50), 0.002, 'discrete WLC R^2 agrees with Kratky-Porod'); rel(sw.Rg2, P.wlcRg2(1000, 50), 0.002, 'discrete WLC Rg^2 agrees with Benoit-Doty');
// Monte Carlo
const f2 = P.chainFromKind('frc', { n: 60, l: 1, thetaDeg: 70 }), st = P.sizes(f2), mc = P.sampleChains(f2, 4000, 3);
const mR2 = mc.R.reduce((a, b) => a + b * b, 0) / mc.R.length, mRg2 = mc.Rg.reduce((a, b) => a + b * b, 0) / mc.Rg.length;
rel(mR2, st.R2, 0.06, 'sampled FRC mean R^2'); rel(mRg2, st.Rg2, 0.06, 'sampled FRC mean Rg^2');
// fit recovers parameters from noise-free data
for (const m of ['odijk', 'ms', 'bouchiat', 'efjc']) {
  const q = { L: 16500, P: m === 'efjc' ? 1.5 : 50, K: 1200, T: 298.15 }, f = [], x = [];
  for (let i = 1; i <= 25; i++) { const ff = 0.2 + i * 0.35; const e = P.extOf(m, ff, q); if (e < 0.995) { f.push(ff); x.push(e * q.L); } }
  const r = P.fitFE(m, x, f, { T: 298.15, L: 15000, P: q.P * 1.4, K: 900 }, m === 'ms' || m === 'bouchiat' ? { K: true } : {});
  rel(r.P, q.P, 1e-3, `fit recovers P for ${m}`); rel(r.L, q.L, 1e-3, `fit recovers L for ${m}`);
}
// Flory
const fl = P.fitFlory([10, 100, 1000], [2 * 10 ** 0.6, 2 * 100 ** 0.6, 2 * 1000 ** 0.6]);
rel(fl.nu, 0.6, 1e-9, 'power-law fit finds nu = 0.6'); rel(P.floryExponent(3), 0.6, 1e-12, 'Flory 3/(d+2) in 3D'); rel(P.floryExponent(2), 0.75, 1e-12, 'Flory in 2D = 3/4');
ok(P.validateChain({ kind: 'frc', n: 10, l: 1, c: 1 }) !== null, 'bond angle of 0 is rejected');
process.exit(fails ? 1 : 0);
