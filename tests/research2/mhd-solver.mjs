// MHD solver: checks against an independent numpy implementation of HLL and HLLD (first order, mhd-solver.ref.json), the eigenvalues of the
// flux Jacobian (numpy), the exact Sod solution in the field-free limit, the exact nonlinear Alfven wave, and conservation.
import { readFileSync } from 'node:fs';
import * as H from '../../src/lib/sci/mhd-solver.ts';
import * as ST from '../../src/lib/sci/shock-tube.ts';
const R = JSON.parse(readFileSync(new URL('./mhd-solver.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const P = (id) => H.PRESETS.find((p) => p.id === id);
const run = (p, o) => H.simulateMhd({ init: H.riemannInit(p.L, p.R, p.x0), Bx: p.Bx, gamma: p.gamma, xmin: 0, xmax: 1, n: 100, cfl: 0.4, tEnd: p.tEnd, scheme: 'hll', limiter: 'none', periodic: false, ...o });
// 1. independent implementation, first order
for (const [key, id] of [['bw', 'briowu'], ['rj', 'rj2a']]) for (const sc of ['hll', 'hlld']) {
  const ref = R[key + '_' + sc], res = run(P(id), { scheme: sc }); let w = 0;
  ['rho', 'u', 'v', 'w', 'By', 'Bz', 'p'].forEach((k, j) => res[k].forEach((v, i) => { w = Math.max(w, Math.abs(v - ref.W[i][j])); }));
  check(w < 1e-9 && res.steps === ref.steps, `${id} ${sc.toUpperCase()} first order equals the independent numpy scheme (max difference ${w.toExponential(1)}, ${res.steps} steps)`);
}
// 2. wave speeds equal the eigenvalues of the flux Jacobian
{ const e = R.eig, s = { rho: e.w[0], u: e.w[1], v: e.w[2], w: e.w[3], By: e.w[4], Bz: e.w[5], p: e.w[6] };
  const f = H.characteristics(s, e.Bx, e.g).map((x) => x.speed).sort((a, b) => a - b); const d = Math.max(...f.map((x, i) => Math.abs(x - e.ev[i])));
  check(d < 1e-6, `fast, Alfven, slow speeds equal the eigenvalues of dF/dU (max difference ${d.toExponential(1)})`); }
{ const s = { rho: 1, u: 0, v: 0, w: 0, By: 0, Bz: 0, p: 0.6 }, w = H.waveSpeeds(s, 0, 1.4); check(Math.abs(w.cf - Math.sqrt(1.4 * 0.6)) < 1e-12 && w.cs === 0 && w.ca === 0, 'without a field the fast speed is the sound speed'); }
{ const w = H.waveSpeeds({ rho: 1, u: 0, v: 0, w: 0, By: 0, Bz: 0, p: 1e-12 }, 3, 5 / 3); check(Math.abs(w.cf - 3) < 1e-6 && Math.abs(w.ca - 3) < 1e-12, 'cold plasma: the fast speed equals the Alfven speed B / sqrt(rho)'); }
// 3. field-free limit equals the exact Sod solution
{ const p = P('hydro'), res = run(p, { n: 400, scheme: 'hlld', limiter: 'vanleer' }); const ex = ST.exactRiemann({ rho: 1, u: 0, p: 1 }, { rho: 0.125, u: 0, p: 0.1 }, 1.4);
  const prof = ST.exactProfile(ex, res.x, 0.5, 0.2); const e = ST.l1Error(res.rho, prof.map((s) => s.rho));
  check(e < 0.004, `B = 0 reproduces the exact Sod density, mean error ${e.toFixed(5)}`);
  check(Math.max(...res.By.map(Math.abs)) < 1e-12, 'no field appears from nothing'); }
// 4. conservation in a closed run, and the Brio-Wu plateau is shock consistent
{ const res = run(P('briowu'), { n: 400, scheme: 'hlld', limiter: 'mc' }); check(Math.abs(res.mass / res.mass0 - 1) < 1e-12 && Math.abs(res.energy / res.energy0 - 1) < 1e-10, `Brio-Wu: mass and energy kept (before the waves reach the ends), ${Math.abs(res.energy / res.energy0 - 1).toExponential(1)}`);
  check(Math.min(...res.rho) > 0 && Math.min(...res.p) > 0, 'Brio-Wu stays positive'); }
// 5. exact Alfven wave
{ const A = { amp: 0.1, Bx: 1, rho: 1, p: 0.1, gamma: 5 / 3 }; const errs = [];
  for (const n of [32, 64, 128]) { const S = H.alfvenSetup(A, n, 1, 'hlld', 'mc', 0.4), res = H.simulateMhd(S); let s = 0; res.x.forEach((x, i) => { s += Math.abs(res.By[i] - H.alfvenState(A, x, res.t).By); }); errs.push(s / n); }
  const o1 = Math.log2(errs[0] / errs[1]), o2 = Math.log2(errs[1] / errs[2]);
  check(o1 > 1.5 && o2 > 1.5, `Alfven wave after one period: error ${errs.map((e) => e.toExponential(2)).join(', ')} falls at order ${o1.toFixed(2)}, ${o2.toFixed(2)}`);
  const r = new H.MhdRun(H.alfvenSetup(A, 64, 3, 'hll', 'minmod', 0.4)); r.advance(1e9); const dec = H.decayPerPeriod(r.history, H.alfvenPeriod(A));
  const r2 = new H.MhdRun(H.alfvenSetup(A, 64, 3, 'hlld', 'mc', 0.4)); r2.advance(1e9); const dec2 = H.decayPerPeriod(r2.history, H.alfvenPeriod(A));
  check(dec > 0 && dec2 > 0 && dec2 < dec, `numerical Alfven damping per period: ${dec.toFixed(4)} (HLL, minmod) is worse than ${dec2.toFixed(4)} (HLLD, MC)`);
  check(Math.abs(H.alfvenState(A, 0.3, 0).By ** 2 + H.alfvenState(A, 0.3, 0).Bz ** 2 - 0.01) < 1e-15, 'the wave has constant |B_t| (so it is exactly nonlinear)'); }
// 6. HLLD resolves a rotational discontinuity better than HLL
{ const p = P('alfven'); const a = run(p, { n: 200, scheme: 'hlld' }), b = run(p, { n: 200, scheme: 'hll' });
  const jump = (r) => { let w = 0; for (let i = 1; i < r.By.length; i++) w = Math.max(w, Math.abs(r.By[i] - r.By[i - 1])); return w; };
  check(jump(a) > jump(b) * 1.2, `HLLD keeps the Alfven discontinuity sharper than HLL (largest cell jump ${jump(a).toFixed(3)} against ${jump(b).toFixed(3)})`); }
// 7. edge cases
{ const bad = run({ ...P('briowu'), R: { ...P('briowu').R, p: -1 } }, {}); check(!!bad.failed, 'a negative pressure gives a failed run with a message, not NaN'); }
{ const res = run(P('rj1a'), { n: 200, scheme: 'hlld', limiter: 'vanleer' }); check(!res.failed && Math.min(...res.rho) > 0 && res.rho.every(Number.isFinite), 'Ryu-Jones 1a (strong shocks) runs without failing'); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } else console.log('ALL PASS');
