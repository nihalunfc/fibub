// Allan deviation: checks against allantools 2024.6 (reference values in allan-deviation.ref.json, computed by a scratch script on seeded data) and theory.
import { readFileSync } from 'node:fs';
import * as A from '../../src/lib/sci/allan-deviation.ts';
const R = JSON.parse(readFileSync(new URL('./allan-deviation.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const x = Float64Array.from(R.x);
for (const k of ['adev', 'oadev', 'mdev', 'tdev', 'hdev', 'ohdev', 'totdev']) {
  let w = 0; for (const t of R.taus) { const r = R[k][t]; if (r === undefined) continue; w = Math.max(w, Math.abs(A.deviation(x, 1, t, k) / r - 1)); }
  check(w < 1e-12, `${k} equals allantools at 10 taus (max relative difference ${w.toExponential(1)})`);
}
{ let bad = 0, cnt = 0; for (const [k, r] of Object.entries(R.edf)) { if (r == null) continue; const [a, d, m, N, ov, mod] = k.split(',').map(Number); cnt++; if (Math.abs(A.edfGreenhall(a, d, m, N, !!ov, !!mod) / r - 1) > 1e-9) bad++; }
  check(bad === 0 && cnt > 100, `Greenhall equivalent degrees of freedom match allantools in ${cnt} cases`); }
{ let ok = true; for (const [m, r] of Object.entries(R.nid)) { if (!r) continue; const v = A.noiseId(x, 'phase', +m, 0, 2); if (!v || v.alphaInt !== r[0] || Math.abs(v.alpha - r[1]) > 1e-9) ok = false; }
  check(ok, 'lag-1 autocorrelation noise identification matches allantools at 8 averaging factors'); }
{ const [lo, hi] = A.confidence(1, 10, 0.6827); check(Math.abs(lo - 0.8354936148576817) < 1e-4 && Math.abs(hi - 1.3267978353087473) < 1e-4, `68 % chi-square interval for 10 degrees of freedom: ${lo.toFixed(4)} to ${hi.toFixed(4)}`); }
// Theory: white FM, ADEV = sqrt(h0 / (2 tau)); flicker FM floor; random walk FM; white PM.
const N = 2 ** 17;
for (const [alpha, h, name] of [[0, 2e-22, 'white FM'], [-1, 1e-26, 'flicker FM'], [-2, 1e-28, 'random-walk FM'], [2, 1e-22, 'white PM'], [1, 1e-22, 'flicker PM']]) {
  const g = A.generate({ N, tau0: 1, seed: 11, noises: [{ alpha, h }] });
  let worst = 0;
  for (const m of (alpha <= -1 ? [4, 16, 64] : [1, 4, 16, 64])) worst = Math.max(worst, Math.abs(A.deviation(g.x, 1, m, 'oadev') / A.theoryAdev(alpha, h, m, 1) - 1));
  check(worst < (alpha === 1 ? 0.2 : 0.08), `simulated ${name}: overlapping ADEV within ${(worst * 100).toFixed(1)} % of theory`);
}
{ const g = A.generate({ N, tau0: 1, seed: 5, noises: [{ alpha: 0, h: 2e-22 }] }); const id = A.noiseId(g.x, 'phase', 8, 0, 2); check(id.alphaInt === 0, `white FM identified as alpha = ${id.alphaInt}`);
  const g2 = A.generate({ N, tau0: 1, seed: 5, noises: [{ alpha: -2, h: 1e-26 }] }); const id2 = A.noiseId(g2.x, 'phase', 8, 0, 2); check(id2.alphaInt === -2, `random-walk FM identified as alpha = ${id2.alphaInt}`);
  const g3 = A.generate({ N, tau0: 1, seed: 5, noises: [{ alpha: 2, h: 1e-22 }] }); const id3 = A.noiseId(g3.x, 'phase', 1, 0, 2); check(id3.alphaInt === 2, `white PM identified as alpha = ${id3.alphaInt}`); }
{ // drift removal: linear frequency drift D recovered
  const g = A.generate({ N: 20000, tau0: 1, seed: 3, noises: [{ alpha: 0, h: 2e-24 }], drift: 1e-13, offset: 1e-9 });
  const r = A.removeDrift(g.y, 'freq', 1); check(Math.abs(r.drift.rate / 1e-13 - 1) < 0.05, `frequency drift recovered: ${r.drift.rate.toExponential(2)} per s (set 1e-13)`);
  const rp = A.removeDrift(g.x, 'phase', 1); check(Math.abs(rp.drift.rate / 1e-13 - 1) < 0.05, `drift from phase data: ${rp.drift.rate.toExponential(2)} per s`); }
{ // frequency input equals phase input
  const y = A.phaseToFreq(x, 1), a = A.analyse(y, 'freq', 1, ['oadev']), b = A.analyse(x, 'phase', 1, ['oadev']); check(Math.abs(a.rows[3].dev.oadev / b.rows[3].dev.oadev - 1) < 1e-9, 'frequency and phase input give the same deviation'); }
{ const t = A.readColumns('t,x\n0,1\n1,2\n2,4\n'); check(t.rows === 3 && t.headers[1] === 'x' && t.cols[1][2] === 4, 'CSV with a header is read'); }
{ let ok = false; try { A.analyse(new Float64Array(3), 'phase', 1, ['adev']); } catch (e) { ok = /at least 8/.test(e.message); } check(ok, 'too few points is a clear error'); }
{ const big = A.generate({ N: 1_000_000, tau0: 1, seed: 1, noises: [{ alpha: 0, h: 2e-22 }] }); const t0 = Date.now(); const a = A.analyse(big.x, 'phase', 1, ['oadev', 'mdev', 'hdev'], { ci: 'oadev' }); const dt = Date.now() - t0;
  check(a.rows.length >= 17 && dt < 15000 && Number.isFinite(a.rows[5].lo), `1 million points, three deviations and intervals in ${dt} ms`); }
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`); process.exit(fails ? 1 : 0);
