// Mode decomposition: checks against numpy (SVD, eigenvalues, an exact-DMD reference), PyDMD 2025.8 and scipy (Marchenko-Pastur median), plus known frequencies and decay rates.
import { readFileSync } from 'node:fs';
import * as M from '../../src/lib/sci/mode-decomposition.ts';
const REF = JSON.parse(readFileSync(new URL('./mode-decomposition.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const maxd = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
const srt = (a, b) => Math.round(a[0] * 1e8) - Math.round(b[0] * 1e8) || a[1] - b[1];
const sortC = (z) => z.map((c) => [c.re, c.im]).sort(srt);
const maxc = (a, b) => Math.max(...a.map((v, i) => Math.hypot(v[0] - b[i][0], v[1] - b[i][1])));
// 1 SVD
{ const s = M.svd(REF.A), e = maxd(s.S, REF.sA); let rec = 0; const A = REF.A; for (let i = 0; i < 30; i++) for (let j = 0; j < 12; j++) { let v = 0; s.S.forEach((sk, k) => { v += s.U[k][i] * sk * s.V[k][j]; }); rec = Math.max(rec, Math.abs(v - A[i][j])); }
  check(e < 1e-12 && rec < 1e-12, `SVD of a 30 x 12 matrix: singular values match numpy (${e.toExponential(1)}), reconstruction ${rec.toExponential(1)}`); }
{ const s = M.svd(M.transpose(REF.A)); check(maxd(s.S, REF.sA) < 1e-12, 'SVD of the wide (12 x 30) matrix gives the same singular values'); }
// 2 eigenvalues of a general real matrix
{ const e = M.eig(REF.B), z = sortC(e.values), r = REF.eigB.map((v) => v).sort(srt);
  let res = 0; e.values.forEach((l, k) => { const v = e.vectors[k]; for (let i = 0; i < 9; i++) { let re = 0, im = 0; for (let j = 0; j < 9; j++) { re += REF.B[i][j] * v[j].re; im += REF.B[i][j] * v[j].im; } res = Math.max(res, Math.hypot(re - (l.re * v[i].re - l.im * v[i].im), im - (l.re * v[i].im + l.im * v[i].re))); } });
  check(maxc(z, r) < 1e-10 && res < 1e-10, `eigenvalues of a 9 x 9 random matrix match numpy (${maxc(z, r).toExponential(1)}), eigenvector residual ${res.toExponential(1)}`); }
// 3 Gavish-Donoho coefficient vs scipy integration
{ const e = [0.25, 0.5, 1].map((b) => Math.abs(M.omegaBeta(b) / REF['omega_' + (b === 1 ? '1.0' : b)] - 1)); check(Math.max(...e) < 1e-6 && Math.abs(M.omegaBeta(1) - 2.8583) < 1e-3, `omega(beta) matches the numerical value (beta = 1: ${M.omegaBeta(1).toFixed(4)}, 2.858 in the paper)`); }
// 4 exact DMD on the decaying waves
const X = REF.X, dt = 0.05;
const d = M.dmd(X, { rank: 4, dt });
{ const om = d.modes.map((m) => [m.omega.re, m.omega.im]).sort(srt), e = maxc(om, REF.dmd_om); check(e < 1e-8 && d.rank === 4, `DMD continuous eigenvalues equal numpy exact DMD (${e.toExponential(1)}): growth -0.2 and -0.05, omega 2.5 and 6.0`); }
{ const y = d.modes.map((m) => [m.growth, Math.abs(m.omega.im)]).sort((a, b) => a[0] - b[0]); check(Math.abs(y[0][0] + 0.2) < 1e-9 && Math.abs(y[3][0] + 0.05) < 1e-9 && Math.abs(Math.max(...y.map((v) => v[1])) - 6) < 1e-9, 'known decay rates and frequencies recovered to 1e-9'); }
{ const R = M.reconstruct(d, X.length, X[0].length), e = M.relError(X, R); check(e < 1e-9 && Math.abs(e - REF.rec_err) < 1e-9, `reconstruction error ${e.toExponential(1)} (numpy ${REF.rec_err.toExponential(1)})`); }
{ const eg = REF.pydmd_eigs, ours = sortC(d.modes.map((m) => m.lambda)); check(maxc(ours, eg) < 1e-8, `DMD eigenvalues equal PyDMD (${maxc(ours, eg).toExponential(1)})`); }
// 5 forecast: continue past the data
{ const R = M.reconstruct(d, X.length, 180); const t = 170 * dt, truth = (i) => { const x = (i + 0.5) / 100; return Math.exp(-0.2 * t) * (Math.cos(2.5 * t) * Math.sin(Math.PI * x) + Math.sin(2.5 * t) * Math.sin(2 * Math.PI * x)) + 0.6 * Math.exp(-0.05 * t) * (Math.cos(6 * t) * Math.sin(3 * Math.PI * x) + Math.sin(6 * t) * Math.sin(4 * Math.PI * x)); };
  let e = 0; for (let i = 0; i < 100; i++) e = Math.max(e, Math.abs(R[i][170] - truth(i))); check(e < 1e-8, `forecast 20 snapshots beyond the data is exact (${e.toExponential(1)})`); }
// 6 optimal threshold finds rank on the noisy data
{ const Xn = REF.Xn, s = M.svd(Xn), th = M.optimalThreshold(s.S, 100, 150); check(th.rank === 4, `optimal hard threshold finds rank ${th.rank} in noisy data (rank 4, noise 1 %)`); }
// 7 POD
{ const p = M.pod(X, true), e = maxd(p.S.slice(0, 6), REF.pod_sv); check(e < 1e-10 && Math.abs(p.cumulative[p.cumulative.length - 1] - 1) < 1e-12, `POD singular values (mean removed) match numpy (${e.toExponential(1)})`); }
// 8 standing wave needs delays
{ const ex = M.EXAMPLES[0], W = ex.build(), a = M.dmd(W, { rank: 4, dt: 0.1, delays: 2 }), f = a.modes.map((m) => Math.abs(m.omega.im)).sort((x, y) => x - y);
  check(Math.abs(f[0] - 2) < 1e-6 && Math.abs(f[3] - 3.4) < 1e-6 && a.modes.every((m) => Math.abs(m.growth) < 1e-6), `travelling + standing wave with 2 delays: omega ${f.map((v) => v.toFixed(4)).join(', ')} (2.0 and 3.4, no growth)`); }
// 9 wake: frequencies 0, 2, 4
{ const W = M.EXAMPLES[2].build(), s = M.svd(W), th = M.optimalThreshold(s.S, W.length, W[0].length); const a = M.dmd(W, { rank: 5, dt: 0.2 }), f = a.modes.map((m) => Math.abs(m.omega.im)).sort((x, y) => x - y);
  check(Math.abs(f[0]) < 1e-6 && Math.abs(f[2] - 2) < 1e-6 && Math.abs(f[4] - 4) < 1e-6, `2D wake example: omega ${f.map((v) => v.toFixed(4)).join(', ')} (0, 2, 4); threshold rank ${th.rank}`); }
// 10 forward-backward and TLS reduce the bias of noisy data
{ const W = M.addNoise(M.EXAMPLES[0].build(), 20, 3), want = (m) => Math.abs(m.growth);
  const g = (meth) => { const a = M.dmd(W, { rank: 4, dt: 0.1, delays: 2, method: meth }); return Math.max(...a.modes.map(want)); };
  const gx = g('exact'), gf = g('fb'), gt = g('tls'); check(gf < gx && gt < gx && gf < 0.05, `noisy data, spurious damping: exact ${gx.toFixed(4)}, forward-backward ${gf.toFixed(4)}, total least squares ${gt.toFixed(4)} (true 0)`); }
// edge cases
{ let msg = ''; try { M.dmd([[1, 2], [3, 4]], { rank: 1, dt: 1 }); } catch (e) { msg = e.message; } check(/at least 3/.test(msg), 'too few snapshots gives a clear message'); }
{ const s = M.svd([[0, 0], [0, 0]]); check(s.S.every((v) => v === 0), 'all-zero matrix: singular values are zero, no NaN'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
