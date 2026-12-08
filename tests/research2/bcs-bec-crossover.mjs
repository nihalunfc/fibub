// Checks for src/lib/sci/bcs-bec-crossover.ts: mean-field gap and number equations against scipy (quad + fsolve, ref json),
// pair size, energy at unitarity, mean-field pairing temperature T*, BCS and BEC limits, the NSR T_c in the BEC limit
// (ideal Bose gas of dimers, T = 0.2180 T_F) and the Feshbach formula.
import { readFileSync } from 'node:fs';
import * as B from '../../src/lib/sci/bcs-bec-crossover.ts';
const REF = JSON.parse(readFileSync(new URL('./bcs-bec-crossover.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b) => Math.abs(a - b) / Math.max(1e-300, Math.abs(b));
{ let w = 0, wx = 0; for (const [k, [mu, D, xi]] of Object.entries(REF.mf)) { const m = B.meanField(+k); w = Math.max(w, rel(m.mu, mu), rel(m.Delta, D)); wx = Math.max(wx, rel(B.pairSize(m.mu, m.Delta), xi)); }
  check(w < 2e-7, `mean-field mu and Delta at 7 couplings (1/kFa = -2 ... 2) agree with scipy to ${w.toExponential(1)}`);
  check(wx < 1e-6, `pair size k_F xi_pair at the same couplings agrees with scipy to ${wx.toExponential(1)}`); }
{ const m = B.meanField(0); check(Math.abs(m.mu - 0.5906055) < 1e-6 && Math.abs(m.Delta - 0.6864021) < 1e-6, `unitarity: mu = ${m.mu.toFixed(7)} E_F, Delta = ${m.Delta.toFixed(7)} E_F (Leggett mean field 0.5906, 0.6864)`);
  check(Math.abs(B.energyRatio(m) - m.mu) < 1e-7, `unitarity: E/N = (3/5) mu (scale invariance), ratio ${B.energyRatio(m).toFixed(7)}`); }
{ let w = 0; for (const [k, T] of Object.entries(REF.tstar)) w = Math.max(w, rel(B.meanFieldTc(+k).T, T)); check(w < 1e-6, `mean-field pairing temperature T* at 1/kFa = -1, 0, 1 agrees with scipy to ${w.toExponential(1)} (T*(0) = ${B.meanFieldTc(0).T.toFixed(4)})`); }
{ const m = B.meanField(-3); check(rel(m.Delta, B.bcsGap(-3)) < 0.01 && Math.abs(m.mu - 1) < 0.002, `BCS limit 1/kFa = -3: Delta = ${m.Delta.toExponential(4)} vs (8/e^2) exp(-pi/2k_F|a|) = ${B.bcsGap(-3).toExponential(4)}`); }
{ const m = B.meanField(4); check(rel(m.mu, -16) < 0.005 && rel(m.Delta, B.becGap(4)) < 0.01, `BEC limit 1/kFa = 4: mu = ${m.mu.toFixed(4)} (-E_b/2 = -16), Delta = ${m.Delta.toFixed(4)} vs sqrt(16/(3 pi k_F a)) = ${B.becGap(4).toFixed(4)}`); }
{ const r = B.meanField(3), T = B.meanFieldTc(-2).T; check(rel(T, (8 * Math.exp(0.5772156649) / (Math.PI * Math.E ** 2)) * Math.exp(-Math.PI)) < 0.01, `weak coupling 1/kFa = -2: T* = ${T.toFixed(5)} vs BCS (e^gamma/pi) Delta_0 = (8 e^gamma/(pi e^2)) E_F exp(-pi/2k_F|a|) = 0.02652`); void r; }
check(Math.abs(B.T_BEC - 0.21803) < 1e-5, `ideal Bose gas of dimers: T_BEC = ${B.T_BEC.toFixed(5)} T_F`);
{ const r = B.nsrTc(3); check(Math.abs(r.T - B.T_BEC) / B.T_BEC < 0.003 && Math.abs(r.mu + 9) < 0.01, `NSR T_c at 1/kFa = 3 = ${r.T.toFixed(5)} T_F, within 0.3 % of the dimer BEC value; mu = ${r.mu.toFixed(4)} = -E_b/2`); }
{ const li = B.RESONANCES[0], k = B.RESONANCES[1];
  check(Math.abs(B.scatteringLength(li, 834.149 - 300)) < 1e-9 && Math.abs(B.scatteringLength(k, 202.1 + 7.8)) < 1e-9 && B.scatteringLength(li, 800) > 0 && B.scatteringLength(li, 900) < 0 && B.scatteringLength(k, 200) > 0,
    `Feshbach a(B): zero crossings at 534.1 G (Li-6) and 209.9 G (K-40); a > 0 below the pole (BEC side); Li-6 at 750 G: ${B.scatteringLength(li, 750).toFixed(0)} a0`); }
check(Number.isFinite(B.meanField(0.0001).mu) && B.dimerBinding(-1) !== B.dimerBinding(-1), 'edge: tiny coupling is finite; no dimer for a < 0');
console.log(`${n - fails}/${n} passed`); if (fails) process.exit(1);
