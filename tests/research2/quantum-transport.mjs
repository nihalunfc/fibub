// Checks for src/lib/sci/quantum-transport.ts: numpy (dense Green's function with analytic lead self-energies; values in quantum-transport.ref.json),
// exact formulas (open channels of a hard-wall wire, a 1D barrier, a transfer matrix), unitarity, Aharonov-Bohm periodicity and current conservation.
// Run with `node tests/research2/quantum-transport.mjs`.
import { readFileSync } from 'node:fs';
import * as Q from '../../src/lib/sci/quantum-transport.ts';
const REF = JSON.parse(readFileSync(new URL('./quantum-transport.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);

// 1 perfect wire: integer steps equal to the number of open modes
for (const W of [6, 9]) { const D = Q.buildDevice({ shape: 'wire', L: 6, W }); let worst = 0, n = 0; for (let E = 0.05; E < 5.9; E += 0.173) { const f = Q.wireChannels(W, E); if (Math.abs(E - 2 + 2 * Math.cos(Math.PI / (W + 1))) < 0.03) continue; worst = Math.max(worst, Math.abs(Q.transmission(D, E, 1e-9, false).T - f)); n++; }
  ok(worst < 2e-4, `perfect wire of ${W} sites: T = number of open modes at ${n} energies (largest difference ${worst.toExponential(2)})`); }
// 2 numpy reference: five devices (disordered wire, QPC, ring, cross, dot)
for (const [name, c] of Object.entries(REF.dev)) { const p = { wire_dis: { shape: 'wire', L: 9, W: 5, disorder: 2, seed: 3 }, qpc: { shape: 'qpc', L: 16, W: 11, gap: 3, taper: 3 }, ring: { shape: 'ring', L: 15, W: 15, rOut: 6, rIn: 3.5 }, cross: { shape: 'cross', L: 13, W: 13, arm: 5 }, dot: { shape: 'dot', L: 18, W: 9, gap: 2 } }[name];
  const D = Q.buildDevice(p); let worst = 0; c.Es.forEach((E, i) => { worst = Math.max(worst, Math.abs(Q.transmission(D, E, 1e-9, false).T - REF.T[name][i])); });
  ok(worst < 2e-6, `${name}: transmission matches the dense numpy calculation at ${c.Es.length} energies (largest difference ${worst.toExponential(2)})`); }
// 3 1D: single barrier analytic, double barrier against the transfer matrix
{ const E = 3.1, k = Math.acos((4 - E) / 2), D = Q.buildDevice({ shape: 'chain', L: 5, W: 1, Vover: Float64Array.from([0, 0, 2, 0, 0]) });
  near(Q.transmission(D, E, 1e-10, false).T, 1 / (1 + (2 / (2 * Math.sin(k))) ** 2), 1e-7, '1D single-site barrier: T = 1 / (1 + (U / 2 t sin k)^2)');
  const P = Q.PRESETS.find((p) => p.id === 'dbl'), DD = Q.buildDevice(P.p), eps = Array.from(DD.V, (v) => v - 4); let worst = 0, peak = 0;
  for (let E2 = 2.05; E2 < 3.95; E2 += 0.0073) { const a = Q.transmission(DD, E2, 1e-10, false).T, b = Q.transfer1D(E2, eps); worst = Math.max(worst, Math.abs(a - b)); peak = Math.max(peak, a); }
  ok(worst < 1e-6, `1D double barrier: Green's function agrees with the transfer matrix at 260 energies (largest difference ${worst.toExponential(2)})`); ok(peak > 0.9, `resonant tunnelling peak reaches T = ${peak.toFixed(3)} (> 0.9)`); }
// 4 unitarity: R + T = N channels (disordered wire, QPC, magnetic field, ring)
for (const [name, p, E] of [['disordered wire', { shape: 'wire', L: 14, W: 6, disorder: 1.5, seed: 5 }, 2.2], ['QPC', { shape: 'qpc', L: 24, W: 15, gap: 4, taper: 4 }, 0.9], ['wire in a field', { shape: 'wire', L: 10, W: 12, phi: 0.05, disorder: 0.6, seed: 2 }, 1.1], ['ring', { shape: 'ring', L: 15, W: 15, rOut: 6, rIn: 3.5, phi: 0.003 }, 1.3]]) {
  const D = Q.buildDevice(p), r = Q.transmission(D, E, 1e-9, true); near(r.R + r.T, r.N, 1e-5, `${name}: R + T = N (T ${r.T.toFixed(4)}, R ${r.R.toFixed(4)}, N ${r.N.toFixed(3)})`); ok(Math.abs(r.N - Math.round(r.N)) < 1e-4, `${name}: the lead has an integer number of channels (${r.N.toFixed(4)})`); }
// 5 Aharonov-Bohm: T is periodic in the flux h/e through a single-loop ring, and even in the field
{ const L = 9, W = 7, mask = new Uint8Array(L * W); for (let x = 1; x <= 7; x++) for (const y of [0, 6]) mask[x * W + y] = 1; for (let y = 0; y <= 6; y++) for (const x of [1, 7]) mask[x * W + y] = 1; mask[0 * W + 3] = 1; mask[8 * W + 3] = 1;
  const A = 36, tt = (phi, E) => { const D = Q.buildDevice({ shape: 'wire', L, W, maskOver: mask, phi }); return Q.transmission(D, E, 1e-9, false).T; };
  let worst = 0, varies = 0; for (const E of [2.5, 3.4]) for (const f of [0.003, 0.011, 0.02]) { worst = Math.max(worst, Math.abs(tt(f, E) - tt(f + 1 / A, E)), Math.abs(tt(f, E) - tt(-f, E))); varies = Math.max(varies, Math.abs(tt(f, E) - tt(0, E))); }
  ok(worst < 1e-6, `Aharonov-Bohm ring: T(phi) = T(phi + 1/area) and T(phi) = T(-phi) (largest difference ${worst.toExponential(2)})`); ok(varies > 0.05, `the ring conductance really oscillates with the field (swing ${varies.toFixed(3)})`);
  const per = Array.from({ length: 73 }, (_, i) => tt(i / 72 / A * 2, 3.4)); let cross = 0; const mean = per.reduce((a, b) => a + b, 0) / per.length; for (let i = 1; i < per.length; i++) if ((per[i] - mean) * (per[i - 1] - mean) < 0) cross++; ok(cross >= 2, `two flux quanta of sweep show oscillations (${cross} crossings of the mean)`); }
// 6 current conservation and the local density of states
{ const D = Q.buildDevice({ shape: 'wire', L: 9, W: 5, disorder: 2, seed: 3 }), m = Q.maps(D, 1.7, 1e-9);
  let worst = 0; for (let x = 0; x < 9; x++) { let s = 0; for (let y = 0; y < 5; y++) s += m.jx[x * 5 + y]; worst = Math.max(worst, Math.abs(s - m.T)); }
  ok(worst < 1e-5, `the current through every column equals T = ${m.T.toFixed(4)} (largest difference ${worst.toExponential(2)})`); ok(m.T > 0 && m.jx.some((v) => v > 0), 'current flows from the left lead to the right lead (positive x)');
  let wl = 0; for (const [row, vals] of Object.entries(REF.ldos.rows)) vals.forEach((v, y) => { wl = Math.max(wl, Math.abs(m.ldos[Number(row) * 5 + y] - v)); }); ok(wl < 1e-6, `local density of states matches numpy (largest difference ${wl.toExponential(2)})`); }
// 7 quantum Hall plateaus: integer conductance in a strong field, fewer channels than at zero field
{ const D = Q.buildDevice({ shape: 'wire', L: 8, W: 30, phi: 0.04 }); const T = [0.8, 1.2, 1.6, 2.0].map((E) => Q.transmission(D, E, 1e-9, false).T);
  ok(T.every((v) => Math.abs(v - Math.round(v)) < 5e-3) && T[3] > T[0], `quantum Hall wire: integer plateaus ${T.map((v) => v.toFixed(3)).join(', ')}`); }
// 8 QPC steps and the lead self-energy
{ const D = Q.buildDevice(Q.PRESETS.find((p) => p.id === 'qpc').p), T = [0.5, 1.1].map((E) => Q.transmission(D, E, 1e-9, false).T); ok(T[0] > 0.9 && T[0] < 1.15 && T[1] > 1.9 && T[1] < 2.1, `QPC conductance plateaus near 1 and 2 (x 2e^2/h): ${T.map((v) => v.toFixed(3))}`);
  const E = 3, Dw = Q.buildDevice({ shape: 'chain', L: 3, W: 1 }), ld = Q.leadSelfEnergies(Dw, E, 1e-12), z = E - 4; near(ld.SL.im[0], -Math.sqrt(4 - z * z) / 2, 1e-9, 'chain lead self-energy: Im Sigma = -sqrt(4 t^2 - (E - e0)^2) / 2'); }
// 9 friendly errors and edge cases
{ let msg = ''; try { Q.buildDevice({ shape: 'qpc', L: 21, W: 10, gap: 0, taper: 1 }); } catch (e) { msg = e.message; } ok(/cut in two|empty/.test(msg), `a closed constriction gives a message ("${msg}")`);
  msg = ''; try { Q.buildDevice({ shape: 'wire', L: 6, W: 4, formula: 'foo*x' }); } catch (e) { msg = e.message; } ok(msg.length > 0, 'a bad potential formula is reported');
  const D = Q.buildDevice({ shape: 'wire', L: 6, W: 3 }); near(Q.transmission(D, 20, 1e-9, false).T, 0, 1e-9, 'energy above the band: T = 0'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
